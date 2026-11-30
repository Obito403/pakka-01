"""Word-level alignment of the TTS script to the detected speech runs (DP), then cue building."""
import re, json, numpy as np

t = open("build/upi-script-raw.txt", encoding="utf-8").read().strip()
words = t.replace("\n", " ").split()
# remember which words end a sentence / clause, to prefer clean cue breaks
ends_sent = set()
for m in re.finditer(r'\S+', t.replace("\n", " ")):
    if m.group(0)[-1] in ".?!":
        ends_sent.add(m.start())
idx_end = [i for i, w in enumerate(words) if w[-1] in ".?!"]
words[0] = words[0].lstrip()

nspace = lambda s: len(re.sub(r'\s', '', s))
wlen = np.array([nspace(w) for w in words], float)
runs = json.load(open("build/upi-speech-runs.json"))
D = np.array([r["end"] - r["start"] for r in runs], float)
NW, NR = len(words), len(runs)
RATE = wlen.sum() / D.sum()          # chars per second, global

# dp[r][i]: first r runs cover words [0, i)
INF = 1e18
dp = np.full((NR + 1, NW + 1), INF); bk = np.zeros((NR + 1, NW + 1), int)
dp[0][0] = 0
pre = np.concatenate([[0], np.cumsum(wlen)])
for r in range(1, NR + 1):
    for i in range(r, NW + 1):
        best, arg = INF, 0
        for k in range(r - 1, i):
            if dp[r - 1][k] >= INF: continue
            c = pre[i] - pre[k]
            # cost: char-count mismatch, plus a small penalty for cutting inside a sentence
            pen = 0.0 if (k in idx_end or k == 0 or words[k - 1][-1] in ".?!,") else 0.35
            v = dp[r - 1][k] + ((c - RATE * D[r - 1]) / RATE) ** 2 + pen * 0.02
            if v < best: best, arg = v, k
        dp[r][i] = best; bk[r][i] = arg
cuts = []; i = NW
for r in range(NR, 0, -1):
    k = bk[r][i]; cuts.append((k, i)); i = k
cuts.reverse()

print("words=%d runs=%d  rate=%.2f c/s" % (NW, NR, RATE))
print()
spans = []
for r, (a, b) in enumerate(cuts, 1):
    txt = " ".join(words[a:b]); c = pre[b] - pre[a]; d = D[r - 1]
    spans.append({"run": r, "start": runs[r - 1]["start"], "end": runs[r - 1]["end"],
                  "words": words[a:b], "text": txt, "chars": int(c), "cps": round(c / d, 1)})
    print("%2d %5.2f-%5.2f %4.2fs %3dch %4.1f c/s | %s" % (r, runs[r-1]["start"], runs[r-1]["end"], d, c, c/d, txt))
cps = np.array([s["cps"] for s in spans])
print("\nc/s per run: mean %.1f sd %.1f min %.1f max %.1f" % (cps.mean(), cps.std(), cps.min(), cps.max()))
json.dump(spans, open("build/upi-spans.json", "w"), ensure_ascii=False, indent=0)
