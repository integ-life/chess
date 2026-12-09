package api

import (
	"context"
	"encoding/json"
	"math/rand"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"

	"chess/backend/internal/chess"
	"chess/backend/internal/store"
)

const (
	onlineInitialTimeMs = int64(10 * 60 * 1000)
	defaultIncrementMs  = int64(15 * 1000)
	defaultBotAfterMs   = int64(8 * 1000)
	// firstMoveWindow: the clocks start at White's first move; a game in which White has not moved
	// by then is aborted (no result, nothing saved) so that neither side is stuck in it.
	firstMoveWindow = 2 * time.Minute
	// botPlayerName is the stored display fallback for the server engine. Clients identify the bot
	// by opponentType/botLevel (matches) or redBotLevel/blackBotLevel (games), never by this name.
	botPlayerName = "Stockfish"
	// resultReasonDrawAgreement matches the frontend's gameEnd vocabulary.
	resultReasonDrawAgreement = "draw-agreement"
	resultReasonAborted       = "aborted"
)

type onlineHub struct {
	mu      sync.Mutex
	waiting *onlineMatch
	matches map[string]*onlineMatch
	rooms   map[string]*onlineMatch
	// presence: matchID -> userID -> last sign of life (online_presence.go). Memory only.
	presence map[string]map[int64]*playerPresence
}

type onlinePlayer struct {
	UserID   int64       `json:"-"`
	Username string      `json:"username"`
	Color    chess.Color `json:"-"`
}

type onlineMatch struct {
	ID           string
	RoomCode     string
	Status       string
	OpponentType string
	BotLevel     int
	BotThinking  bool
	InitialFEN   string
	Position     *chess.Position
	Moves        []string
	Red          onlinePlayer
	Black        onlinePlayer
	RedTimeMs    int64
	BlackTimeMs  int64
	IncrementMs  int64
	LastTick     time.Time // zero until White's first move: the clock is not running
	StartedAt    time.Time // when both players were seated
	WaitingUntil time.Time
	Result       string
	ResultReason string
	// DrawOfferedBy is "r" or "b" while that side's draw offer stands. DrawOfferPly records, per
	// colour, the ply of that side's last offer, so a declined offer cannot be repeated until
	// another move has been played.
	DrawOfferedBy     string
	RedDrawOfferPly   int
	BlackDrawOfferPly int
	CreatedAt         time.Time
	UpdatedAt         time.Time
	persistedAt       int64 // updated_at of the last saved game rows (unix ms)
}

type startOnlineMatchRequest struct {
	BotAfterMs    int64 `json:"botAfterMs"`
	BotLevel      int   `json:"botLevel"`
	InitialTimeMs int64 `json:"initialTimeMs"`
	IncrementMs   int64 `json:"incrementMs"`
}

type onlineMoveRequest struct {
	Move string `json:"move"`
}

type onlinePlayerSnapshot struct {
	UserID   int64  `json:"userId"`
	Username string `json:"username"`
	Color    string `json:"color"`
}

type onlineMatchSnapshot struct {
	ID             string               `json:"id"`
	RoomCode       string               `json:"roomCode"`
	Status         string               `json:"status"`
	OpponentType   string               `json:"opponentType"`
	BotLevel       int                  `json:"botLevel"`
	BotThinking    bool                 `json:"botThinking"`
	InitialFEN     string               `json:"initialFen"`
	FEN            string               `json:"fen"`
	Moves          []string             `json:"moves"`
	Red            onlinePlayerSnapshot `json:"red"`
	Black          onlinePlayerSnapshot `json:"black"`
	RedTimeMs      int64                `json:"redTimeMs"`
	BlackTimeMs    int64                `json:"blackTimeMs"`
	IncrementMs    int64                `json:"incrementMs"`
	LastTickMs     int64                `json:"lastTickMs"`
	StartedAtMs    int64                `json:"startedAtMs,omitempty"`
	WaitingUntilMs int64                `json:"waitingUntilMs"`
	Result         string               `json:"result"`
	ResultReason   string               `json:"resultReason"`
	DrawOfferedBy  string               `json:"drawOfferedBy,omitempty"`
	RedDrawPly     int                  `json:"redDrawOfferPly,omitempty"`
	BlackDrawPly   int                  `json:"blackDrawOfferPly,omitempty"`
	CreatedAtMs    int64                `json:"createdAtMs"`
	UpdatedAtMs    int64                `json:"updatedAtMs"`
}

type onlineMatchResponse struct {
	ID           string   `json:"id"`
	RoomCode     string   `json:"roomCode,omitempty"`
	Status       string   `json:"status"`
	OpponentType string   `json:"opponentType"`
	BotLevel     int      `json:"botLevel,omitempty"`
	BotThinking  bool     `json:"botThinking"`
	PlayerColor  string   `json:"playerColor"`
	Turn         string   `json:"turn"`
	InitialFEN   string   `json:"initialFen"`
	FEN          string   `json:"fen"`
	Moves        []string `json:"moves"`
	RedPlayer    string   `json:"redPlayer"`
	BlackPlayer  string   `json:"blackPlayer"`
	RedTimeMs    int64    `json:"redTimeMs"`
	BlackTimeMs  int64    `json:"blackTimeMs"`
	IncrementMs  int64    `json:"incrementMs"`
	WaitingUntil int64    `json:"waitingUntil,omitempty"`
	// ClockRunning is false until White's first move; FirstMoveDeadline (unix ms) is when the
	// game is aborted if White has still not moved.
	ClockRunning      bool   `json:"clockRunning"`
	FirstMoveDeadline int64  `json:"firstMoveDeadline,omitempty"`
	DrawOfferedBy     string `json:"drawOfferedBy,omitempty"`
	Result            string `json:"result"`
	ResultReason      string `json:"resultReason,omitempty"`
	// ServerTimeMs lets clients count down to the deadlines below on their own clock.
	ServerTimeMs int64 `json:"serverTimeMs,omitempty"`
	// Games against a person: the opponent has left the board (online_presence.go).
	// OpponentAwaySinceMs is their last sign of life; from OpponentClaimAtMs the viewer may
	// claim the win. Absent while the opponent is connected.
	OpponentAway        bool  `json:"opponentAway,omitempty"`
	OpponentAwaySinceMs int64 `json:"opponentAwaySinceMs,omitempty"`
	OpponentClaimAtMs   int64 `json:"opponentClaimAtMs,omitempty"`
}

func newOnlineHub() *onlineHub {
	return &onlineHub{matches: map[string]*onlineMatch{}, rooms: map[string]*onlineMatch{}}
}

func (s *Server) onlineHub() *onlineHub {
	if s.Online == nil {
		s.Online = newOnlineHub()
	}
	return s.Online
}

func (s *Server) handleCreateOnlineRoom(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	var req startOnlineMatchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil && err.Error() != "EOF" {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	normalizeTimeControl(&req)

	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()

	roomCode := hub.newRoomCodeLocked()
	matchID := "room-" + randomID()
	now := time.Now()
	m := &onlineMatch{
		ID:           matchID,
		RoomCode:     roomCode,
		Status:       "waiting",
		OpponentType: "human",
		InitialFEN:   chess.StartFEN,
		Position:     mustStartPosition(),
		Red:          onlinePlayer{UserID: user.ID, Username: user.Username, Color: chess.Red},
		RedTimeMs:    req.InitialTimeMs,
		BlackTimeMs:  req.InitialTimeMs,
		IncrementMs:  req.IncrementMs,
		CreatedAt:    now,
		UpdatedAt:    now,
	}
	hub.matches[matchID] = m
	hub.rooms[roomCode] = m
	hub.persistOnlineStateLocked(m, s)
	writeJSON(w, http.StatusOK, m.responseFor(user.ID))
}

func (s *Server) handleJoinOnlineRoom(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	roomCode := normalizeRoomCode(r.PathValue("code"))
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()

	m := hub.rooms[roomCode]
	if m == nil {
		m = hub.restoreRoomLocked(roomCode, s)
	}
	if m == nil {
		writeError(w, http.StatusNotFound, "room not found")
		return
	}
	hub.tickLocked(m, time.Now(), s)
	if m.Red.UserID == user.ID || m.Black.UserID == user.ID {
		writeJSON(w, http.StatusOK, m.responseFor(user.ID))
		return
	}
	if m.Status != "waiting" || m.Black.UserID != 0 {
		writeError(w, http.StatusConflict, "room is already full")
		return
	}
	m.Black = onlinePlayer{UserID: user.ID, Username: user.Username, Color: chess.Black}
	m.activate(time.Now())
	hub.persistMatchLocked(m, s)
	hub.persistOnlineStateLocked(m, s)
	writeJSON(w, http.StatusOK, m.responseFor(user.ID))
}

func (s *Server) handleStartOnlineMatch(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	var req startOnlineMatchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil && err.Error() != "EOF" {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if req.BotAfterMs <= 0 {
		req.BotAfterMs = defaultBotAfterMs
	}
	if req.BotLevel <= 0 {
		req.BotLevel = 3
	}
	req.BotLevel = min(max(req.BotLevel, 1), 10)
	normalizeTimeControl(&req)

	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	hub.expireWaitingLocked(time.Now(), s)

	if hub.waiting != nil && hub.waiting.Red.UserID != user.ID {
		m := hub.waiting
		hub.waiting = nil
		m.OpponentType = "human"
		m.Black = onlinePlayer{UserID: user.ID, Username: user.Username, Color: chess.Black}
		m.activate(time.Now())
		hub.persistMatchLocked(m, s)
		hub.persistOnlineStateLocked(m, s)
		writeJSON(w, http.StatusOK, m.responseFor(user.ID))
		return
	}
	if hub.waiting != nil && hub.waiting.Red.UserID == user.ID {
		writeJSON(w, http.StatusOK, hub.waiting.responseFor(user.ID))
		return
	}

	matchID := "online-" + randomID()
	m := &onlineMatch{
		ID:           matchID,
		Status:       "waiting",
		OpponentType: "human",
		InitialFEN:   chess.StartFEN,
		Position:     mustStartPosition(),
		Red:          onlinePlayer{UserID: user.ID, Username: user.Username, Color: chess.Red},
		BotLevel:     req.BotLevel,
		RedTimeMs:    req.InitialTimeMs,
		BlackTimeMs:  req.InitialTimeMs,
		IncrementMs:  req.IncrementMs,
		WaitingUntil: time.Now().Add(time.Duration(req.BotAfterMs) * time.Millisecond),
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	hub.matches[matchID] = m
	hub.waiting = m
	hub.persistOnlineStateLocked(m, s)
	writeJSON(w, http.StatusOK, m.responseFor(user.ID))
}

func (s *Server) handleResumeOnlineMatch(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()

	if m := hub.openMatchForUserLocked(user.ID); m != nil {
		hub.touchPresenceLocked(m, user.ID, time.Now(), true, s)
		hub.expireWaitingLocked(time.Now(), s)
		hub.tickLocked(m, time.Now(), s)
		writeJSON(w, http.StatusOK, hub.responseForLocked(m, user.ID))
		return
	}
	m := hub.restoreLatestForUserLocked(user.ID, user.Username, s)
	if m == nil {
		writeJSON(w, http.StatusOK, nil)
		return
	}
	hub.touchPresenceLocked(m, user.ID, time.Now(), true, s)
	hub.expireWaitingLocked(time.Now(), s)
	hub.tickLocked(m, time.Now(), s)
	writeJSON(w, http.StatusOK, hub.responseForLocked(m, user.ID))
}

func (s *Server) handleGetOnlineMatch(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	m, ok := s.onlineMatchForRequest(w, r, user.ID)
	if !ok {
		return
	}
	hub := s.onlineHub()
	hub.mu.Lock()
	response := hub.responseForLocked(m, user.ID)
	hub.mu.Unlock()
	writeJSON(w, http.StatusOK, response)
}

func (s *Server) handleCancelOnlineMatch(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()

	m, ok := hub.matchForUserOrRestoreLocked(r.PathValue("id"), user.ID, s)
	if !ok {
		writeError(w, http.StatusNotFound, "match not found")
		return
	}
	if m.Status != "waiting" {
		writeError(w, http.StatusConflict, "only waiting matches can be cancelled")
		return
	}
	if hub.waiting == m {
		hub.waiting = nil
	}
	if m.RoomCode != "" {
		delete(hub.rooms, m.RoomCode)
	}
	delete(hub.matches, m.ID)
	_ = s.Store.DeleteOnlineMatch(m.ID)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func (s *Server) handleOnlineMove(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	var req onlineMoveRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	move, err := chess.MoveFromICCS(req.Move)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	hub := s.onlineHub()
	var botFen string
	var botLevel int
	var matchID string

	hub.mu.Lock()
	m, ok := hub.matchForUserOrRestoreLocked(r.PathValue("id"), user.ID, s)
	if !ok {
		hub.mu.Unlock()
		writeError(w, http.StatusNotFound, "match not found")
		return
	}
	hub.touchPresenceLocked(m, user.ID, time.Now(), true, s)
	hub.tickLocked(m, time.Now(), s)
	if m.Status != "active" {
		hub.mu.Unlock()
		writeJSON(w, http.StatusOK, m.responseFor(user.ID))
		return
	}
	if m.BotThinking {
		hub.mu.Unlock()
		writeError(w, http.StatusConflict, "opponent is thinking")
		return
	}
	if colorName(m.Position.Turn) != m.responseFor(user.ID).PlayerColor {
		hub.mu.Unlock()
		writeError(w, http.StatusConflict, "not your turn")
		return
	}
	if !m.Position.IsLegal(move) {
		hub.mu.Unlock()
		writeError(w, http.StatusUnprocessableEntity, "illegal move")
		return
	}
	hub.applyMoveLocked(m, move, s)
	if m.Status == "active" && m.OpponentType == "bot" && m.Position.Turn == chess.Black {
		m.BotThinking = true
		hub.persistOnlineStateLocked(m, s)
		botFen = m.Position.FEN()
		botLevel = m.BotLevel
		matchID = m.ID
	}
	resp := m.responseFor(user.ID)
	hub.mu.Unlock()

	if botFen != "" {
		go s.playBotMove(matchID, botFen, botLevel)
	}
	writeJSON(w, http.StatusOK, resp)
}

func (s *Server) handleOnlineResign(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	m, ok := hub.matchForUserOrRestoreLocked(r.PathValue("id"), user.ID, s)
	if !ok {
		writeError(w, http.StatusNotFound, "match not found")
		return
	}
	hub.tickLocked(m, time.Now(), s)
	if m.Status == "active" || m.Status == "waiting" {
		if hub.waiting == m {
			hub.waiting = nil
		}
		if m.RoomCode != "" {
			delete(hub.rooms, m.RoomCode)
		}
		m.Status = "finished"
		m.ResultReason = "resign"
		if m.Red.UserID == user.ID {
			m.Result = "0-1"
		} else {
			m.Result = "1-0"
		}
		m.UpdatedAt = time.Now()
		hub.persistMatchLocked(m, s)
		hub.persistOnlineStateLocked(m, s)
	}
	writeJSON(w, http.StatusOK, m.responseFor(user.ID))
}

// Draw by agreement. A player offers a draw; the opponent accepts or declines it, and making a
// move instead of answering declines it too. Offering while the opponent's offer stands accepts
// it. Each side may offer at most once per ply, so after a decline it can offer again once
// either side has moved. The computer does not take draw offers.
func (s *Server) handleOnlineDrawOffer(w http.ResponseWriter, r *http.Request) {
	s.handleOnlineDraw(w, r, "offer")
}

func (s *Server) handleOnlineDrawAccept(w http.ResponseWriter, r *http.Request) {
	s.handleOnlineDraw(w, r, "accept")
}

func (s *Server) handleOnlineDrawDecline(w http.ResponseWriter, r *http.Request) {
	s.handleOnlineDraw(w, r, "decline")
}

func (s *Server) handleOnlineDraw(w http.ResponseWriter, r *http.Request, action string) {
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
	hub.tickLocked(m, now, s)
	if m.Status != "active" {
		writeError(w, http.StatusConflict, "game is not in progress")
		return
	}
	if m.OpponentType == "bot" {
		writeError(w, http.StatusConflict, "the computer does not accept draw offers")
		return
	}
	me := m.responseFor(user.ID).PlayerColor
	opponent := "r"
	if me == "r" {
		opponent = "b"
	}
	if action == "offer" && m.DrawOfferedBy == opponent {
		action = "accept"
	}
	switch action {
	case "offer":
		if m.DrawOfferedBy == me {
			writeJSON(w, http.StatusOK, m.responseFor(user.ID))
			return
		}
		ply := len(m.Moves) + 1
		last := &m.RedDrawOfferPly
		if me == "b" {
			last = &m.BlackDrawOfferPly
		}
		if *last == ply {
			writeError(w, http.StatusConflict, "make a move before offering a draw again")
			return
		}
		*last = ply
		m.DrawOfferedBy = me
	case "accept":
		if m.DrawOfferedBy != opponent {
			writeError(w, http.StatusConflict, "no draw offer to accept")
			return
		}
		m.Status = "finished"
		m.Result = "1/2-1/2"
		m.ResultReason = resultReasonDrawAgreement
		m.DrawOfferedBy = ""
		if m.RoomCode != "" {
			delete(hub.rooms, m.RoomCode)
		}
		m.UpdatedAt = now
		hub.persistMatchLocked(m, s)
	case "decline":
		if m.DrawOfferedBy != opponent {
			writeError(w, http.StatusConflict, "no draw offer to decline")
			return
		}
		m.DrawOfferedBy = ""
	}
	m.UpdatedAt = now
	hub.persistOnlineStateLocked(m, s)
	writeJSON(w, http.StatusOK, m.responseFor(user.ID))
}

func (s *Server) onlineMatchForRequest(w http.ResponseWriter, r *http.Request, userID int64) (*onlineMatch, bool) {
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	hub.expireWaitingLocked(time.Now(), s)
	m, ok := hub.matchForUserOrRestoreLocked(r.PathValue("id"), userID, s)
	if !ok {
		writeError(w, http.StatusNotFound, "match not found")
		return nil, false
	}
	hub.touchPresenceLocked(m, userID, time.Now(), true, s)
	hub.tickLocked(m, time.Now(), s)
	return m, true
}

func (hub *onlineHub) expireWaitingLocked(now time.Time, s *Server) {
	if hub.waiting == nil || now.Before(hub.waiting.WaitingUntil) {
		return
	}
	m := hub.waiting
	hub.waiting = nil
	m.OpponentType = "bot"
	if m.BotLevel <= 0 {
		m.BotLevel = 3
	}
	m.Black = onlinePlayer{Username: botPlayerName, Color: chess.Black}
	m.activate(now)
	hub.persistMatchLocked(m, s)
	hub.persistOnlineStateLocked(m, s)
}

func (hub *onlineHub) openMatchForUserLocked(userID int64) *onlineMatch {
	for _, m := range hub.matches {
		if (m.Status == "waiting" || m.Status == "active") && (m.Red.UserID == userID || m.Black.UserID == userID) {
			return m
		}
	}
	return nil
}

func (hub *onlineHub) matchForUserLocked(id string, userID int64) (*onlineMatch, bool) {
	m := hub.matches[id]
	if m == nil {
		return nil, false
	}
	if m.Red.UserID == userID || m.Black.UserID == userID {
		return m, true
	}
	return nil, false
}

func (hub *onlineHub) matchForUserOrRestoreLocked(id string, userID int64, s *Server) (*onlineMatch, bool) {
	if m, ok := hub.matchForUserLocked(id, userID); ok {
		return m, true
	}
	record, err := s.Store.OnlineMatchByID(id)
	if err != nil || record == nil {
		return nil, false
	}
	m := hub.restoreRecordLocked(record, s)
	if m == nil || (m.Red.UserID != userID && m.Black.UserID != userID) {
		return nil, false
	}
	return m, true
}

// activate seats both players. The clocks stay stopped until White's first move.
func (m *onlineMatch) activate(now time.Time) {
	m.Status = "active"
	m.StartedAt = now
	m.LastTick = time.Time{}
	m.UpdatedAt = now
}

func (m *onlineMatch) firstMoveDeadline() time.Time {
	// Bot games are never aborted: the clocks wait for White's first move, so a bot game the
	// player left before moving is still there when they come back (online_presence.go).
	if m.Status != "active" || len(m.Moves) > 0 || m.StartedAt.IsZero() || m.OpponentType == "bot" {
		return time.Time{}
	}
	return m.StartedAt.Add(firstMoveWindow)
}

// abortLocked ends a game that never started: no result, and the empty saved records are removed.
func (hub *onlineHub) abortLocked(m *onlineMatch, now time.Time, s *Server) {
	m.Status = "finished"
	m.Result = ""
	m.ResultReason = resultReasonAborted
	m.DrawOfferedBy = ""
	m.UpdatedAt = now
	if hub.waiting == m {
		hub.waiting = nil
	}
	if m.RoomCode != "" {
		delete(hub.rooms, m.RoomCode)
	}
	for _, p := range []onlinePlayer{m.Red, m.Black} {
		if p.UserID != 0 {
			_ = s.Store.DeleteGame(p.UserID, m.ID+"-"+strconv.FormatInt(p.UserID, 10), now.UnixMilli())
		}
	}
	hub.persistOnlineStateLocked(m, s)
}

func (hub *onlineHub) tickLocked(m *onlineMatch, now time.Time, s *Server) {
	if deadline := m.firstMoveDeadline(); !deadline.IsZero() && !now.Before(deadline) {
		hub.abortLocked(m, now, s)
		return
	}
	if m.Status != "active" || m.LastTick.IsZero() {
		return
	}
	// Bot games: the human's clock stops a short while after they left the board
	// (online_presence.go); the rest of the absence is never charged.
	if limit, capped := hub.botClockCapLocked(m); capped && limit.Before(now) {
		now = limit
	}
	elapsed := now.Sub(m.LastTick).Milliseconds()
	if elapsed <= 0 {
		return
	}
	if m.Position.Turn == chess.Red {
		m.RedTimeMs -= elapsed
		if m.RedTimeMs <= 0 {
			m.RedTimeMs = 0
			m.Status = "finished"
			m.Result = "0-1"
			m.ResultReason = "timeout"
		}
	} else {
		m.BlackTimeMs -= elapsed
		if m.BlackTimeMs <= 0 {
			m.BlackTimeMs = 0
			m.Status = "finished"
			m.Result = "1-0"
			m.ResultReason = "timeout"
		}
	}
	m.LastTick = now
	m.UpdatedAt = now
	if m.Status == "finished" {
		if m.RoomCode != "" {
			delete(hub.rooms, m.RoomCode)
		}
		hub.persistMatchLocked(m, s)
	}
	hub.persistOnlineStateLocked(m, s)
}

func (hub *onlineHub) applyMoveLocked(m *onlineMatch, move chess.Move, s *Server) {
	mover := m.Position.Turn
	if m.DrawOfferedBy != "" && m.DrawOfferedBy != colorName(mover) {
		// moving instead of accepting declines the opponent's offer
		m.DrawOfferedBy = ""
	}
	m.Position.Apply(move)
	m.Moves = append(m.Moves, move.ICCS())
	if mover == chess.Red {
		m.RedTimeMs += m.IncrementMs
	} else {
		m.BlackTimeMs += m.IncrementMs
	}
	m.LastTick = time.Now()
	m.UpdatedAt = m.LastTick
	switch chess.Status(m.Position) {
	case chess.Checkmate:
		m.Status = "finished"
		m.ResultReason = "checkmate"
	case chess.Stalemate:
		m.Status = "finished"
		m.ResultReason = "stalemate"
	}
	if m.Status == "finished" {
		if m.RoomCode != "" {
			delete(hub.rooms, m.RoomCode)
		}
		m.Result = boardEndResult(m.ResultReason, m.Position.Turn)
	}
	hub.persistMatchLocked(m, s)
	hub.persistOnlineStateLocked(m, s)
}

// boardEndResult is the PGN result of a game that ended on the board. In chess a stalemate is a
// draw; a checkmate is a win for the side that is not to move.
func boardEndResult(reason string, toMove chess.Color) string {
	if reason == "stalemate" {
		return "1/2-1/2"
	}
	if toMove == chess.Black {
		return "1-0"
	}
	return "0-1"
}

func (hub *onlineHub) persistMatchLocked(m *onlineMatch, s *Server) {
	// UpsertGame only applies a strictly newer updated_at, so two writes in one millisecond (a
	// move and the end of the game) must still get increasing stamps.
	now := max(time.Now().UnixMilli(), m.persistedAt+1)
	m.persistedAt = now
	players := []onlinePlayer{m.Red}
	if m.Black.UserID != 0 {
		players = append(players, m.Black)
	}
	for _, p := range players {
		if p.UserID == 0 {
			continue
		}
		id := m.ID + "-" + strconv.FormatInt(p.UserID, 10)
		moves, _ := json.Marshal(m.Moves)
		g := &store.Game{
			ID:     id,
			UserID: p.UserID,
			// A language-neutral title (the game date); clients may show a localized one instead.
			Title:       m.CreatedAt.Format("2006-01-02"),
			RedPlayer:   m.Red.Username,
			BlackPlayer: m.Black.Username,
			Result:      resultOrOngoing(m.Result),
			InitialFEN:  m.InitialFEN,
			Moves:       moves,
			Source:      "online",
			CreatedAt:   m.CreatedAt.UnixMilli(),
			UpdatedAt:   now,
			Deleted:     false,
		}
		if m.OpponentType == "bot" && m.Black.UserID == 0 {
			level := m.BotLevel
			g.BlackBotLevel = &level
		}
		ensureGameTree(g)
		_, _ = s.Store.UpsertGame(g)
	}
}

func (hub *onlineHub) persistOnlineStateLocked(m *onlineMatch, s *Server) {
	if m == nil {
		return
	}
	if m.Status == "finished" {
		_ = s.Store.DeleteOnlineMatch(m.ID)
		return
	}
	raw, err := json.Marshal(matchSnapshot(m))
	if err != nil {
		return
	}
	_ = s.Store.UpsertOnlineMatch(store.OnlineMatchRecord{
		ID:          m.ID,
		Status:      m.Status,
		RoomCode:    m.RoomCode,
		RedUserID:   m.Red.UserID,
		BlackUserID: m.Black.UserID,
		UpdatedAt:   m.UpdatedAt.UnixMilli(),
		Payload:     string(raw),
	})
}

func (hub *onlineHub) restoreLatestForUserLocked(userID int64, username string, s *Server) *onlineMatch {
	record, err := s.Store.LatestOpenOnlineMatchForUser(userID)
	if err == nil && record != nil {
		return hub.restoreRecordLocked(record, s)
	}
	return hub.restoreLegacyGameLocked(userID, username, s)
}

func (hub *onlineHub) restoreRoomLocked(roomCode string, s *Server) *onlineMatch {
	record, err := s.Store.OnlineMatchByRoomCode(roomCode)
	if err != nil || record == nil {
		return nil
	}
	return hub.restoreRecordLocked(record, s)
}

func (hub *onlineHub) restoreRecordLocked(record *store.OnlineMatchRecord, s *Server) *onlineMatch {
	if existing := hub.matches[record.ID]; existing != nil {
		return existing
	}
	m, err := matchFromSnapshot(record.Payload)
	if err != nil || m.Status == "finished" {
		_ = s.Store.DeleteOnlineMatch(record.ID)
		return nil
	}
	now := time.Now()
	if m.Status == "active" {
		// time while the server was down is not charged; before White's first move no clock runs
		if len(m.Moves) > 0 {
			m.LastTick = now
		} else {
			// the first-move window starts again: a restart never aborts a game
			m.LastTick = time.Time{}
			m.StartedAt = now
		}
		m.UpdatedAt = now
	}
	hub.matches[m.ID] = m
	hub.forgetPresenceLocked(m.ID)
	if m.Status == "waiting" {
		if m.RoomCode != "" {
			hub.rooms[m.RoomCode] = m
		} else if hub.waiting == nil || m.UpdatedAt.After(hub.waiting.UpdatedAt) {
			hub.waiting = m
		}
	}
	hub.persistOnlineStateLocked(m, s)
	if m.Status == "active" && m.OpponentType == "bot" && m.BotThinking {
		go s.playBotMove(m.ID, m.Position.FEN(), m.BotLevel)
	}
	return m
}

func (hub *onlineHub) restoreLegacyGameLocked(userID int64, username string, s *Server) *onlineMatch {
	game, err := s.Store.LatestOngoingOnlineGameForUser(userID)
	if err != nil || game == nil {
		return nil
	}
	suffix := "-" + strconv.FormatInt(userID, 10)
	if !strings.HasSuffix(game.ID, suffix) {
		return nil
	}
	matchID := strings.TrimSuffix(game.ID, suffix)
	rows, err := s.Store.OngoingOnlineGamesByMatchID(matchID)
	if err != nil {
		return nil
	}
	pos, moves, err := replayGamePosition(game.InitialFEN, game.Moves)
	if err != nil {
		return nil
	}
	now := time.Now()
	m := &onlineMatch{
		ID:           matchID,
		Status:       "active",
		OpponentType: "human",
		InitialFEN:   game.InitialFEN,
		Position:     pos,
		Moves:        moves,
		RedTimeMs:    onlineInitialTimeMs,
		BlackTimeMs:  onlineInitialTimeMs,
		IncrementMs:  defaultIncrementMs,
		StartedAt:    now,
		CreatedAt:    time.UnixMilli(game.CreatedAt),
		UpdatedAt:    now,
	}
	if len(moves) > 0 {
		m.LastTick = now
	}
	store.FillBotLevelsFromLegacyNames(game)
	blackIsBot := game.BlackBotLevel != nil || strings.HasPrefix(game.BlackPlayer, "电脑")
	if m.CreatedAt.IsZero() {
		m.CreatedAt = now
	}
	for _, row := range rows {
		if row.RedPlayer == game.RedPlayer {
			if row.UserID == userID {
				m.Red = onlinePlayer{UserID: userID, Username: username, Color: chess.Red}
			} else {
				m.Red = onlinePlayer{UserID: row.UserID, Username: row.RedPlayer, Color: chess.Red}
			}
		}
		if row.BlackPlayer == game.BlackPlayer {
			if row.UserID == userID {
				m.Black = onlinePlayer{UserID: userID, Username: username, Color: chess.Black}
			} else if !blackIsBot {
				m.Black = onlinePlayer{UserID: row.UserID, Username: row.BlackPlayer, Color: chess.Black}
			}
		}
	}
	if m.Red.Username == "" {
		m.Red = onlinePlayer{Username: game.RedPlayer, Color: chess.Red}
		if game.RedPlayer == username {
			m.Red.UserID = userID
		}
	}
	if m.Black.Username == "" {
		m.Black = onlinePlayer{Username: game.BlackPlayer, Color: chess.Black}
		if game.BlackPlayer == username {
			m.Black.UserID = userID
		}
	}
	if blackIsBot {
		// the field decides; the "电脑" prefix is only kept for rows saved before the field existed
		m.OpponentType = "bot"
		m.BotLevel = 3
		if game.BlackBotLevel != nil && *game.BlackBotLevel > 0 {
			m.BotLevel = *game.BlackBotLevel
		}
	}
	if m.Red.UserID != userID && m.Black.UserID != userID {
		return nil
	}
	hub.matches[m.ID] = m
	hub.persistOnlineStateLocked(m, s)
	return m
}

func (s *Server) playBotMove(matchID, fen string, level int) {
	pos, err := chess.ParseFEN(fen)
	if err != nil {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	res, err := s.Engine.BestMove(ctx, pos.FEN(), level)
	hub := s.onlineHub()
	hub.mu.Lock()
	defer hub.mu.Unlock()
	m := hub.matches[matchID]
	if m == nil || m.Status != "active" || m.Position.FEN() != fen || !m.BotThinking {
		return
	}
	m.BotThinking = false
	var move chess.Move
	if err == nil {
		move, err = chess.MoveFromICCS(res.BestMove)
	}
	if err != nil || !m.Position.IsLegal(move) {
		legal := chess.LegalMoves(m.Position)
		if len(legal) == 0 {
			return
		}
		move = legal[rand.Intn(len(legal))]
	}
	hub.tickLocked(m, time.Now(), s)
	if m.Status != "active" {
		return
	}
	hub.applyMoveLocked(m, move, s)
}

func (m *onlineMatch) responseFor(userID int64) onlineMatchResponse {
	playerColor := ""
	if m.Red.UserID == userID {
		playerColor = colorName(chess.Red)
	} else if m.Black.UserID == userID {
		playerColor = colorName(chess.Black)
	}
	waitingUntil := int64(0)
	if !m.WaitingUntil.IsZero() && m.Status == "waiting" {
		waitingUntil = m.WaitingUntil.UnixMilli()
	}
	drawOfferedBy := ""
	if m.Status == "active" {
		drawOfferedBy = m.DrawOfferedBy
	}
	return onlineMatchResponse{
		ID:                m.ID,
		RoomCode:          m.RoomCode,
		Status:            m.Status,
		OpponentType:      m.OpponentType,
		BotLevel:          m.BotLevel,
		BotThinking:       m.BotThinking,
		PlayerColor:       playerColor,
		Turn:              colorName(m.Position.Turn),
		InitialFEN:        m.InitialFEN,
		FEN:               m.Position.FEN(),
		Moves:             nonNilMoves(m.Moves),
		RedPlayer:         m.Red.Username,
		BlackPlayer:       m.Black.Username,
		RedTimeMs:         m.RedTimeMs,
		BlackTimeMs:       m.BlackTimeMs,
		IncrementMs:       m.IncrementMs,
		WaitingUntil:      waitingUntil,
		ClockRunning:      m.Status == "active" && !m.LastTick.IsZero(),
		FirstMoveDeadline: timeToUnixMilli(m.firstMoveDeadline()),
		DrawOfferedBy:     drawOfferedBy,
		Result:            resultOrOngoing(m.Result),
		ResultReason:      m.ResultReason,
		ServerTimeMs:      time.Now().UnixMilli(),
	}
}

func mustStartPosition() *chess.Position {
	pos, err := chess.ParseFEN(chess.StartFEN)
	if err != nil {
		panic(err)
	}
	return pos
}

func colorName(c chess.Color) string {
	if c == chess.Red {
		return "r"
	}
	return "b"
}

func resultOrOngoing(result string) string {
	if result == "" {
		return "*"
	}
	return result
}

func normalizeTimeControl(req *startOnlineMatchRequest) {
	if req.InitialTimeMs <= 0 {
		req.InitialTimeMs = onlineInitialTimeMs
	}
	if req.IncrementMs <= 0 {
		req.IncrementMs = defaultIncrementMs
	}
	req.InitialTimeMs = min(max(req.InitialTimeMs, int64(60*1000)), int64(60*60*1000))
	req.IncrementMs = min(max(req.IncrementMs, int64(0)), int64(60*1000))
}

func randomID() string {
	return strconv.FormatInt(time.Now().UnixNano(), 36) + "-" + strconv.FormatInt(rand.Int63(), 36)
}

func (hub *onlineHub) newRoomCodeLocked() string {
	for {
		code := strconv.FormatInt(rand.Int63n(36*36*36*36), 36)
		for len(code) < 4 {
			code = "0" + code
		}
		code = normalizeRoomCode(code)
		if hub.rooms[code] == nil {
			return code
		}
	}
}

func normalizeRoomCode(code string) string {
	out := make([]byte, 0, len(code))
	for i := range code {
		c := code[i]
		if c >= 'a' && c <= 'z' {
			c -= 'a' - 'A'
		}
		if (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') {
			out = append(out, c)
		}
	}
	return string(out)
}

func nonNilMoves(moves []string) []string {
	if moves == nil {
		return []string{}
	}
	return slices.Clone(moves)
}

func matchSnapshot(m *onlineMatch) onlineMatchSnapshot {
	return onlineMatchSnapshot{
		ID:           m.ID,
		RoomCode:     m.RoomCode,
		Status:       m.Status,
		OpponentType: m.OpponentType,
		BotLevel:     m.BotLevel,
		BotThinking:  m.BotThinking,
		InitialFEN:   m.InitialFEN,
		FEN:          m.Position.FEN(),
		Moves:        nonNilMoves(m.Moves),
		Red: onlinePlayerSnapshot{
			UserID:   m.Red.UserID,
			Username: m.Red.Username,
			Color:    colorName(m.Red.Color),
		},
		Black: onlinePlayerSnapshot{
			UserID:   m.Black.UserID,
			Username: m.Black.Username,
			Color:    colorName(m.Black.Color),
		},
		RedTimeMs:      m.RedTimeMs,
		BlackTimeMs:    m.BlackTimeMs,
		IncrementMs:    m.IncrementMs,
		LastTickMs:     timeToUnixMilli(m.LastTick),
		StartedAtMs:    timeToUnixMilli(m.StartedAt),
		WaitingUntilMs: timeToUnixMilli(m.WaitingUntil),
		Result:         m.Result,
		ResultReason:   m.ResultReason,
		DrawOfferedBy:  m.DrawOfferedBy,
		RedDrawPly:     m.RedDrawOfferPly,
		BlackDrawPly:   m.BlackDrawOfferPly,
		CreatedAtMs:    timeToUnixMilli(m.CreatedAt),
		UpdatedAtMs:    timeToUnixMilli(m.UpdatedAt),
	}
}

func matchFromSnapshot(raw string) (*onlineMatch, error) {
	var snap onlineMatchSnapshot
	if err := json.Unmarshal([]byte(raw), &snap); err != nil {
		return nil, err
	}
	pos, err := chess.ParseFEN(snap.FEN)
	if err != nil {
		return nil, err
	}
	m := &onlineMatch{
		ID:           snap.ID,
		RoomCode:     snap.RoomCode,
		Status:       snap.Status,
		OpponentType: snap.OpponentType,
		BotLevel:     snap.BotLevel,
		BotThinking:  snap.BotThinking,
		InitialFEN:   snap.InitialFEN,
		Position:     pos,
		Moves:        nonNilMoves(snap.Moves),
		Red: onlinePlayer{
			UserID:   snap.Red.UserID,
			Username: snap.Red.Username,
			Color:    parseColor(snap.Red.Color),
		},
		Black: onlinePlayer{
			UserID:   snap.Black.UserID,
			Username: snap.Black.Username,
			Color:    parseColor(snap.Black.Color),
		},
		RedTimeMs:         snap.RedTimeMs,
		BlackTimeMs:       snap.BlackTimeMs,
		IncrementMs:       snap.IncrementMs,
		LastTick:          unixMilliToTime(snap.LastTickMs),
		StartedAt:         unixMilliToTime(snap.StartedAtMs),
		WaitingUntil:      unixMilliToTime(snap.WaitingUntilMs),
		Result:            snap.Result,
		ResultReason:      snap.ResultReason,
		DrawOfferedBy:     snap.DrawOfferedBy,
		RedDrawOfferPly:   snap.RedDrawPly,
		BlackDrawOfferPly: snap.BlackDrawPly,
		CreatedAt:         unixMilliToTime(snap.CreatedAtMs),
		UpdatedAt:         unixMilliToTime(snap.UpdatedAtMs),
	}
	if m.InitialFEN == "" {
		m.InitialFEN = chess.StartFEN
	}
	if m.OpponentType == "" {
		m.OpponentType = "human"
	}
	if m.OpponentType == "bot" && m.Black.UserID == 0 {
		// snapshots saved before 2026-12-09 carry the old Chinese bot name
		m.Black.Username = botPlayerName
	}
	if m.Status == "" {
		m.Status = "active"
	}
	if m.IncrementMs == 0 {
		m.IncrementMs = defaultIncrementMs
	}
	if m.RedTimeMs == 0 {
		m.RedTimeMs = onlineInitialTimeMs
	}
	if m.BlackTimeMs == 0 {
		m.BlackTimeMs = onlineInitialTimeMs
	}
	now := time.Now()
	if m.CreatedAt.IsZero() {
		m.CreatedAt = now
	}
	if m.UpdatedAt.IsZero() {
		m.UpdatedAt = now
	}
	return m, nil
}

func replayGamePosition(initialFEN string, movesJSON json.RawMessage) (*chess.Position, []string, error) {
	if initialFEN == "" {
		initialFEN = chess.StartFEN
	}
	pos, err := chess.ParseFEN(initialFEN)
	if err != nil {
		return nil, nil, err
	}
	moves := []string{}
	if len(movesJSON) > 0 && string(movesJSON) != "null" {
		if err := json.Unmarshal(movesJSON, &moves); err != nil {
			return nil, nil, err
		}
	}
	for _, iccs := range moves {
		move, err := chess.MoveFromICCS(iccs)
		if err != nil {
			return nil, nil, err
		}
		if !pos.IsLegal(move) {
			return nil, nil, &illegalMoveError{iccs}
		}
		pos.Apply(move)
	}
	return pos, moves, nil
}

func parseColor(name string) chess.Color {
	if name == "b" {
		return chess.Black
	}
	return chess.Red
}

func timeToUnixMilli(t time.Time) int64 {
	if t.IsZero() {
		return 0
	}
	return t.UnixMilli()
}

func unixMilliToTime(ms int64) time.Time {
	if ms == 0 {
		return time.Time{}
	}
	return time.UnixMilli(ms)
}
