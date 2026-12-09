package engine

import (
	"strconv"
	"strings"
	"testing"
)

func movetimeMs(goCmd string) int {
	fields := strings.Fields(goCmd)
	for i, f := range fields {
		if f == "movetime" && i+1 < len(fields) {
			n, _ := strconv.Atoi(fields[i+1])
			return n
		}
	}
	return 0
}

// The strongest level answers in about two seconds (it took 4 s, audit 2026-12-09), and the
// time ladder never goes down as the level goes up.
func TestTopLevelsThinkAboutTwoSeconds(t *testing.T) {
	if got := movetimeMs(levels[MaxLevel].goCmd); got < 1500 || got > 2500 {
		t.Fatalf("level %d movetime = %d ms, want 1.5-2.5 s", MaxLevel, got)
	}
	prev := 0
	for level := 7; level <= MaxLevel; level++ {
		got := movetimeMs(levels[level].goCmd)
		if got < prev {
			t.Fatalf("level %d thinks %d ms, less than level %d (%d ms)", level, got, level-1, prev)
		}
		prev = got
	}
}
