"""Build the move-feel sound clips from CC0 Freesound HQ previews.

Usage: SFX_SRC=<dir with fs_<id>.mp3 previews> python3 build_sfx.py <site: xiangqi|chess> <outdir>
Needs numpy and ffmpeg (libopus, libmp3lame). Download each source's HQ preview from its Freesound page
(see src/audio/clips/NOTICE.md) and save it as fs_<freesound id>.mp3 in SFX_SRC.
Writes <cue>-<n>.ogg (Opus) and <cue>-<n>.mp3 plus masters/<cue>-<n>.wav and audition.wav.
"""
import os, subprocess, sys
import numpy as np

SR = 48000
SRC = os.environ.get('SFX_SRC', 'sfx-src')

def load(fid, speed=1.0):
    """Decode a Freesound preview to mono float32 @48k; speed<1 = slower & lower (tape-style pitch shift)."""
    af = f'asetrate={int(SR*speed)},aresample={SR}' if speed != 1.0 else 'anull'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/fs_{fid}.mp3', '-ac', '1', '-ar', str(SR), '-af', af,
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)

def onset(x, t, search=0.06):
    """Refine a rough onset time (s): first sample within +-search s that reaches 20% of the local peak."""
    a, b = max(0, int((t - search) * SR)), int((t + search) * SR)
    seg = np.abs(x[a:b]); pk = seg.max()
    return a + int(np.argmax(seg > 0.2 * pk))

def cut(fid, t, length, speed=1.0, pre=0.002, tail=0.5):
    """Cut `length` s starting `pre` s before the transient; raised-cosine fade over the last `tail` fraction."""
    x = load(fid, speed)
    i = onset(x, t / speed) - int(pre * SR)
    y = x[i:i + int(length * SR)].copy()
    fi = int(0.001 * SR); y[:fi] *= np.linspace(0, 1, fi)
    n = int(len(y) * tail); y[-n:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, n)))
    return y

def ffilter(y, af):
    """Run a float signal through an ffmpeg audio filter chain (EQ etc.)."""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', af,
                        '-f', 'f64le', '-'], input=y.astype(np.float64).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float64)[:len(y)]

def mix(*parts):
    """parts: (signal, delay_s, gain_db)"""
    n = max(int(d * SR) + len(s) for s, d, _ in parts)
    out = np.zeros(n)
    for s, d, g in parts:
        i = int(d * SR); out[i:i + len(s)] += s * 10 ** (g / 20)
    return out

def norm(y, peak_db):
    return y / np.abs(y).max() * 10 ** (peak_db / 20)

def hp(y, f=70):
    return ffilter(y, f'highpass=f={f}:poles=2')

def xiangqi():
    c = {}
    # 落子：棋子拍在木棋盘上 — Go stone on a kaya board (Hongsungbock "baduk2", #840425), three takes.
    c['move'] = [norm(hp(cut(840425, t, 0.22)), -4) for t in (5.335, 7.275, 12.71)]
    # 吃子：先碰到对方棋子（domino clack, Macif #329099），30 ms 后重重拍下 (baduk2 with more body).
    cap = []
    for click_t, slap_t in ((7.35, 1.535), (8.57, 16.915), (11.765, 20.04)):
        click = cut(329099, click_t, 0.09, tail=0.7)
        slap = ffilter(cut(840425, slap_t, 0.28), 'bass=g=5:f=220:w=0.8')
        cap.append(norm(hp(mix((click, 0, -9), (slap, 0.03, 0))), -1))
    c['capture'] = cap
    # 将军：落子之后一声细铃 (Khrinx "Thin bell ding 3", #333694), pitched down a little for a bronze colour.
    c['check'] = [norm(hp(cut(333694, 0.05, 0.9, speed=s, tail=0.75), 150), -9) for s in (0.87, 0.91)]
    # 不合法：一声闷的轻敲 (NoisyRedFox "SingleKnock_Wood", #742356), low-passed and quiet.
    c['illegal'] = [norm(ffilter(cut(742356, 0.045, 0.14, tail=0.6), 'lowpass=f=2200,highpass=f=120'), -15)]
    # 开局：摆棋 — pieces scattered on a wooden board (el_boss "Board Start", #546121).
    c['start'] = [norm(hp(cut(546121, 0.055, 0.55, pre=0.01, tail=0.4)), -7)]
    # 终局（印章）：the baduk slap slowed to 0.6x (a heavy wooden stamp) layered with the dry slap.
    big = ffilter(cut(840425, 7.275, 0.5, speed=0.6, tail=0.6), 'lowpass=f=7000,bass=g=3:f=180')
    dry = cut(840425, 7.275, 0.2)
    c['end'] = [norm(hp(mix((big, 0, 0), (dry, 0, -10)), 50), -2)]
    return c

def chess():
    c = {}
    # Move: a felted wooden piece set down (MattyCauldron "Chess Pieces", #765866), three takes.
    c['move'] = [norm(hp(cut(765866, t, 0.18), 60), -4) for t in (26.285, 33.72, 20.55)]
    # Capture: a firmer, harder piece contact (JJTaynos "Chess Pieces Move (Close)", #733927).
    c['capture'] = [norm(hp(cut(733927, t, 0.22), 60), -1.5) for t in (24.41, 30.13, 38.445)]
    # Check: a small thin bell after the piece lands (Khrinx #333694).
    c['check'] = [norm(hp(cut(333694, 0.05, 0.8, speed=s, tail=0.75), 150), -10) for s in (1.0, 1.04)]
    c['illegal'] = [norm(ffilter(cut(742356, 0.045, 0.14, tail=0.6), 'lowpass=f=2200,highpass=f=120'), -15)]
    # Start: pieces scattered on a wooden board for a reset (el_boss "Board Start", #546121).
    c['start'] = [norm(hp(cut(546121, 0.055, 0.55, pre=0.01, tail=0.4)), -7)]
    # End: the chess clock button pressed (JJTaynos "CLOCK PRESS Far", #733931).
    c['end'] = [norm(hp(cut(733931, 16.835, 0.25), 80), -3)]
    return c

def write(y, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', path],
                   input=y.tobytes(), check=True)

def main():
    site, out = sys.argv[1], sys.argv[2]
    os.makedirs(f'{out}/masters', exist_ok=True)
    cues = xiangqi() if site == 'xiangqi' else chess()
    aud = []
    for name, variants in cues.items():
        for i, y in enumerate(variants, 1):
            base = f'{name}-{i}'
            wav = f'{out}/masters/{base}.wav'
            write(y, wav)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libopus', '-b:a', '64k', '-ac', '1', f'{out}/{base}.ogg'], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '96k', '-ac', '1', '-ar', '44100', f'{out}/{base}.mp3'], check=True)
            aud += [y, np.zeros(int(0.45 * SR))]
            print(f'{base}: {len(y)/SR*1000:.0f} ms peak {20*np.log10(np.abs(y).max()):.1f} dBFS')
    write(np.concatenate(aud), f'{out}/audition.wav')

main()
