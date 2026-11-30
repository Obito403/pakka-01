"""Align the TTS script to detected speech runs: sentence-level DP, then part-level split inside a sentence."""
import re, json, numpy as np

t = open("build/upi-script-raw.txt", encoding="utf-8").read().strip()
sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+', t) if s.strip()]
parts_of = []
for s in sents:
    parts_of.append([p.strip() for p in re.split(r'(?<=[,])\s*', s) if p.strip()])
nspace = lambda s: len(re.sub(r'\s', '', s))
runs = json.load(open("build/upi-speech-runs.json"))
D = np.array([r["end"] - r["start"] for r in runs], float)
NS, NR = len(sents), len(runs)
sc = np.array([nspace(s) for s in sents], float)
TOTc, TOTd = sc.sum(), D.sum()
exp = sc / TOTc * TOTd

# DP: assign runs a..b to sentence i
INF = 1e18
dp = np.full((NS + 1, NR + 1), INF); bk = np.zeros((NS + 1, NR + 1), int)
dp[0][0] = 0
pre = np.concatenate([[0], np.cumsum(D)])
for i in range(1, NS + 1):
    for b in range(i, NR + 1):
        for a in range(i - 1, b):
            if dp[i - 1][a] >= INF: continue
            v = dp[i - 1][a] + (pre[b] - pre[a] - exp[i - 1]) ** 2
            if v < dp[i][b]: dp[i][b] = v; bk[i][b] = a
bounds = []
b = NR
for i in range(NS, 0, -1):
    a = bk[i][b]; bounds.append((a, b)); b = a
bounds.reverse()

rows = []
err_all = []
for i, (a, b) in enumerate(bounds):
    rs = runs[a:b]
    dur = sum(r["end"] - r["start"] for r in rs)
    err = dur - exp[i]
    err_all.append(err)
    rows.append((i + 1, a + 1, b, dur, exp[i], err, sents[i], len(rs), rs))
err_all = np.array(err_all)
print("sentences=%d runs=%d  mean|err| %.2fs  max|err| %.2fs  r=%.3f"
      % (NS, NR, np.abs(err_all).mean(), np.abs(err_all).max(),
         np.corrcoef([r[4] for r in rows], [r[3] for r in rows])[0, 1]))
print()
for (i, a, b, dur, e, err, txt, nrun, rs) in rows:
    flag = "  <-- CHECK" if abs(err) > 0.6 else ""
    print("%2d runs %2d-%2d (%d) %5.2fs exp %5.2fs err %+5.2fs | %s%s" % (i, a, b, nrun, dur, e, err, txt[:70], flag))

# ---- cue split: parts inside a sentence share that sentence's real time by char weight,
# snapping to real run boundaries when the counts line up
cues = []
for (i, a, b, dur, e, err, txt, nrun, rs) in rows:
    ps = parts_of[i - 1]
    pw = np.array([nspace(p) for p in ps], float)
    span_s = rs[0]["start"]; span_e = rs[-1]["end"]
    if len(ps) == nrun:
        for p, r in zip(ps, rs):
            cues.append({"text": p, "start": r["start"], "end": r["end"], "sent": i})
        continue
    # proportional split of the sentence span by char weight
    tot = pw.sum(); acc = 0.0
    for k, p in enumerate(ps):
        s = span_s + (span_e - span_s) * (acc / tot)
        acc += pw[k]
        t2 = span_s + (span_e - span_s) * (acc / tot)
        cues.append({"text": p, "start": s, "end": t2, "sent": i})

# pad + clamp to the gaps so text is visible slightly before/after the voice
out = []
for k, c in enumerate(cues):
    s = max(0.0, c["start"] - 0.06)
    e = min(99.171, c["end"] + 0.06)
    if out and s < out[-1]["end"]: s = out[-1]["end"]
    out.append({"text": c["text"], "start": round(s, 3), "end": round(e, 3), "sent": c["sent"]})
json.dump(out, open("build/upi-cues.json", "w"), ensure_ascii=False, indent=0)
print()
print("cues:", len(out))
rates = []
for c in out:
    d = c["end"] - c["start"]; n = nspace(c["text"]); r = n / d if d else 0
    rates.append(r)
    print("%2d %6.2f-%6.2f %4.2fs %3dch %5.1f c/s | %s" % (c["sent"], c["start"], c["end"], d, n, r, c["text"]))
print("c/s: mean %.1f  min %.1f  max %.1f" % (np.mean(rates), np.min(rates), np.max(rates)))
