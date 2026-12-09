package store

import (
	"database/sql"
	"encoding/json"
	"path/filepath"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func intp(n int) *int { return &n }

func TestLegacyBotLevel(t *testing.T) {
	cases := []struct {
		name  string
		level int
		ok    bool
	}{
		{"电脑(3级)", 3, true},
		{"电脑(10级)", 10, true},
		{"电脑（ 7 级）", 7, true},
		{"电脑(离线)", 0, true},
		{"电脑(11级)", 0, false},
		{"电脑", 0, false},
		{"玩家", 0, false},
		{"Stockfish", 0, false},
		{"flyfy1_6764cb9cc344", 0, false},
	}
	for _, c := range cases {
		level, ok := LegacyBotLevel(c.name)
		if level != c.level || ok != c.ok {
			t.Errorf("LegacyBotLevel(%q) = %d, %v; want %d, %v", c.name, level, ok, c.level, c.ok)
		}
	}
}

func testGame(id string, updatedAt int64) *Game {
	return &Game{ID: id, UserID: 1, Title: "t", RedPlayer: "玩家", BlackPlayer: "电脑(3级)", Result: "*",
		InitialFEN: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", Moves: json.RawMessage(`[]`),
		Source: "play", CreatedAt: 1, UpdatedAt: updatedAt}
}

func TestUpsertGameFillsBotLevelsAndKeepsThem(t *testing.T) {
	s, err := Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()

	// an old client sends only the legacy token: the field is derived, the name is kept
	if _, err := s.UpsertGame(testGame("g1", 10)); err != nil {
		t.Fatal(err)
	}
	g, err := s.GetGame(1, "g1")
	if err != nil || g == nil {
		t.Fatal(g, err)
	}
	if g.RedBotLevel != nil || g.BlackBotLevel == nil || *g.BlackBotLevel != 3 || g.BlackPlayer != "电脑(3级)" {
		t.Fatalf("derived: red=%v black=%v name=%q", g.RedBotLevel, g.BlackBotLevel, g.BlackPlayer)
	}
	raw, _ := json.Marshal(g)
	var asJSON map[string]any
	_ = json.Unmarshal(raw, &asJSON)
	if asJSON["blackBotLevel"] != float64(3) {
		t.Fatalf("json blackBotLevel = %v", asJSON["blackBotLevel"])
	}
	if _, present := asJSON["redBotLevel"]; present {
		t.Fatalf("human side must not carry redBotLevel: %s", raw)
	}

	// a server-named bot row pushed back by a client that does not know the field keeps it
	online := testGame("g2", 10)
	online.BlackPlayer = "Stockfish"
	online.BlackBotLevel = intp(8)
	if _, err := s.UpsertGame(online); err != nil {
		t.Fatal(err)
	}
	stale := testGame("g2", 11)
	stale.BlackPlayer = "Stockfish"
	if _, err := s.UpsertGame(stale); err != nil {
		t.Fatal(err)
	}
	g, _ = s.GetGame(1, "g2")
	if g.BlackBotLevel == nil || *g.BlackBotLevel != 8 || g.UpdatedAt != 11 {
		t.Fatalf("kept: black=%v updated=%d", g.BlackBotLevel, g.UpdatedAt)
	}

	// the offline bot is level 0, which is still a bot
	offline := testGame("g3", 10)
	offline.RedPlayer, offline.BlackPlayer = "电脑(离线)", "玩家"
	if _, err := s.UpsertGame(offline); err != nil {
		t.Fatal(err)
	}
	g, _ = s.GetGame(1, "g3")
	if g.RedBotLevel == nil || *g.RedBotLevel != 0 || g.BlackBotLevel != nil {
		t.Fatalf("offline: red=%v black=%v", g.RedBotLevel, g.BlackBotLevel)
	}
}

// A database written by the previous binary (no bot-level columns) is migrated on open: the
// columns are added, legacy rows get their levels and a fresh updated_at so clients pull them,
// and a second open changes nothing.
func TestOpenBackfillsBotLevelsOnOldDatabase(t *testing.T) {
	path := filepath.Join(t.TempDir(), "old.db")
	db, err := sql.Open("sqlite", path)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`CREATE TABLE games (
		id TEXT PRIMARY KEY, user_id INTEGER NOT NULL DEFAULT 0, title TEXT NOT NULL DEFAULT '',
		red_player TEXT NOT NULL DEFAULT '', black_player TEXT NOT NULL DEFAULT '', result TEXT NOT NULL DEFAULT '*',
		initial_fen TEXT NOT NULL, moves TEXT NOT NULL DEFAULT '[]', source TEXT NOT NULL DEFAULT 'play',
		created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
		INSERT INTO games (id, user_id, title, red_player, black_player, initial_fen, created_at, updated_at) VALUES
		 ('bot-black', 1, '对局 10/08/2026', '玩家', '电脑(3级)', 'x', 1, 100),
		 ('bot-red', 1, '对局 2026/12/9', '电脑(1级)', '玩家', 'x', 1, 200),
		 ('human', 1, '在线对局 2026-12-09', 'alice', 'bob', 'x', 1, 300),
		 ('bare', 1, '', '玩家', '电脑', 'x', 1, 400);`); err != nil {
		t.Fatal(err)
	}
	db.Close()

	before := time.Now().UnixMilli()
	s, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	type row struct {
		red, black *int
		updated    int64
		title      string
	}
	read := func(id string) row {
		var r row
		if err := s.DB.QueryRow("SELECT red_bot_level, black_bot_level, updated_at, title FROM games WHERE id = ?", id).Scan(&r.red, &r.black, &r.updated, &r.title); err != nil {
			t.Fatal(err)
		}
		return r
	}
	if r := read("bot-black"); r.red != nil || r.black == nil || *r.black != 3 || r.updated < before || r.title != "对局 10/08/2026" {
		t.Fatalf("bot-black: %+v", r)
	}
	if r := read("bot-red"); r.red == nil || *r.red != 1 || r.black != nil || r.updated < before {
		t.Fatalf("bot-red: %+v", r)
	}
	if r := read("human"); r.red != nil || r.black != nil || r.updated != 300 {
		t.Fatalf("human: %+v", r)
	}
	if r := read("bare"); r.black != nil || r.updated != 400 {
		t.Fatalf("bare 电脑 has no level and is left alone: %+v", r)
	}
	firstPass := read("bot-black").updated
	s.Close()

	s, err = Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	if r := read("bot-black"); r.updated != firstPass {
		t.Fatalf("second open touched the row again: %d -> %d", firstPass, r.updated)
	}
}
