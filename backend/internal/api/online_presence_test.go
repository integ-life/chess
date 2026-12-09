package api

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"

	"chess/backend/internal/chess"
)

// lastSeen moves a player's last sign of life into the past.
func (ot *onlineTester) lastSeen(matchID, who string, ago time.Duration) {
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	p := hub.presenceLocked(matchID, ot.ids[who], time.Now())
	p.seen = time.Now().Add(-ago)
	p.boardSeen = p.seen
}

// startedRoom is a friend room in which White has already played, so the first-move abort
// is out of the way.
func (ot *onlineTester) startedRoom() onlineMatchResponse {
	joined := ot.room()
	ot.mustCall("a", http.MethodPost, "/api/online/matches/"+joined.ID+"/move", `{"move":"e2e4"}`)
	ot.mustCall("b", http.MethodGet, "/api/online/matches/"+joined.ID, "")
	return joined
}

func TestPresenceOpponentIsNotAwayWhileConnected(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	if m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, ""); m.OpponentAway || m.ServerTimeMs == 0 {
		t.Fatalf("connected opponent reported away (or no server time): %+v", m)
	}
	if code, _, _ := ot.call("a", http.MethodPost, "/api/online/matches/"+g.ID+"/claim", ""); code != http.StatusConflict {
		t.Fatalf("claim against a connected opponent: %d", code)
	}
}

func TestPresenceDisconnectShowsWaitingThenAllowsClaimAfterGrace(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	ot.lastSeen(g.ID, "b", 20*time.Second)
	m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, "")
	if !m.OpponentAway || m.OpponentClaimAtMs <= m.ServerTimeMs {
		t.Fatalf("expected opponent away with the claim still ahead: %+v", m)
	}
	if want := m.OpponentAwaySinceMs + (presenceAwayAfter + disconnectGrace).Milliseconds(); m.OpponentClaimAtMs != want {
		t.Fatalf("claimAt=%d want %d", m.OpponentClaimAtMs, want)
	}
	if code, _, _ := ot.call("a", http.MethodPost, "/api/online/matches/"+g.ID+"/claim", ""); code != http.StatusConflict {
		t.Fatalf("claim inside the grace period: %d", code)
	}
	if m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, ""); m.Status != "active" {
		t.Fatalf("a plain disconnect ended the game: %+v", m)
	}
	ot.lastSeen(g.ID, "b", presenceAwayAfter+disconnectGrace+time.Second)
	after := ot.mustCall("a", http.MethodPost, "/api/online/matches/"+g.ID+"/claim", "")
	if after.Status != "finished" || after.ResultReason != resultAbandoned || after.Result != "1-0" {
		t.Fatalf("claim after grace: %+v", after)
	}
	games, err := ot.s.Store.ListGames(ot.ids["b"])
	if err != nil || len(games) != 1 || games[0].Result != "1-0" {
		t.Fatalf("absentee's saved game: %+v %v", games, err)
	}
}

func TestPresenceReconnectDuringGraceContinuesTheGame(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	ot.lastSeen(g.ID, "b", 60*time.Second)
	if m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, ""); !m.OpponentAway {
		t.Fatalf("expected away: %+v", m)
	}
	back := ot.mustCall("b", http.MethodPost, "/api/online/resume", "") // black reloads the page
	if back.Status != "active" || back.ID != g.ID || len(back.Moves) != 1 {
		t.Fatalf("returning player did not get the same game: %+v", back)
	}
	if m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, ""); m.OpponentAway {
		t.Fatalf("still away after reconnecting: %+v", m)
	}
	if code, _, _ := ot.call("a", http.MethodPost, "/api/online/matches/"+g.ID+"/claim", ""); code != http.StatusConflict {
		t.Fatalf("claim after the opponent came back: %d", code)
	}
	ot.mustCall("b", http.MethodPost, "/api/online/matches/"+g.ID+"/move", `{"move":"e7e5"}`)
}

func TestPresenceBothAwayNeverEndsTheGame(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	ot.lastSeen(g.ID, "a", 10*time.Minute)
	ot.lastSeen(g.ID, "b", 10*time.Minute)
	m := ot.match(g.ID)
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	hub.tickLocked(m, time.Now(), ot.s)
	status := m.Status
	hub.mu.Unlock()
	if status != "active" {
		t.Fatalf("absence alone ended the game: %s", status)
	}
}

func TestPresenceAppShellPollKeepsAPlayerPresent(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	ot.lastSeen(g.ID, "b", 10*time.Minute)
	code, _, raw := ot.call("b", http.MethodGet, "/api/online/active", "")
	var active activeOnlineGameResponse
	_ = json.Unmarshal([]byte(raw), &active)
	if code != http.StatusOK || active.ID != g.ID || active.OpponentType != "human" || active.MoveCount != 1 || active.Opponent != "test-user" {
		t.Fatalf("active game: %d %s", code, raw)
	}
	if m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, ""); m.OpponentAway {
		t.Fatalf("browsing elsewhere in the app counted as a disconnect: %+v", m)
	}
}

func TestPresenceServerRestartRestoresTheGameAndResetsPresence(t *testing.T) {
	ot := newOnlineTester(t)
	g := ot.startedRoom()
	ot.lastSeen(g.ID, "b", 10*time.Minute)
	ot.s = &Server{Store: ot.s.Store} // restart: a fresh server over the same database
	ot.h = ot.s.Router()
	m := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+g.ID, "")
	if m.Status != "active" || m.ID != g.ID || m.OpponentAway {
		t.Fatalf("after restart: %+v", m)
	}
	if code, _, _ := ot.call("a", http.MethodPost, "/api/online/matches/"+g.ID+"/claim", ""); code != http.StatusConflict {
		t.Fatalf("restart allowed an immediate claim: %d", code)
	}
	if back := ot.mustCall("b", http.MethodPost, "/api/online/resume", ""); back.Status != "active" || back.ID != g.ID {
		t.Fatalf("other player did not get the game back: %+v", back)
	}
}

func TestPresenceRestartReopensTheFirstMoveWindow(t *testing.T) {
	ot := newOnlineTester(t)
	joined := ot.room()
	m := ot.match(joined.ID)
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	m.StartedAt = time.Now().Add(-firstMoveWindow + time.Second)
	hub.persistOnlineStateLocked(m, ot.s)
	hub.mu.Unlock()
	ot.s = &Server{Store: ot.s.Store}
	ot.h = ot.s.Router()
	time.Sleep(1100 * time.Millisecond)
	if resp := ot.mustCall("a", http.MethodPost, "/api/online/resume", ""); resp.Status != "active" {
		t.Fatalf("a restart aborted the game: %+v", resp)
	}
}

func TestPresenceNoActiveGame(t *testing.T) {
	ot := newOnlineTester(t)
	code, _, raw := ot.call("a", http.MethodGet, "/api/online/active", "")
	if code != http.StatusOK || raw != "null\n" {
		t.Fatalf("expected null, got %d %q", code, raw)
	}
}

func botPresenceMatch(now time.Time, redTimeMs int64, lastTick time.Time) *onlineMatch {
	return &onlineMatch{
		ID: "bot-presence", Status: "active", OpponentType: "bot", BotLevel: 3,
		InitialFEN: chess.StartFEN, Position: mustStartPosition(), Moves: []string{},
		Red:       onlinePlayer{UserID: 7, Username: "human", Color: chess.Red},
		Black:     onlinePlayer{Username: botPlayerName, Color: chess.Black},
		RedTimeMs: redTimeMs, BlackTimeMs: 600_000,
		LastTick: lastTick, StartedAt: now.Add(-time.Hour), CreatedAt: now.Add(-time.Hour), UpdatedAt: lastTick,
	}
}

func TestBotGameClockStopsWhileThePlayerIsAway(t *testing.T) {
	s, _ := testServerAndToken(t)
	hub := s.onlineHub()
	now := time.Now()
	m := botPresenceMatch(now, 60_000, now.Add(-10*time.Minute))
	m.Moves = []string{"e2e4", "e7e5"}
	hub.matches[m.ID] = m
	p := hub.presenceLocked(m.ID, 7, now)
	p.seen = now.Add(-10 * time.Minute)
	p.boardSeen = p.seen
	hub.tickLocked(m, now, s)
	if m.Status != "active" {
		t.Fatalf("leaving a bot game lost on time: %+v", m)
	}
	if charged := 60_000 - m.RedTimeMs; charged != presenceAwayAfter.Milliseconds() {
		t.Fatalf("expected only %d ms charged for the absence, got %d", presenceAwayAfter.Milliseconds(), charged)
	}
	hub.touchPresenceLocked(m, 7, now, true, s)
	before := m.RedTimeMs
	hub.tickLocked(m, now.Add(2*time.Second), s)
	if got := before - m.RedTimeMs; got != 2000 {
		t.Fatalf("clock after return should run normally: charged %d", got)
	}
}

func TestBotGameNeverFlagsFromAnAbsenceLongerThanTheClock(t *testing.T) {
	s, _ := testServerAndToken(t)
	hub := s.onlineHub()
	now := time.Now()
	m := botPresenceMatch(now, 20_000, now.Add(-time.Hour))
	m.Moves = []string{"e2e4", "e7e5"}
	hub.matches[m.ID] = m
	p := hub.presenceLocked(m.ID, 7, now)
	p.seen = now.Add(-time.Hour)
	p.boardSeen = p.seen
	hub.tickLocked(m, now, s)
	if m.Status != "active" || m.RedTimeMs != 5_000 {
		t.Fatalf("an hour away with 20 s left: status=%s red=%d", m.Status, m.RedTimeMs)
	}
}

func TestBotGameAppShellPollDoesNotKeepTheClockRunning(t *testing.T) {
	s, _ := testServerAndToken(t)
	hub := s.onlineHub()
	now := time.Now()
	m := botPresenceMatch(now, 60_000, now.Add(-5*time.Minute))
	m.Moves = []string{"e2e4", "e7e5"}
	hub.matches[m.ID] = m
	p := hub.presenceLocked(m.ID, 7, now)
	p.seen = now.Add(-5 * time.Minute)
	p.boardSeen = p.seen
	hub.touchPresenceLocked(m, 7, now, false, s) // nav poll from another page
	hub.tickLocked(m, now, s)
	if charged := 60_000 - m.RedTimeMs; charged != presenceAwayAfter.Milliseconds() {
		t.Fatalf("the nav poll counted as being at the board: charged %d", charged)
	}
}

func TestBotGameIsNeverAbortedBeforeTheFirstMove(t *testing.T) {
	ot := newOnlineTester(t)
	started := ot.mustCall("a", http.MethodPost, "/api/online/match", `{"botLevel":2,"botAfterMs":1}`)
	time.Sleep(5 * time.Millisecond)
	resp := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+started.ID, "")
	if resp.OpponentType != "bot" || resp.FirstMoveDeadline != 0 {
		t.Fatalf("bot game has a first-move deadline: %+v", resp)
	}
	m := ot.match(started.ID)
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	hub.tickLocked(m, m.StartedAt.Add(time.Hour), ot.s)
	status := m.Status
	hub.mu.Unlock()
	if status != "active" {
		t.Fatalf("a bot game left before the first move was aborted: %s", status)
	}
	code, _, raw := ot.call("a", http.MethodGet, "/api/online/active", "")
	var active activeOnlineGameResponse
	_ = json.Unmarshal([]byte(raw), &active)
	if code != http.StatusOK || active.ID != started.ID || active.OpponentType != "bot" || active.BotLevel != 2 {
		t.Fatalf("hub should offer the bot game: %d %s", code, raw)
	}
	if back := ot.mustCall("a", http.MethodPost, "/api/online/resume", ""); back.ID != started.ID || back.Status != "active" {
		t.Fatalf("could not return to the bot game: %+v", back)
	}
}
