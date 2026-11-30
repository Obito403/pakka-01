# Linux end-to-end test of the Pakka Stories engine

Run on a headless Debian 12 x86-64 sandbox: **2 vCPU, 3.9 GB RAM, no GPU** (`swangle` software WebGL), no root
internet to Debian/Google mirrors, so `setup.ps1` could not be used. Everything below was installed by hand from
the npm registry and PyPI only.

Result: **the engine renders on Linux and the full PipeTest pipeline passes QA with 0 failed checks.**
4 bugs were found and fixed (see §5).

---

## 1. Environment actually used

| Tool | Version | How it was obtained | Kit's expectation |
|---|---|---|---|
| Node.js | v22.22.3 | pre-installed | 22.6+ ✔ |
| npm | 10.9.8 | pre-installed | ✔ |
| TypeScript | 7.0.2 (`npx tsc`) | `npm ci` | ✔ |
| Remotion | 4.0.541 + `@remotion/compositor-linux-x64-gnu` | `npm ci` (301 packages, 9 s) | ✔ |
| Python | 3.11.2 | pre-installed | 3.10+ ✔ |
| numpy / scipy / pillow / psutil | 2.4.6 / 1.17.1 / 13.0.0 / 7.2.2 | `pip install --break-system-packages` | same list as `setup.ps1` ✔ |
| FFmpeg | n9.0.2 static (2026) | PyPI `imageio-ffmpeg` → `/usr/local/bin/ffmpeg` | winget ffmpeg ✔ |
| FFprobe | 4.0.2 static | npm `ffprobe-static` binary → `/usr/local/bin/ffprobe` | winget ffprobe ✔ |
| Chromium | 158.0.8127.0 | npm `@sparticuz/chromium` (brotli tarball, `LD_LIBRARY_PATH` → its bundled AL2023 NSS libs) | Remotion headless shell (blocked: Chrome CDN) ✔ |

Why these sources: `apt`/`deb.debian.org`, `storage.googleapis.com` (Chrome for Testing) and
`cdn.playwright.dev` are unreachable from this sandbox; `registry.npmjs.org` and `pypi.org` are reachable, so every
binary comes from an npm tarball or a PyPI wheel. No shell script, no WSL, nothing added to the skill.
`powershell` is not installed, so `setup.ps1` parsing is the one skipped verify step (there is no PowerShell on
Linux; the file is untouched).

Two environment variables make this repeatable without editing the skill:

```bash
export PAKKA_BROWSER=/tmp/chromium          # any Chrome/Chromium binary
export PAKKA_CHROME_MODE=chrome-for-testing
export LD_LIBRARY_PATH=/tmp/chr/libs/lib    # NSS libs for that Chromium build
```

---

## 2. Checks

### 2.1 `python tools/verify.py` (final run)

```
python: 33 files compiled
node --check: 8 files
tsc --noEmit: clean
SKIPPED: PowerShell parse (no pwsh/powershell)
VERIFY: PASS (with skips)
```

`ffmpeg`, `ffprobe`, `node`, `npx` are no longer in the SKIPPED list. `npx tsc --noEmit` run directly in
`engine/`: **clean**, 83 `src` files type-checked (TypeScript 7.0.2 native compiler).

### 2.2 Full PipeTest pipeline

Commands (exactly the SKILL.md end-to-end test), all from `engine/`:

```
python tools/bed.py pipetest                                  -> public/pipetest-bed.wav 41.6 s, 36 sfx cues (ducked) (+stems)
python tools/cine_render.py PipeTest out/pipetest/pipetest.mp4 1232 --crf=15
python tools/master_audio.py PipeTest out/pipetest/pipetest.mp4  -> mastered to -16 LUFS
python tools/stems.py pipetest out/pipetest                   -> voice / music / sfx wavs
python tools/qa.py pipetest out/pipetest/pipetest.mp4 out/pipetest
python tools/cine.py check pipetest                           -> 9 shots, 0 issues, infographic-heavy time 0%
```

Render cost on this box: **1232 frames in 17.3 min (0.84 s/frame)** for the video pass + **8 min** for the
audio pass = 25.4 min total, concurrency 2. The kit's 0.17–0.3 s/frame figure is for a 4-thread laptop; this is
2 vCPU with software rendering, so ~2.5–4× slower per frame is expected.

### 2.3 `python tools/qa.py` — PASS (0 failed, 0 warnings), 21/21

```
PASS  valid mp4 with video + audio: mov,mp4,m4a,3gp,3g2,mj2, 1 video, 1 audio
PASS  native 1920x1080: 1920x1080
PASS  30 fps: 30/1 / 30/1
PASS  rendered natively at 1080p (composition 1920x1080, no --scale)
PASS  H.264 yuv420p: h264 yuv420p
PASS  frame count matches duration: 1232 frames, 41.10s
PASS  complete duration vs voice-over: video 41.10s, voice 41.04s
PASS  decodes without errors: clean
PASS  no black frames: 0 black stretches []
PASS  no frozen 10 s stretches: 0 at []
PASS  voice in sync (lag within 1 frame): lags ms [0.0 x7]
PASS  voice intact (correlation with original): corr [0.99, 0.976, 0.993, 0.996, 0.995, 0.991, 0.988]
PASS  loudness -18..-13 LUFS: -16.0 LUFS
PASS  no clipping (true peak below -1 dBTP): -2.5 dBTP
PASS  no audio dropouts (1.5 s below -55 dB): []
PASS  separate stems (voice, music, sfx): all present
PASS  voice stem is the untouched original: bit-exact
PASS  music + SFX sit under the voice (>= 10 dB): median margin 20.8 dB in speech
PASS  subtitle text = authoritative SRT: 21 cues vs 21 SRT blocks
PASS  no overlapping or duplicated cues: overlaps at []
PASS  brand subtitles switched on: CineVideo subtitles + subStyle brand/line
```

Stream details of the delivery file: H.264 **High** profile, `yuv420p`, `color_range=tv`, `color_space=bt709`,
AAC 192 kbps 48 kHz.

---

## 3. Delivery file

| | |
|---|---|
| Path | `engine/out/pipetest/pipetest.mp4` |
| Size | **52,890,722 bytes (50.4 MiB / 51 MB)** |
| Duration | 41.10 s, 1232 frames, 1920×1080, 30 fps |
| Stems | `out/pipetest/pipetest-{voice,music,sfx}.wav` |
| Subtitles | `out/pipetest/pipetest.srt` (21 cues) |
| Preview frames | `out/pipetest/preview-frame-{30,470,1058}.png` |

---

## 4. Visual check of the exported frames

Frames were cut from the **real export** with exact-frame selection (`select=eq(n\,F)`), not `-ss` sampling:

| Frame | Time | Shows | Verified |
|---|---|---|---|
| 30 | 1.00 s | Kirana shop set, `1 + 1 FREE` tag, cue 1 | Tamil shapes and ligatures correct (கண்ணன் மளிகை, ஒண்ணு வாங்குனா…), no tofu, subtitle cue 1 on screen at 0.4–2.3 s |
| 470 | 15.67 s | Ledger graphic `1 + 1 ஆஃபர்`, rows ₹80/₹100, total ₹20 | Tamil numeric labels inside the board, no overflow, cue 10 (14.9–16.7 s) on screen exactly when the ₹20 total lands |
| 1058 | 35.27 s | `+4` pack stack, `நிஜ லாபம்` tag, two-shot with both characters | Tamil tag inside its pill, faces clear, cue 19 (35.0–36.3 s) in sync |

Font proof: `fc-list` reports **0 installed fonts** in this sandbox, so every glyph in these frames comes from the
bundled `public/fonts/NotoSansTamil-{Regular,Bold}.ttf` loaded by `src/fonts.ts`. Tamil rendering and text widths
therefore match the Windows target, and no Nirmala UI fallback is possible here.

Not verified: nobody watched the 41 s in motion (no audio playback in a headless sandbox). The stills, the
subtitle timing, the sync correlation and the loudness figures are machine-checked; motion feel is not.

---

## 5. Bugs found and fixed

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | `tools/verify.py` | `tsc` was resolved as a path relative to the skill root but launched with `cwd="engine"`, so the check crashed with `FileNotFoundError: engine/node_modules/.bin/tsc` on any machine with `node_modules` installed (Windows included). Verify could never reach its own tsc step. | resolve the binary to an absolute path |
| 2 | `engine/tools/bed.py` | `sys.path` still pointed at the old `growkaz-stickman-studio/audio` folder; the kit ships the audio kit as `growkaz-audio`, so `bed.py` died with `ModuleNotFoundError: No module named 'music'` — every bed, and therefore every render, was blocked. | add the current `growkaz-audio` path first, keep the old name as fallback |
| 3 | `engine/remotion.config.ts` | Remotion could only use its own downloaded headless shell. On an offline/CI Linux box (or when the Chrome CDN is blocked) no render is possible. | opt-in `PAKKA_BROWSER` / `PAKKA_CHROME_MODE`, same pattern as the existing `PAKKA_GL` |
| 4 | `engine/remotion.config.ts` | JPEG frames are full-range, so H.264 came out **yuvj420p / color_range=pc** and `qa.py` FAILed the `H.264 yuv420p` check on an otherwise perfect render. `--pixel-format=yuv420p` alone did not help. | pin `Config.setPixelFormat("yuv420p")` + `Config.setColorSpace("bt709")` in the config → yuv420p, TV range, BT.709, High profile, with no measurable render cost |

Also added `engine/.gitignore` entries so render output can never be committed: `build/chunks`, `build/cc.js`
(esbuild bundle written by `cine.py check`), `build/*.npy`, `build/*-qa.json`, `public/*-bed*.wav`.

No story, style, character, audio or timing code was touched. `npx tsc --noEmit` is clean after the changes and
`cine.py check pipetest` reports 0 issues.

## 6. Notes for the owner

- `SKILL.md` says new videos use `subStyle="line"` but `src/pipetest/PipeTest.tsx` (the "standard settings"
  template) uses `subStyle="brand"`. Cue 1 of PipeTest is long enough to wrap to two lines in brand style.
  That is designed behaviour of the brand style, not a rendering fault, but the two statements disagree.
- `python tools/cine.py check` writes a 1 MB `build/cc.js` bundle on every run; now git-ignored.
- Everything in `/tmp` (Chromium, its NSS libs) is outside the repository and is not committed.
