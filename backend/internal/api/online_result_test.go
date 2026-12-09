package api

import (
	"testing"

	"chess/backend/internal/chess"
)

func playFinalMove(t *testing.T, fen, iccs string) *onlineMatch {
	t.Helper()
	s, _ := testServerAndToken(t)
	pos, err := chess.ParseFEN(fen)
	if err != nil {
		t.Fatal(err)
	}
	move, err := chess.MoveFromICCS(iccs)
	if err != nil {
		t.Fatal(err)
	}
	m := &onlineMatch{ID: "result-test", Status: "active", Position: pos}
	s.onlineHub().applyMoveLocked(m, move, s)
	return m
}

func TestOnlineStalemateIsADraw(t *testing.T) {
	m := playFinalMove(t, "7k/8/6K1/8/8/8/5Q2/8 w - - 0 1", "f2f7")
	if m.Status != "finished" || m.ResultReason != "stalemate" || m.Result != "1/2-1/2" {
		t.Fatalf("stalemate: status=%q reason=%q result=%q", m.Status, m.ResultReason, m.Result)
	}
}

func TestOnlineCheckmateIsAWin(t *testing.T) {
	m := playFinalMove(t, "7k/8/6K1/8/8/8/6Q1/8 w - - 0 1", "g2g7")
	if m.Status != "finished" || m.ResultReason != "checkmate" || m.Result != "1-0" {
		t.Fatalf("white mates: status=%q reason=%q result=%q", m.Status, m.ResultReason, m.Result)
	}
	m = playFinalMove(t, "8/8/8/8/8/6k1/q7/7K b - - 0 1", "a2g2")
	if m.Status != "finished" || m.ResultReason != "checkmate" || m.Result != "0-1" {
		t.Fatalf("black mates: result=%q", m.Result)
	}
}
