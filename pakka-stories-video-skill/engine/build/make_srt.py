"""Cue builder v2: semantic cues on the DP-verified word timeline, no overlaps, no broken words."""
import re, json, math

t = open("build/upi-script-raw.txt", encoding="utf-8").read().strip()
flat = t.replace("\n", " ")
words = flat.split()
nsp = lambda s: len(re.sub(r'\s', '', s))
wlen = [nsp(w) for w in words]
spans = json.load(open("build/upi-spans.json"))

wt, wt_end = [0.0] * len(words), [0.0] * len(words)
i = 0
for sp in spans:
    n = len(sp["words"]); tot = sum(wlen[i:i + n]) or 1; acc = 0.0
    for k in range(n):
        wt[i + k] = sp["start"] + (sp["end"] - sp["start"]) * (acc / tot)
        acc += wlen[i + k]
        wt_end[i + k] = sp["start"] + (sp["end"] - sp["start"]) * (acc / tot)
    i += n
assert i == len(words)

MAXC, MINC, PAD_IN, PAD_OUT = 66, 14, 0.06, 0.16

# sentence -> comma parts (as word-index ranges)
sents, cur = [], []
for k, w in enumerate(words):
    cur.append(k)
    if w[-1] in ".?!":
        sents.append(cur); cur = []
if cur: sents.append(cur)

def pack(idx, limit):
    total = sum(wlen[k] for k in idx)
    if total <= limit: return [idx]
    nchunks = math.ceil(total / limit)
    target = total / nchunks
    out, g, acc = [], [], 0
    for k in idx:
        c = wlen[k]
        if g and (acc + c > limit or (acc >= target and len(out) < nchunks - 1)):
            out.append(g); g, acc = [k], c
        else:
            g.append(k); acc += c
    if g: out.append(g)
    return out

groups = []
for s in sents:
    parts, curp = [], []
    for k in s:
        curp.append(k)
        if words[k][-1] == ",":
            parts.append(curp); curp = []
    if curp: parts.append(curp)
    total = sum(wlen[k] for k in s)
    if total <= MAXC:
        groups.append(s); continue
    merged = []
    for p in parts:
        if merged and sum(wlen[k] for k in merged[-1]) + sum(wlen[k] for k in p) <= MAXC:
            merged[-1] = merged[-1] + p
        else:
            merged.append(list(p))
    for g in merged:
        groups.extend(pack(g, MAXC) if sum(wlen[k] for k in g) > MAXC else [g])

# merge groups that are too short
fixed = []
for g in groups:
    c = sum(wlen[k] for k in g)
    if fixed and c < MINC:
        pc = sum(wlen[k] for k in fixed[-1])
        if pc + c <= MAXC + 10:
            fixed[-1] = fixed[-1] + g; continue
    if not fixed and c < MINC and len(groups) > 1:
        groups[1] = g + groups[1] if groups[1] is not g else groups[1]
    fixed.append(g)
groups = [g for g in fixed if g]

cues = []
for n, g in enumerate(groups):
    txt = " ".join(words[k] for k in g)
    cues.append({"a": g[0], "b": g[-1], "text": txt, "chars": sum(wlen[k] for k in g)})

for n, cu in enumerate(cues):
    s = max(0.0, wt[cu["a"]] - PAD_IN)
    e = min(99.171, wt_end[cu["b"]] + PAD_OUT)
    if n + 1 < len(cues):
        nxt = max(0.0, wt[cues[n + 1]["a"]] - PAD_IN)
        e = min(e, nxt - 0.01)
    if e - s < 0.45:
        e = min(99.171, s + 0.45)
        if n + 1 < len(cues): e = min(e, max(s + 0.2, wt[cues[n + 1]["a"]] - 0.01))
    cu["start"], cu["end"] = round(s, 3), round(e, 3)
    cu.pop("a"); cu.pop("b")

def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return "%02d:%02d:%02d,%03d" % (h, m, s, ms)

open("src/upi/narration.srt", "w", encoding="utf-8", newline="\n").write(
    "\n".join("%d\n%s --> %s\n%s\n" % (k, ts(c["start"]), ts(c["end"]), c["text"]) for k, c in enumerate(cues, 1)) + "\n")
json.dump([{"start": c["start"], "end": c["end"], "text": c["text"]} for c in cues],
          open("src/upi/subs.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)

rates = [c["chars"] / max(1e-6, c["end"] - c["start"]) for c in cues]
print("cues %d  span %.2f-%.2fs" % (len(cues), cues[0]["start"], cues[-1]["end"]))
for k, c in enumerate(cues, 1):
    print("%2d %6.2f-%6.2f %4.2fs %3dch %4.1f c/s | %s" % (k, c["start"], c["end"], c["end"] - c["start"], c["chars"], rates[k - 1], c["text"]))
print("\nmean c/s %.1f  min %.1f max %.1f" % (sum(rates) / len(rates), min(rates), max(rates)))
print("overlaps:", [k + 1 for k in range(len(cues) - 1) if cues[k]["end"] > cues[k + 1]["start"] + 1e-9])
print("gaps > 0.9s:", [(k + 1, round(cues[k + 1]["start"] - cues[k]["end"], 2)) for k in range(len(cues) - 1) if cues[k + 1]["start"] - cues[k]["end"] > 0.9])
print("short (<0.45s):", [k + 1 for k, c in enumerate(cues) if c["end"] - c["start"] < 0.45])
print("long  (>52ch):", [k + 1 for k, c in enumerate(cues) if c["chars"] > 52])
