package store

import (
	"database/sql"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// Older clients (and the server before 2026-12-09) named a computer side with a Chinese token:
// "电脑(N级)" for the server engine at level N and "电脑(离线)" for the in-browser bot. Those
// tokens are still written by clients, so they are read here only to fill the language-neutral
// bot-level fields; nothing decides "is this a bot" from the name any more.
var legacyBotName = regexp.MustCompile(`^电脑\s*[(（]\s*(\d+)\s*级\s*[)）]$`)

const legacyOfflineBotName = "电脑(离线)"

// LegacyBotLevel returns the bot level encoded in a legacy player token: 1-10 for the server
// engine, 0 for the offline bot. ok is false for anything that is not such a token.
func LegacyBotLevel(name string) (level int, ok bool) {
	name = strings.TrimSpace(name)
	if name == legacyOfflineBotName {
		return 0, true
	}
	m := legacyBotName.FindStringSubmatch(name)
	if m == nil {
		return 0, false
	}
	n, err := strconv.Atoi(m[1])
	if err != nil || n < 1 || n > 10 {
		return 0, false
	}
	return n, true
}

// FillBotLevelsFromLegacyNames sets a missing bot-level field from a legacy player token.
// Explicit fields always win; player names are never rewritten.
func FillBotLevelsFromLegacyNames(g *Game) {
	if g.RedBotLevel == nil {
		if n, ok := LegacyBotLevel(g.RedPlayer); ok {
			g.RedBotLevel = &n
		}
	}
	if g.BlackBotLevel == nil {
		if n, ok := LegacyBotLevel(g.BlackPlayer); ok {
			g.BlackBotLevel = &n
		}
	}
}

// backfillBotLevels fills the bot-level columns of rows saved before the columns existed. A
// migrated row gets updated_at = now so that clients pull it again on their next sync. It is
// idempotent: a filled row no longer matches.
func backfillBotLevels(db *sql.DB) (int, error) {
	rows, err := db.Query(`SELECT id, red_player, black_player, red_bot_level, black_bot_level FROM games
		WHERE (red_bot_level IS NULL AND red_player LIKE '电脑%') OR (black_bot_level IS NULL AND black_player LIKE '电脑%')`)
	if err != nil {
		return 0, err
	}
	type update struct {
		id         string
		red, black *int
	}
	var updates []update
	for rows.Next() {
		var g Game
		if err := rows.Scan(&g.ID, &g.RedPlayer, &g.BlackPlayer, &g.RedBotLevel, &g.BlackBotLevel); err != nil {
			rows.Close()
			return 0, err
		}
		before := [2]bool{g.RedBotLevel == nil, g.BlackBotLevel == nil}
		FillBotLevelsFromLegacyNames(&g)
		if (before[0] && g.RedBotLevel != nil) || (before[1] && g.BlackBotLevel != nil) {
			updates = append(updates, update{g.ID, g.RedBotLevel, g.BlackBotLevel})
		}
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return 0, err
	}
	rows.Close()
	if len(updates) == 0 {
		return 0, nil
	}
	tx, err := db.Begin()
	if err != nil {
		return 0, err
	}
	now := time.Now().UnixMilli()
	for _, u := range updates {
		if _, err := tx.Exec(`UPDATE games SET red_bot_level = ?, black_bot_level = ?, updated_at = MAX(updated_at + 1, ?) WHERE id = ?`,
			u.red, u.black, now, u.id); err != nil {
			_ = tx.Rollback()
			return 0, err
		}
	}
	return len(updates), tx.Commit()
}
