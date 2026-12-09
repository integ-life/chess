# Sound clips: sources and licences

All source recordings are from [Freesound](https://freesound.org) and are released under
**CC0 1.0 Universal (public domain dedication)**: https://creativecommons.org/publicdomain/zero/1.0/
No attribution is required; it is recorded here so the clips can be traced and replaced.

The clips were cut from the Freesound **HQ MP3 previews** (128 kbps) of each sound, then edited:
trimmed to a single hit (2 ms pre-roll, raised-cosine fade-out), high-passed (60–150 Hz), level-normalised,
and in places pitch-shifted (tape-style resample) as noted below. Encoded as Ogg Opus (64 kbps mono) with an
MP3 fallback (96 kbps mono). Built 2026-12-09.

| Clip | Source (CC0) | Edit |
|---|---|---|
| `move-1..3` | [Chess Pieces](https://freesound.org/people/MattyCauldron/sounds/765866/) by MattyCauldron (felted pieces set on a board) | three takes at 26.3 s, 33.7 s, 20.6 s; 180 ms |
| `capture-1..3` | [Chess Pieces Move (Close)](https://freesound.org/people/JJTaynos/sounds/733927/) by JJTaynos | three firmer takes at 24.4 s, 30.1 s, 38.4 s; 220 ms |
| `check-1..2` | [Thin bell ding 3](https://freesound.org/people/Khrinx/sounds/333694/) by Khrinx | original pitch and 1.04×; 800 ms |
| `illegal-1` | [SingleKnock_Wood](https://freesound.org/people/NoisyRedFox/sounds/742356/) by NoisyRedFox | low-passed at 2.2 kHz, −15 dBFS; 140 ms |
| `start-1` | [Board Start.mp3](https://freesound.org/people/el_boss/sounds/546121/) by el_boss (pieces scattered on a wooden board) | 550 ms |
| `end-1` | [CLOCK PRESS Far](https://freesound.org/people/JJTaynos/sounds/733931/) by JJTaynos (a chess clock button) | take at 16.8 s; 250 ms |

`frontend/scripts/build_sfx.py chess <outdir>` rebuilds every clip from the Freesound previews
(it also writes an `audition.wav` with every cue in sequence for listening).
