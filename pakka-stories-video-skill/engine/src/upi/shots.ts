import type { CineShot } from "../cine/CineVideo";
import type { CamKey, CineActor } from "../cine/timeline";
import type { AnySet } from "../cine/sets2";
import type { Set3 } from "../cine/sets3";
import type { Set4 } from "../cine/sets4";
import type { Set7 } from "../cine/sets7";
import type { Gfx3, Icon } from "../cine/gfx3";
import cams from "./cams.json";
import { autoPlaceLabels } from "../cine/autoplace";

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// UPI 24 HOURS (99.2 s, 41 cues): "What if UPI stops working for 24 hours in India?"
// Input: one TTS voice-over + the SRT aligned to it (tools/vo-intake.py: 100 % speech coverage, +0.06 s offset).
// Nothing on screen invents a figure: the only number stated is the narrated 24 hours (and the narrated ₹100,
// which is spoken as "even ₹100 cash"), so there are no invented crores, percentages or losses.
//
// BEAT MAP  time · narration anchor · viewer feeling · visual · camera · graphics · transition · sound
//   0.0-2.7    "காலைல எட்டு மணி" … he rushes to work                      hurry, relatable     colony street, morning     track   clock 8:00        cut   street
//   2.7-7.5    "டீ கடையில … QR scan"                                        everyday ritual      tea stall, phone up       push-in QR panel         cut   bell
//   7.5-12.8   "ஆனா payment போகல … அதே error"                               first sting          close on the phone        locked  red ✗ stamp      whip  error blip
//   12.8-19.3  "பக்கத்துல நின்னவரும் … பெட்ரோல் பங்க்"                       it is not just him   junction, auto stand      pan     chips            cut   murmur
//   19.3-26.0  "ஒரு நிமிஷம் யோசிச்சு … என்ன நடக்கும்?"                        curiosity           studio, the 24           push    bigNum 24        dissolve riser
//   26.0-33.9  "முதல் ரெண்டு மணி … ₹100 கூட இல்ல"                            alarm               clock 8→10, empty wallet  cut     clock, wallet    cut   tick
//   33.9-39.0  "பஸ் … ஆட்டோ … மளிகை … காய்கறி"                              recognition          junction montage          pan     chips ✗          cut   blips
//   39.0-50.1  "சின்ன வியாபாரிகள்தான் … கைமாற வழி இல்ல … transactions நின்னுடும்"  sympathy        kirana, buyer+seller      2-shot  verdict ✗        cut   drop
//   50.1-56.1  "எல்லாரும் ATM-க்கு … அடுத்த பிரச்சனை"                          false hope           bank wall, queue forms    pan     ATM sign         dissolve hope
//   56.1-66.2  "கோடிக்கணக்கான பேர் … மெஷின்கள்ல பணம் தீர்ந்துடும்"             panic                long queue, empty ATM     whip    OUT OF CASH      whip  alarm
//   66.2-70.5  "online shopping, food delivery, cab booking"                 collapse             warehouse, halted         pan     chips ✗          cut   flatline
//   70.5-78.8  "convenience … முதுகெலும்பா மாறிடுச்சு"                        reflection           studio, concept curve     push    curve            dissolve pad
//   78.8-83.2  "ஒரு நாள் அது நின்னாலே … fragile"                             unease               street frozen             slow    label            cut   hush
//   83.2-93.9  "emergency cash இருக்கான்னு செக் பண்ணிக்கோங்க … backup"        resolve              wallet with notes         push    checklist ✓      dissolve warm
//   93.9-99.2  "கடைசியா எப்போ cash … கீழ சொல்லுங்க"                           invitation           street, to camera         push    comment mark     fade  outro
//
// Cast: Ravi (the commuter), Murugan (tea shop), Kannan (kirana), Meena (customer), plus queue/delivery people.
// Only the tea stall uses the tea-family set; every other beat is its own topic's set, so nothing leaks.
type X = Partial<CineShot>;
type Cam = CamKey[];
const P = (t0: number, t1: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r0 = 0, r1 = 0): Cam =>
  [{ at: t0, x: x0, y: y0, z: z0, rot: r0 }, { at: t1, x: x1, y: y1, z: z1, rot: r1 }];
const F = (t0: number, t1: number, on: string, z0: number, z1: number, dy = 90, dx0 = 0, dx1 = 0): Cam =>
  [{ at: t0, on, z: z0, dy, dx: dx0 }, { at: t1, on, z: z1, dy, dx: dx1 }];
const S = (start: number, end: number, set: CineShot["set"], cam: Cam, x: X = {}): CineShot => ({ start, end, set, cam, ...x } as CineShot);
const a = (who: string, x: number, floor: number, scale: number, o: Partial<CineActor> = {}): CineActor => ({ who, x, floor, scale, ...o });
const tag = (at: number, until: number, x: number, y: number, text: string, color = "#D6AE62") =>
  ({ kind: "label" as const, at, until, x, y, text, color, s: 0.82, pill: true });
const chips = (at: number, x: number, y: number, items: [number, string, Icon, boolean?][], cols = 2, w = 210): Gfx3 =>
  ({ kind: "chips", at, x, y, cols, w, items: items.map(([t, text, icon, bad]) => ({ at: t, text, icon, bad })) });
const whip = { kind: "whip" as const, dur: 0.45 }, dis = (d = 0.6) => ({ kind: "dissolve" as const, dur: d }), fade = { kind: "fade" as const, dur: 0.8 };

// sets
const street = (time?: "day" | "dusk" | "night"): Set3 => ({ name: "colonyStreet", time });
const tea = { name: "teaStreet" } as AnySet, jn = (time?: "day" | "dusk") => ({ name: "junction", time } as AnySet);
const studio: Set4 = { name: "studio" }, table: Set4 = { name: "tableTop" };
const shop = (time?: "day" | "dusk"): Set3 => ({ name: "kirana", time });
const bank = (o: Partial<Set7> = {}): Set7 => ({ name: "atmBank", ...o });
const depot = (time?: "day" | "dusk") => ({ name: "warehouse", time } as CineShot["set"]);

// cast shortcuts
const ravi = (x: number, o: Partial<CineActor> = {}) => a("ravi", x, 434, 1.24, o);
const murugan = (x: number, o: Partial<CineActor> = {}) => a("murugan", x, 428, 1.18, o);
const kannan = (x: number, o: Partial<CineActor> = {}) => a("kannan", x, 430, 1.2, o);
const meena = (x: number, o: Partial<CineActor> = {}) => a("meena", x, 436, 1.26, o);
const c1 = (x: number, o: Partial<CineActor> = {}) => a("c1", x, 440, 1.22, o);
const c2 = (x: number, o: Partial<CineActor> = {}) => a("c2", x, 442, 1.2, o);
const auto = (x: number, o: Partial<CineActor> = {}) => a("auto", x, 438, 1.22, o);
const kav = (x: number, o: Partial<CineActor> = {}) => a("kav", x, 436, 1.22, o);
const helper = (x: number, o: Partial<CineActor> = {}) => a("helper", x, 434, 1.2, o);

export const UPI_RAW: CineShot[] = [
  // ── 1. HOOK: 8 a.m., he is already running late ─────────────────────────────────────────────────────────────
  S(0, 2.66, street("day"), P(0, 2.66, 250, 250, 1.15, 330, 246, 1.3), {
    actors: [
      ravi(-150, { moves: [{ at: 0, dur: 2.6, x: 300, run: true }], mood: "think" }),
    ],
    gfx: [{ kind: "wallClock", at: 0.3, x: 620, y: 120, from: 7.6, to: 8, dur: 1.8, glow: true } as never],
    fx: [tag(0.5, 2.6, 620, 330, "காலை 8:00", "#FFD166")],
  }),
  // ── 2. the ritual: tea stall, phone up, QR ──────────────────────────────────────────────────────────────────
  S(2.66, 5.12, tea, P(2.66, 5.12, 350, 240, 1.12, 420, 236, 1.24), {
    actors: [
      murugan(330, { act: "wipe" as never, mood: "happy" }),
      ravi(560, { facing: -1, mood: "happy", lookAt: [[2.9, "cam"], [4.7, "murugan"]] }),
    ],
    out: whip,
  }),
  // the scan: close on the phone hand, then the failure (a QR panel is too tall to sit above the subtitle band)
  S(5.12, 7.52, tea, P(5.12, 7.52, 500, 234, 1.44, 516, 231, 1.56), {
    actors: [ravi(520, { facing: -1, phone: "look", mood: "happy", lookAt: [[5.4, "cam"], [6.8, "cam"]] })],
    out: whip,
  }),
  // ── 3. the first sting: it does not go through ──────────────────────────────────────────────────────────────
  S(7.52, 10.62, tea, F(7.52, 10.62, "ravi", 1.6, 1.95, 74, 20, 30), {
    actors: [ravi(520, { facing: -1, phone: "look", mood: "confused", acts: [[8.0, "shrug" as never], [9.2, "chin" as never]] })],
    fx: [tag(8.3, 10.5, 632, 318, "பணம் போகல", "#FF8A8A")],
    out: whip,
  }),
  // ── 4. retry, same error ────────────────────────────────────────────────────────────────────────────────────
  S(10.62, 12.85, tea, P(10.62, 12.85, 500, 230, 1.3, 470, 232, 1.45), {
    actors: [ravi(500, { facing: -1, phone: "look", mood: "sad", acts: [[10.9, "facepalm" as never], [12.1, "shrug" as never]] })],
    fx: [tag(11.1, 12.8, 620, 318, "அதே error", "#FF8A8A")],
  }),
  // ── 5. not just him: the next man, then the petrol bunk queue ───────────────────────────────────────────────
  S(12.85, 16.9, jn("day"), P(12.85, 16.9, 300, 246, 1.12, 470, 238, 1.34), {
    actors: [
      ravi(300, { phone: "look", mood: "sad", lookAt: [[13.2, "c1"]] }),
      c1(400, { facing: -1, phone: "look", mood: "sad", acts: [[14.0, "shrug" as never]], lookAt: [[14.2, "ravi"]] }),
      a("c2", 590, 428, 1.0, { phone: "look", mood: "sad", facing: -1 }),
    ],
    fx: [tag(13.0, 16.9, 150, 132, "அவருக்கும் இல்ல", "#FFB4B4")],
    out: whip,
  }),
  S(16.9, 19.28, jn("day"), P(16.9, 19.28, 400, 240, 1.12, 380, 244, 1.2), {
    props: [{ kind: "auto", x: 210, floor: 448, s: 2.1 } as never],
    actors: [a("auto", 336, 446, 1.24, { phone: "look", mood: "sad", facing: -1 }), c2(520, { phone: "look", mood: "sad" })],
    fx: [tag(17.1, 19.25, 620, 130, "பெட்ரோல் பங்க்", "#FFD166"), tag(17.8, 19.25, 620, 186, "அங்கேயும் இல்ல", "#FFB4B4")],
  }),
  // ── 6. a breath: think about it ─────────────────────────────────────────────────────────────────────────────
  S(19.28, 21.06, street("day"), F(19.28, 21.06, "ravi", 1.7, 2.1, 78, 30, 40), {
    actors: [ravi(360, { act: "chin" as never, mood: "think", lookAt: [[19.4, "cam"]] })],
    fx: [{ kind: "question", at: 19.6, x: 640, y: 120, s: 0.8 } as never],
    out: dis(0.7),
  }),
  // ── 7. THE QUESTION: what if UPI stopped for 24 hours? ─────────────────────────────────────────────────────
  S(21.06, 26.02, studio, P(21.06, 26.02, 400, 218, 1.0, 400, 226, 1.1), {
    gfx: [
      { kind: "bigNum", at: 21.2, x: 400, y: 180, to: 24, label: "UPI வேலை செய்யாத மணி நேரம்", dur: 1.9, s: 1.5, suffix: "h" } as never,
    ],
    fx: [tag(24.7, 26.0, 400, 122, "உண்மையிலேயே என்ன நடக்கும்?", "#D6AE62")],
    out: dis(0.6),
  }),
  // ── 8. first two hours: the clock, then the empty pocket ───────────────────────────────────────────────────
  S(26.02, 30.1, street("day"), P(26.02, 30.1, 330, 244, 1.12, 380, 240, 1.2), {
    actors: [a("c1", 260, 436, 1.2, { act: "stop" as never, mood: "sad" }), a("c2", 428, 440, 1.18, { act: "stop" as never, mood: "sad", facing: -1 })],
    gfx: [{ kind: "wallClock", at: 26.1, x: 660, y: 116, from: 8, to: 10, dur: 3.4 } as never],
    fx: [tag(28.4, 30.05, 160, 126, "ரெண்டு மணி நேரம்", "#FFD166")],
    out: whip,
  }),
  S(30.1, 33.88, table, P(30.1, 33.88, 400, 240, 1.18, 400, 236, 1.28), {
    props: [{ kind: "wallet", x: 400, floor: 334, s: 2.05, notes: 0, rot: -4 } as never],
    fx: [tag(30.4, 33.85, 200, 116, "₹100 கூட இல்ல", "#FFB4B4")],
    out: whip,
  }),
  // ── 9. everything that runs on one scan ────────────────────────────────────────────────────────────────────
  S(33.88, 39.06, jn("dusk"), P(33.88, 39.06, 300, 246, 1.15, 430, 240, 1.22), {
    actors: [
      a("c1", 520, 438, 1.16, { phone: "look", mood: "sad" }),
      a("auto", 616, 442, 1.2, { facing: -1, mood: "sad", acts: [[36.6, "shrug" as never]] }),
    ],
    gfx: [chips(34.0, 58, 108, [[34.1, "பஸ்", "truck", true], [34.6, "ஆட்டோ", "bike", true], [35.4, "மளிகை", "food", true], [36.3, "காய்கறி", "grain", true]], 2, 180)],
    out: whip,
  }),
  // ── 10. the small shopkeeper: buyer ready, seller ready, no way to pay ─────────────────────────────────────
  S(39.06, 43.02, shop("day"), P(39.06, 43.02, 380, 232, 1.1, 400, 236, 1.2), {
    actors: [
      kannan(320, { act: "point" as never, mood: "happy", moods: [[41.4, "think"]] }),
      meena(560, { facing: -1, mood: "happy", moods: [[41.3, "think"]], phone: "look" }),
    ],
    fx: [tag(39.2, 43.0, 600, 128, "விக்க தயார்", "#9BE89B")],
  }),
  S(43.02, 45.16, table, P(43.02, 45.16, 400, 252, 1.1, 400, 248, 1.24), {
    props: [{ kind: "wallet", x: 400, floor: 340, s: 2.2, notes: 0, rot: 5 } as never],
    gfx: [{ kind: "verdict", at: 43.2, x: 60, y: 96, w: 280, left: "வாங்க தயார்", right: "விக்க தயார்", leftMark: "check", rightMark: "check", markAt: 44.4 } as never],
    out: whip,
  }),
  // ── 11. hands that cannot meet ─────────────────────────────────────────────────────────────────────────────
  S(45.16, 50.12, shop("day"), P(45.16, 50.12, 452, 240, 1.38, 400, 234, 1.52), {
    actors: [
      kannan(350, { act: "give" as never, acts: [[46.6, "give" as never], [48.0, "shrug" as never]], mood: "sad" }),
      meena(520, { facing: -1, act: "take" as never, acts: [[46.7, "take" as never], [48.1, "shrug" as never]], mood: "sad" }),
    ],
    fx: [tag(45.4, 50.1, 190, 132, "பணம் கைமாறல", "#FFB4B4")],
  }),
  // ── 12. the ATM idea — and the next problem ────────────────────────────────────────────────────────────────
  S(50.12, 53.86, bank({ time: "day" }), P(50.12, 53.86, 330, 250, 1.18, 330, 246, 1.3), {
    actors: [ravi(300, { phone: "look", mood: "happy", moves: [{ at: 50.3, dur: 2.6, x: 452 }] })],
    props: [{ kind: "stanchion", x: 400, floor: 438, s: 1.1 }, { kind: "stanchion", x: 486, floor: 436, s: 1.1, flip: true } as never],
    fx: [tag(51.0, 53.8, 190, 130, "ATM-க்கு போகலாம்", "#9BE89B")],
    out: dis(0.6),
  }),
  S(53.86, 56.16, bank({ time: "day" }), P(53.86, 56.16, 636, 244, 1.36, 652, 242, 1.48), {
    actors: [ravi(690, { moods: [[54.2, "confused"]], acts: [[54.6, "chin" as never]], lookAt: [[54.4, "cam"]] })],
    out: whip,
  }),
  // ── 13. the queue, then the machine runs dry ───────────────────────────────────────────────────────────────
  S(56.16, 59.22, bank({ time: "day" }), P(56.16, 59.22, 380, 240, 1.0, 352, 236, 1.0), {
    actors: [
      a("c2", 120, 424, 0.94, { moves: [{ at: 56.2, dur: 2.8, x: 158 }], plane: 0.88, mood: "think" }),
      a("c1", 236, 432, 1.02, { moves: [{ at: 56.3, dur: 2.6, x: 278 }], mood: "think" }),
      a("kav", 352, 438, 1.08, { moves: [{ at: 56.4, dur: 2.9, x: 394 }], facing: -1, mood: "think" }),
      a("auto", 470, 444, 1.14, { moves: [{ at: 56.2, dur: 2.7, x: 512 }], facing: -1, mood: "think" }),
    ],
    fx: [tag(56.4, 59.2, 400, 132, "ஒரே நேரத்துல எல்லாரும்", "#FFD166")],
    out: whip,
  }),
  S(59.22, 62.02, bank({ time: "day", empty: true }), F(59.22, 62.02, "c1", 1.4, 1.66, 84, -10, -20), {
    actors: [c1(548, { phone: "look", mood: "shock", acts: [[59.6, "facepalm" as never]] })],
  }),
  // ── 14. no ATM has a day's cash for everyone ───────────────────────────────────────────────────────────────
  S(62.02, 66.2, bank({ time: "dusk", empty: true }), P(62.02, 66.2, 340, 250, 1.18, 350, 244, 1.3), {
    actors: [ravi(250, { moods: [[62.4, "shock"]], acts: [[62.6, "facepalm" as never]], lookAt: [[62.5, "cam"]] }), c2(410, { facing: -1, act: "shrug" as never, mood: "shock" })],
    fx: [tag(62.3, 66.15, 190, 128, "எல்லாருக்கும் போதாது", "#FFB4B4")],
    out: whip,
  }),
  // ── 15. online shopping, food delivery, cab booking: all stop ──────────────────────────────────────────────
  S(66.2, 70.52, depot("day"), P(66.2, 70.52, 360, 244, 1.1, 420, 240, 1.2), {
    actors: [helper(430, { act: "stop" as never, mood: "sad" }), a("c2", 580, 438, 1.16, { phone: "look", mood: "sad", facing: -1 })],
    gfx: [chips(66.35, 62, 108, [[66.4, "online shopping", "phone", true], [67.3, "food delivery", "food", true], [68.3, "cab booking", "bike", true]], 1, 250)],
  }),
  // ── 16. think deeper ───────────────────────────────────────────────────────────────────────────────────────
  S(70.52, 72.2, street("day"), F(70.52, 72.2, "ravi", 1.75, 2.1, 80, 20, 30), {
    actors: [ravi(340, { act: "chin" as never, mood: "think", lookAt: [[70.6, "cam"]] })],
    fx: [{ kind: "question", at: 70.8, x: 640, y: 118, s: 0.76 } as never],
    out: dis(0.6),
  }),
  // ── 17. free convenience became the backbone ───────────────────────────────────────────────────────────────
  S(72.2, 78.78, studio, P(72.2, 78.78, 400, 220, 1.0, 400, 226, 1.08), {
    gfx: [{ kind: "curve", at: 72.3, x: 200, y: 104, w: 400, h: 150, pts: [0.1, 0.22, 0.45, 0.72, 0.9, 0.97], xl: "வருஷங்கள்", yl: "ஒரு scan-ல நடக்கிற வாழ்க்கை", dur: 4.0 } as never],
    fx: [tag(75.8, 78.7, 400, 330, "convenience தான் முதுகெலும்பு", "#D6AE62")],
    out: dis(0.7),
  }),
  // ── 18. one day without it shows how fragile it is ─────────────────────────────────────────────────────────
  S(78.78, 83.2, street("dusk"), P(78.78, 83.2, 380, 246, 1.14, 340, 242, 1.06), {
    actors: [
      a("c1", 200, 436, 1.2, { act: "stop" as never, mood: "sad" }),
      a("c2", 340, 440, 1.18, { act: "stop" as never, mood: "sad" }),
      a("auto", 500, 442, 1.18, { act: "stop" as never, mood: "sad", facing: -1 }),
      a("kav", 620, 438, 1.16, { act: "stop" as never, mood: "sad", facing: -1 }),
    ],
    fx: [tag(80.6, 83.15, 400, 126, "எவ்வளவு fragile", "#FFB4B4")],
    out: dis(0.6),
  }),
  // ── 19. the takeaway: keep a little emergency cash ─────────────────────────────────────────────────────────
  S(83.2, 88.62, table, P(83.2, 88.62, 400, 258, 1.34, 400, 250, 1.5), {
    props: [{ kind: "wallet", x: 400, floor: 398, s: 1.6, notes: 3, rot: -2 } as never],
    gfx: [{ kind: "checklist", at: 83.4, x: 520, y: 112, w: 250, title: "கிளம்பும் முன்", rows: [{ at: 84.4, text: "wallet-ல cash", mark: "check" }, { at: 86.6, text: "ஒரு சின்ன backup", mark: "check" }] } as never],
    out: dis(0.6),
  }),
  // ── 20. technology is fast, but a small backup always matters ─────────────────────────────────────────────
  S(90.1, 93.92, studio, P(90.1, 93.92, 400, 220, 1.26, 400, 224, 1.38), {
    gfx: [chips(90.2, 300, 132, [[90.4, "வேகமான technology", "phone", false], [92.0, "சின்ன backup", "balance", false]], 1, 300)],
  }),
  // ── 21. the comment question ──────────────────────────────────────────────────────────────────────────────
  S(93.92, 97.52, street("dusk"), P(93.92, 97.52, 400, 244, 1.14, 400, 238, 1.24), {
    actors: [ravi(400, { phone: "look", mood: "think", moods: [[96.4, "happy"]], lookAt: [[94.0, "cam"]] })],
    fx: [tag(94.1, 97.5, 190, 128, "கடைசியா எப்போ?", "#D6AE62")],
    out: dis(0.5),
  }),
  S(97.52, 99.17, street("dusk"), F(97.52, 99.17, "ravi", 1.6, 1.85, 84, 10, 20), {
    actors: [ravi(400, { mood: "happy", act: "point" as never, lookAt: [[97.6, "cam"]] })],
    fx: [tag(97.6, 99.1, 400, 132, "கீழ சொல்லுங்க", "#D6AE62")],
    out: fade,
  }),
];

// chairs/locked camera/alive listeners (same rules as the health and sam2 videos), then label auto-placement
const fixShot = (s: CineShot): CineShot => {
  const text = (s.gfx?.length ?? 0) > 0 || (s.fx ?? []).some((e) => e.kind === "label");
  const alive = (x: CineActor): CineActor =>
    !x.act && !x.acts && !x.moves && !x.speak && !x.seated && s.end - s.start > 3.5
      ? { ...x, acts: [[s.start + (s.end - s.start) * 0.45, "nod" as never], [s.start + (s.end - s.start) * 0.45 + 1.3, undefined]] }
      : x;
  return { ...s, actors: s.actors?.map((x) => alive({ ...x, seatLean: 0.15 })), handheld: text ? 0 : s.handheld };
};

export const UPI_SHOTS: CineShot[] = UPI_RAW.map((s, i) =>
  autoPlaceLabels(fixShot({ ...s, cam: (cams as Record<string, CamKey[]>)[i] ?? s.cam }), 1.45, 82));
