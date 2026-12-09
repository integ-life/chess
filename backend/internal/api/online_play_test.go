package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
	"unicode"

	"chess/backend/internal/store"
)

type onlineTester struct {
	t      *testing.T
	s      *Server
	h      http.Handler
	tokens map[string]string
	ids    map[string]int64
}

func newOnlineTester(t *testing.T) *onlineTester {
	t.Helper()
	s, token := testServerAndToken(t)
	ot := &onlineTester{t: t, s: s, h: s.Router(), tokens: map[string]string{"a": token}, ids: map[string]int64{}}
	u, err := s.Store.UserBySession(token)
	if err != nil || u == nil {
		t.Fatal(u, err)
	}
	ot.ids["a"] = u.ID
	b, err := s.Store.CreateUser("second-user", "test-password")
	if err != nil {
		t.Fatal(err)
	}
	tokenB, _, err := s.Store.CreateSession(b.ID)
	if err != nil {
		t.Fatal(err)
	}
	ot.tokens["b"], ot.ids["b"] = tokenB, b.ID
	return ot
}

func (ot *onlineTester) call(who, method, path, body string) (int, onlineMatchResponse, string) {
	ot.t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+ot.tokens[who])
	w := httptest.NewRecorder()
	ot.h.ServeHTTP(w, req)
	var resp onlineMatchResponse
	_ = json.Unmarshal(w.Body.Bytes(), &resp)
	return w.Code, resp, w.Body.String()
}

func (ot *onlineTester) mustCall(who, method, path, body string) onlineMatchResponse {
	ot.t.Helper()
	code, resp, raw := ot.call(who, method, path, body)
	if code != http.StatusOK {
		ot.t.Fatalf("%s %s by %s: %d %s", method, path, who, code, raw)
	}
	return resp
}

// room starts a friend room between a (White) and b (Black).
func (ot *onlineTester) room() onlineMatchResponse {
	created := ot.mustCall("a", http.MethodPost, "/api/online/rooms", `{"initialTimeMs":300000,"incrementMs":2000}`)
	return ot.mustCall("b", http.MethodPost, "/api/online/rooms/"+created.RoomCode+"/join", "")
}

func (ot *onlineTester) match(id string) *onlineMatch {
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	return hub.matches[id]
}

func hasCJK(s string) bool {
	for _, r := range s {
		if unicode.Is(unicode.Han, r) {
			return true
		}
	}
	return false
}

func TestOnlineClockStartsAtWhitesFirstMove(t *testing.T) {
	ot := newOnlineTester(t)
	joined := ot.room()
	if joined.Status != "active" || joined.ClockRunning || joined.FirstMoveDeadline == 0 {
		t.Fatalf("after join: status=%s clockRunning=%v deadline=%d", joined.Status, joined.ClockRunning, joined.FirstMoveDeadline)
	}

	// a minute without a first move costs White nothing
	m := ot.match(joined.ID)
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	hub.tickLocked(m, m.StartedAt.Add(time.Minute), ot.s)
	red := m.RedTimeMs
	hub.mu.Unlock()
	if red != 300000 {
		t.Fatalf("White's clock ran before the first move: %d", red)
	}

	moved := ot.mustCall("a", http.MethodPost, "/api/online/matches/"+joined.ID+"/move", `{"move":"e2e4"}`)
	if !moved.ClockRunning || moved.FirstMoveDeadline != 0 {
		t.Fatalf("after e4: clockRunning=%v deadline=%d", moved.ClockRunning, moved.FirstMoveDeadline)
	}
	if moved.RedTimeMs != 302000 {
		t.Fatalf("White after the first move = %d, want full time plus increment", moved.RedTimeMs)
	}

	// now Black's clock runs
	hub.mu.Lock()
	hub.tickLocked(m, m.LastTick.Add(10*time.Second), ot.s)
	black := m.BlackTimeMs
	hub.mu.Unlock()
	if black != 290000 {
		t.Fatalf("Black after 10 s = %d", black)
	}
}

func TestOnlineGameWithoutFirstMoveIsAborted(t *testing.T) {
	ot := newOnlineTester(t)
	joined := ot.room()
	m := ot.match(joined.ID)
	hub := ot.s.onlineHub()
	hub.mu.Lock()
	hub.tickLocked(m, m.StartedAt.Add(firstMoveWindow), ot.s)
	hub.mu.Unlock()
	resp := ot.mustCall("b", http.MethodGet, "/api/online/matches/"+joined.ID, "")
	if resp.Status != "finished" || resp.ResultReason != "aborted" || resp.Result != "*" {
		t.Fatalf("abort: %+v", resp)
	}
	for _, who := range []string{"a", "b"} {
		games, err := ot.s.Store.ListGames(ot.ids[who])
		if err != nil {
			t.Fatal(err)
		}
		if len(games) != 0 {
			t.Fatalf("%s keeps %d saved games of an aborted game", who, len(games))
		}
		if resumed := ot.mustCall(who, http.MethodPost, "/api/online/resume", ""); resumed.ID != "" {
			t.Fatalf("%s resumes an aborted game: %+v", who, resumed)
		}
	}
}

func TestOnlineDrawByAgreement(t *testing.T) {
	ot := newOnlineTester(t)
	joined := ot.room()
	base := "/api/online/matches/" + joined.ID
	ot.mustCall("a", http.MethodPost, base+"/move", `{"move":"e2e4"}`)

	if code, _, _ := ot.call("b", http.MethodPost, base+"/draw/accept", ""); code != http.StatusConflict {
		t.Fatalf("accept without offer = %d", code)
	}
	offered := ot.mustCall("a", http.MethodPost, base+"/draw/offer", "")
	if offered.DrawOfferedBy != "r" {
		t.Fatalf("offer: %+v", offered)
	}
	if seen := ot.mustCall("b", http.MethodGet, base, ""); seen.DrawOfferedBy != "r" {
		t.Fatalf("Black does not see the offer: %+v", seen)
	}
	declined := ot.mustCall("b", http.MethodPost, base+"/draw/decline", "")
	if declined.DrawOfferedBy != "" || declined.Status != "active" {
		t.Fatalf("decline: %+v", declined)
	}
	if code, _, _ := ot.call("a", http.MethodPost, base+"/draw/offer", ""); code != http.StatusConflict {
		t.Fatalf("repeat offer before moving again = %d", code)
	}

	// Black offers; White answers with a move, which declines it
	ot.mustCall("b", http.MethodPost, base+"/draw/offer", "")
	if after := ot.mustCall("a", http.MethodGet, base, ""); after.DrawOfferedBy != "b" {
		t.Fatalf("White does not see Black's offer: %+v", after)
	}
	if code, _, raw := ot.call("b", http.MethodPost, base+"/move", `{"move":"e7e5"}`); code != http.StatusOK {
		t.Fatalf("Black's move: %d %s", code, raw)
	}
	if after := ot.mustCall("a", http.MethodGet, base, ""); after.DrawOfferedBy != "b" {
		t.Fatalf("the offerer's own move must not clear the offer: %+v", after)
	}
	moved := ot.mustCall("a", http.MethodPost, base+"/move", `{"move":"g1f3"}`)
	if moved.DrawOfferedBy != "" {
		t.Fatalf("White's move should decline Black's offer: %+v", moved)
	}

	// Black offers, White offers too: that accepts
	ot.mustCall("b", http.MethodPost, base+"/draw/offer", "")
	done := ot.mustCall("a", http.MethodPost, base+"/draw/offer", "")
	if done.Status != "finished" || done.Result != "1/2-1/2" || done.ResultReason != "draw-agreement" || done.DrawOfferedBy != "" {
		t.Fatalf("mutual offer: %+v", done)
	}
	for _, who := range []string{"a", "b"} {
		g, err := ot.s.Store.GetGame(ot.ids[who], joined.ID+"-"+itoa(ot.ids[who]))
		if err != nil || g == nil {
			t.Fatal(who, g, err)
		}
		if g.Result != "1/2-1/2" {
			t.Fatalf("%s saved result %q", who, g.Result)
		}
	}
	if code, _, _ := ot.call("b", http.MethodPost, base+"/draw/offer", ""); code != http.StatusConflict {
		t.Fatalf("offer after the end = %d", code)
	}
}

func TestOnlineBotIdentityIsLanguageNeutral(t *testing.T) {
	ot := newOnlineTester(t)
	started := ot.mustCall("a", http.MethodPost, "/api/online/match", `{"botLevel":7,"botAfterMs":1}`)
	time.Sleep(5 * time.Millisecond)
	resp := ot.mustCall("a", http.MethodGet, "/api/online/matches/"+started.ID, "")
	if resp.Status != "active" || resp.OpponentType != "bot" || resp.BotLevel != 7 || resp.BlackPlayer != botPlayerName {
		t.Fatalf("bot match: %+v", resp)
	}
	if resp.ClockRunning {
		t.Fatal("clock running before White's first move")
	}
	games, err := ot.s.Store.ListGames(ot.ids["a"])
	if err != nil || len(games) != 1 {
		t.Fatal(games, err)
	}
	g := games[0]
	if g.BlackBotLevel == nil || *g.BlackBotLevel != 7 || g.RedBotLevel != nil {
		t.Fatalf("saved game bot fields: red=%v black=%v", g.RedBotLevel, g.BlackBotLevel)
	}
	if hasCJK(g.Title) || hasCJK(g.BlackPlayer) || g.Title == "" {
		t.Fatalf("saved game is not language-neutral: title=%q black=%q", g.Title, g.BlackPlayer)
	}
	if code, _, _ := ot.call("a", http.MethodPost, "/api/online/matches/"+started.ID+"/draw/offer", ""); code != http.StatusConflict {
		t.Fatalf("draw offer to the bot = %d", code)
	}
}

func TestRestoredMatchesKeepTheClockStoppedAndRenameTheBot(t *testing.T) {
	ot := newOnlineTester(t)
	old := `{"id":"online-old","status":"active","opponentType":"bot","botLevel":5,"fen":"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",` +
		`"moves":[],"red":{"userId":` + itoa(ot.ids["a"]) + `,"username":"test-user","color":"r"},"black":{"userId":0,"username":"电脑(5级)","color":"b"},` +
		`"redTimeMs":600000,"blackTimeMs":600000,"incrementMs":15000,"lastTickMs":1,"createdAtMs":1,"updatedAtMs":1}`
	if err := ot.s.Store.UpsertOnlineMatch(store.OnlineMatchRecord{ID: "online-old", Status: "active", RedUserID: ot.ids["a"], UpdatedAt: 1, Payload: old}); err != nil {
		t.Fatal(err)
	}
	resp := ot.mustCall("a", http.MethodPost, "/api/online/resume", "")
	if resp.ID != "online-old" || resp.BlackPlayer != botPlayerName || resp.BotLevel != 5 || resp.ClockRunning || resp.RedTimeMs != 600000 {
		t.Fatalf("restored: %+v", resp)
	}
}

func TestLegacyRestoreReadsTheBotField(t *testing.T) {
	ot := newOnlineTester(t)
	level := 6
	g := &store.Game{ID: "online-legacy-" + itoa(ot.ids["a"]), UserID: ot.ids["a"], Title: "2026-12-01", RedPlayer: "test-user",
		BlackPlayer: botPlayerName, BlackBotLevel: &level, Result: "*", InitialFEN: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
		Moves: json.RawMessage(`["e2e4"]`), Source: "online", CreatedAt: 1, UpdatedAt: 2}
	if _, err := ot.s.Store.UpsertGame(g); err != nil {
		t.Fatal(err)
	}
	resp := ot.mustCall("a", http.MethodPost, "/api/online/resume", "")
	if resp.ID != "online-legacy" || resp.OpponentType != "bot" || resp.BotLevel != 6 || !resp.ClockRunning {
		t.Fatalf("legacy restore: %+v", resp)
	}
}

func itoa(n int64) string {
	b, _ := json.Marshal(n)
	return string(b)
}
