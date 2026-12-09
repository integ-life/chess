package api

import (
	"net/http"
	"time"

	"chess/backend/internal/chess"
)

// Presence: who is still at the board (2026-12-09, "an interrupted game can be resumed").
//
// Nothing ends a game because a connection dropped. A player counts as present while their
// page polls the match (about once a second) or plays a move; in games against a person the
// app shell's "game in progress" poll (GET /api/online/active) counts too, so moving around
// inside the app never starts the countdown.
//
//   - vs a person: the absent player's clock keeps running as usual. presenceAwayAfter after
//     the last sign of life the opponent sees "opponent disconnected"; after a further
//     disconnectGrace they may claim the win (POST .../claim, reason "abandoned"). If both
//     players are away nobody can claim and only the clocks decide. Coming back at any time
//     before a claim or a flag simply continues the game.
//   - vs the computer: the player's own clock stops presenceAwayAfter after the last sign of
//     life from the board itself and restarts when they return, so leaving never loses on
//     time. Up to presenceAwayAfter of the absence is still charged. Bot games are also never
//     aborted for a missing first move (see firstMoveDeadline): the clocks only start at
//     White's first move, so an untouched bot game simply waits for the player.
//   - The 2-minute first-move abort of games against a person stays (no result, nothing saved,
//     not a loss). Its deadline is fixed at StartedAt+2min; a reload takes seconds, so White
//     reloading does not lose it, and a restart re-opens the window (restoreRecordLocked).
//
// Presence lives in memory only. After a server restart everyone starts as present (the
// countdown begins again from the first request), so a restart never forfeits.
const (
	presenceAwayAfter = 15 * time.Second
	disconnectGrace   = 90 * time.Second
	resultAbandoned   = "abandoned"
)

type playerPresence struct {
	seen      time.Time
	boardSeen time.Time
}

func (hub *onlineHub) presenceLocked(matchID string, userID int64, now time.Time) *playerPresence {
	if hub.presence == nil {
		hub.presence = map[string]map[int64]*playerPresence{}
	}
	byUser := hub.presence[matchID]
	if byUser == nil {
		byUser = map[int64]*playerPresence{}
		hub.presence[matchID] = byUser
	}
	p := byUser[userID]
	if p == nil {
		// First observation (new game, or the first request after a restart): present now.
		p = &playerPresence{seen: now, boardSeen: now}
		byUser[userID] = p
	}
	return p
}

func (hub *onlineHub) forgetPresenceLocked(matchID string) {
	if hub.presence != nil {
		delete(hub.presence, matchID)
	}
}

func isPlayerOf(m *onlineMatch, userID int64) bool {
	return userID != 0 && (m.Red.UserID == userID || m.Black.UserID == userID)
}

// botGameHuman returns the human's user ID in a game against the computer.
func botGameHuman(m *onlineMatch) (int64, bool) {
	if m.OpponentType != "bot" {
		return 0, false
	}
	if m.Red.UserID != 0 {
		return m.Red.UserID, true
	}
	if m.Black.UserID != 0 {
		return m.Black.UserID, true
	}
	return 0, false
}

func humanToMoveInBotGame(m *onlineMatch) (int64, bool) {
	uid, ok := botGameHuman(m)
	if !ok || m.Position == nil {
		return 0, false
	}
	if (m.Position.Turn == chess.Red && m.Red.UserID == uid) || (m.Position.Turn == chess.Black && m.Black.UserID == uid) {
		return uid, true
	}
	return 0, false
}

// botClockCapLocked: in a bot game whose human is to move and has left the board, the
// human's clock runs only until boardSeen+presenceAwayAfter.
func (hub *onlineHub) botClockCapLocked(m *onlineMatch) (time.Time, bool) {
	uid, ok := humanToMoveInBotGame(m)
	if !ok || hub.presence == nil || hub.presence[m.ID] == nil {
		return time.Time{}, false
	}
	p := hub.presence[m.ID][uid]
	if p == nil {
		return time.Time{}, false
	}
	return p.boardSeen.Add(presenceAwayAfter), true
}

// touchPresenceLocked records a sign of life from a player. onBoard is true for the game
// page's own requests (match poll, resume, moves) and false for the app-wide "game in
// progress" poll. Call it before ticking the clock.
func (hub *onlineHub) touchPresenceLocked(m *onlineMatch, userID int64, now time.Time, onBoard bool, s *Server) {
	if m == nil || !isPlayerOf(m, userID) {
		return
	}
	p := hub.presenceLocked(m.ID, userID, now)
	if _, bot := botGameHuman(m); bot {
		if !onBoard {
			return
		}
		if m.Status == "active" && !m.LastTick.IsZero() {
			if limit, capped := hub.botClockCapLocked(m); capped && now.After(limit) {
				// Back after an absence: charge up to the cap (tickLocked persists a flag that
				// fell before the cap), then restart the clock now.
				hub.tickLocked(m, now, s)
				if m.Status == "active" && m.LastTick.Before(now) {
					m.LastTick = now
				}
			}
		}
		p.seen, p.boardSeen = now, now
		return
	}
	p.seen = now
	if onBoard {
		p.boardSeen = now
	}
}

// opponentAbsenceLocked reports, for the viewer of a game against a person, whether the
// opponent is away, since when (last sign of life) and from when the viewer may claim.
func (hub *onlineHub) opponentAbsenceLocked(m *onlineMatch, viewerID int64, now time.Time) (away bool, since, claimAt time.Time) {
	if m == nil || m.OpponentType != "human" || m.Status != "active" || !isPlayerOf(m, viewerID) {
		return false, time.Time{}, time.Time{}
	}
	opponent := m.Red.UserID
	if opponent == viewerID {
		opponent = m.Black.UserID
	}
	if opponent == 0 {
		return false, time.Time{}, time.Time{}
	}
	p := hub.presenceLocked(m.ID, opponent, now)
	if now.Sub(p.seen) < presenceAwayAfter {
		return false, time.Time{}, time.Time{}
	}
	return true, p.seen, p.seen.Add(presenceAwayAfter + disconnectGrace)
}

// responseForLocked is responseFor plus the presence fields, which need the hub.
func (hub *onlineHub) responseForLocked(m *onlineMatch, userID int64) onlineMatchResponse {
	response := m.responseFor(userID)
	if away, since, claimAt := hub.opponentAbsenceLocked(m, userID, time.Now()); away {
		response.OpponentAway = true
		response.OpponentAwaySinceMs = since.UnixMilli()
		response.OpponentClaimAtMs = claimAt.UnixMilli()
	}
	return response
}

// handleOnlineClaim: the present player ends a game against a person whose opponent has been
// away for longer than the grace period. The claimant wins.
func (s *Server) handleOnlineClaim(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	m, ok := hub.matchForUserOrRestoreLocked(r.PathValue("id"), user.ID, s)
	if !ok {
		writeError(w, http.StatusNotFound, "match not found")
		return
	}
	now := time.Now()
	hub.touchPresenceLocked(m, user.ID, now, true, s)
	hub.tickLocked(m, now, s)
	if m.Status != "active" {
		// Already over (a flag fell, the game was aborted or resigned): report the final state.
		writeJSON(w, http.StatusOK, hub.responseForLocked(m, user.ID))
		return
	}
	away, _, claimAt := hub.opponentAbsenceLocked(m, user.ID, now)
	if !away || now.Before(claimAt) {
		writeError(w, http.StatusConflict, "opponent is still within the reconnect grace period")
		return
	}
	m.Status = "finished"
	m.ResultReason = resultAbandoned
	m.DrawOfferedBy = ""
	if m.Red.UserID == user.ID {
		m.Result = "1-0"
	} else {
		m.Result = "0-1"
	}
	m.UpdatedAt = now
	if m.RoomCode != "" {
		delete(hub.rooms, m.RoomCode)
	}
	hub.persistMatchLocked(m, s)
	hub.persistOnlineStateLocked(m, s)
	writeJSON(w, http.StatusOK, hub.responseForLocked(m, user.ID))
}

type activeOnlineGameResponse struct {
	ID           string `json:"id"`
	OpponentType string `json:"opponentType"`
	BotLevel     int    `json:"botLevel,omitempty"`
	Opponent     string `json:"opponent"`
	PlayerColor  string `json:"playerColor"`
	Turn         string `json:"turn"`
	MoveCount    int    `json:"moveCount"`
}

// handleActiveOnlineGame (GET /api/online/active) tells the app shell whether the player has
// a game in progress, for the "game in progress — return" banner. It counts as presence in
// games against a person, not in bot games.
func (s *Server) handleActiveOnlineGame(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	m := hub.openMatchForUserLocked(user.ID)
	if m == nil {
		if record, err := s.Store.LatestOpenOnlineMatchForUser(user.ID); err == nil && record != nil && record.Status == "active" {
			m = hub.restoreRecordLocked(record, s)
		}
	}
	if m == nil || m.Status != "active" {
		writeJSON(w, http.StatusOK, nil)
		return
	}
	now := time.Now()
	hub.touchPresenceLocked(m, user.ID, now, false, s)
	hub.tickLocked(m, now, s)
	if m.Status != "active" {
		writeJSON(w, http.StatusOK, nil)
		return
	}
	response := m.responseFor(user.ID)
	opponent := response.BlackPlayer
	if response.PlayerColor == "b" {
		opponent = response.RedPlayer
	}
	writeJSON(w, http.StatusOK, activeOnlineGameResponse{
		ID: m.ID, OpponentType: m.OpponentType, BotLevel: m.BotLevel, Opponent: opponent,
		PlayerColor: response.PlayerColor, Turn: response.Turn, MoveCount: len(m.Moves),
	})
}
