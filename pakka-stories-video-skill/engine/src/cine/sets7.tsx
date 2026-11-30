import React from "react";
import { Ctx, L, Layer, W } from "./sets";
import { range, rnd } from "./sets4";
import type { Set6 } from "./sets6";

// Seventh family: a bank wall with two ATM machines (the UPI 24-hour episode).
// Opt-in and additive: no existing composition references it, so earlier videos render exactly as before.
// The machines sit on the right half, so a queue of people can stand in front of them without hiding them.
export type Name7 = "atmBank";
export type Set7 = Omit<Set6, "name"> & { name: Set6["name"] | Name7; empty?: boolean; shut?: boolean };
export const NAMES7: string[] = ["atmBank"];
const FONT = "'Noto Sans Tamil', 'Noto Sans', sans-serif";
const R = L + W;
const TOP = -300;                      // the facade runs past the top of frame, so no bare sky band appears
const GROUND = 430, STEP = 418;

const SHADOW = (x: number, y: number, rx: number, o = 0.26) =>
  <ellipse className="soft" cx={x} cy={y} rx={rx} ry={rx * 0.13} fill="#000" opacity={o} />;

// One ATM: body, glowing screen, keypad, cash slot. `state` is what its screen says.
const atm = (x: number, y: number, s: number, state: "ok" | "empty" | "off", f: number, seed: number) => {
  const scr = state === "off" ? "#2A3038" : state === "empty" ? "#5B2424" : "#123A4F";
  const glow = state === "off" ? 0 : state === "empty" ? 0.3 : 0.5;
  const blink = state === "empty" ? 0.45 + 0.55 * Math.sin(f * 0.15 + seed) : 1;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {SHADOW(0, 2, 48)}
    <rect x={-46} y={-150} width={92} height={150} rx={8} fill="#46586B" />
    <rect x={-42} y={-146} width={84} height={142} rx={6} fill="#5C7085" />
    <rect x={-42} y={-146} width={24} height={142} fill="#6E839A" opacity={0.5} />
    {/* ATM band on the machine itself */}
    <rect x={-46} y={-172} width={92} height={24} rx={4} fill="#1E5AA8" />
    <text x={0} y={-155} textAnchor="middle" fontSize={14} fontWeight={800} fill="#F5F0E6" fontFamily="sans-serif" letterSpacing={1.6}>ATM</text>
    {/* screen */}
    <rect x={-33} y={-132} width={66} height={48} rx={3} fill="#20272F" />
    <rect x={-30} y={-129} width={60} height={42} rx={2} fill={scr} />
    {state !== "off" && <>
      <rect className="soft" x={-30} y={-129} width={60} height={42} rx={2} fill="#7FE3FF" opacity={0.13 * glow} />
      <text x={0} y={-108} textAnchor="middle" fontSize={8.4} fontWeight={800} fill={state === "empty" ? "#FFB4B4" : "#CFEFFF"} fontFamily={FONT} opacity={state === "empty" ? blink : 1}>
        {state === "empty" ? "பணம் இல்லை" : "வரவேற்கிறோம்"}
      </text>
      <text x={0} y={-95} textAnchor="middle" fontSize={7} fontWeight={700} fill="#9FD8EE" fontFamily={FONT}>
        {state === "empty" ? "CASH இல்லை" : "₹  •  •  •  •"}
      </text>
    </>}
    {/* keypad, card slot, cash slot */}
    <rect x={-24} y={-76} width={48} height={28} rx={2} fill="#2C3742" />
    {range(8).map((i) => <rect key={i} x={-21 + (i % 4) * 12} y={-73 + Math.floor(i / 4) * 12} width={9} height={9} rx={1.5} fill="#8FA3B5" />)}
    <rect x={-36} y={-40} width={28} height={8} rx={2} fill="#1B232B" />
    <rect x={10} y={-40} width={26} height={10} rx={2} fill="#1B232B" />
    <rect x={12} y={-38} width={22} height={5} rx={1} fill="#D6AE62" opacity={state === "empty" ? 0.2 : 0.85} />
    <text x={-22} y={-26} textAnchor="middle" fontSize={6} fontWeight={700} fill="#C8D4DC" fontFamily="sans-serif">CARD</text>
    <text x={23} y={-26} textAnchor="middle" fontSize={6} fontWeight={700} fill="#C8D4DC" fontFamily="sans-serif">CASH</text>
    <circle cx={38} cy={-86} r={2.8} fill={state === "off" ? "#4C5A66" : state === "empty" ? "#E05A5A" : "#5FD68A"} opacity={blink} />
    {/* little vent + brand strip */}
    <rect x={-22} y={-8} width={44} height={4} rx={2} fill="#3E4C5A" />
  </g>;
};

const Bank = {
  wall: (c: Ctx, empty: boolean, shut: boolean) => {
    const night = c.time === "night", dusk = c.time === "dusk";
    const wall = night ? "#5C6B7A" : dusk ? "#9AA8B3" : "#C6D3DC";
    const wallD = night ? "#46545F" : dusk ? "#82909B" : "#ABBBC7";
    const behind = night ? "#2F3B45" : dusk ? "#6E7B85" : "#8FA2B0";
    return <g>
      {/* building mass behind the wall, so the top of frame is never empty */}
      <rect x={L - 40} y={TOP} width={W + 80} height={GROUND - TOP} fill={behind} />
      {/* the bank wall itself */}
      <rect x={L} y={-40} width={W} height={476} fill={wall} />
      <rect x={L} y={-40} width={W} height={22} fill={wallD} />
      {/* cornice + parapet */}
      <rect x={L - 20} y={-70} width={W + 40} height={32} fill={wallD} />
      <rect x={L - 20} y={-70} width={W + 40} height={7} fill="#000" opacity={0.16} />
      {/* tile joints + grime, so the big fill is never flat */}
      {range(19).map((i) => <path key={"j" + i} d={`M${L + i * 80} -18 V436`} stroke="#000" strokeOpacity={0.05} strokeWidth={1.2} />)}
      {range(7).map((i) => <path key={"h" + i} d={`M${L} ${30 + i * 58} H${R}`} stroke="#000" strokeOpacity={0.045} strokeWidth={1.2} />)}
      {range(7).map((i) => { const px = L + 60 + rnd(i * 5) * W, py = 40 + rnd(i * 9) * 320; return <g key={"s" + i} className="soft"><ellipse cx={px} cy={py} rx={16 + rnd(i) * 22} ry={10 + rnd(i + 3) * 16} fill="#3B4A57" opacity={0.06} /></g>; })}
      {/* bank name board, high on the wall and above every head */}
      <rect x={104} y={78} width={216} height={38} rx={4} fill={night ? "#39454F" : dusk ? "#6B5340" : "#7A5F45"} />
      <rect x={108} y={81} width={208} height={32} rx={3} fill="#0F3D63" />
      <text x={212} y={103} textAnchor="middle" fontSize={15} fontWeight={800} fill="#F5F0E6" fontFamily={FONT}>சேமிப்பு வங்கி</text>
      {/* glass door, left */}
      <rect x={120} y={122} width={116} height={296} rx={3} fill={night ? "#2E3D4A" : "#9CC3D6"} opacity={0.92} />
      <rect x={120} y={122} width={116} height={296} rx={3} fill="none" stroke="#5C6B7A" strokeWidth={5} />
      {range(4).map((i) => <path key={"g" + i} d={`M${120 + (i + 1) * 23.2} 122 V418`} stroke="#5C6B7A" strokeWidth={3} opacity={0.8} />)}
      <rect x={150} y={250} width={9} height={48} rx={3} fill="#8FA3B5" />
      {/* recessed alcove with the two machines, right */}
      <rect x={508} y={96} width={276} height={322} rx={6} fill={wallD} />
      <rect x={512} y={100} width={268} height={314} rx={5} fill={night ? "#4E5C69" : dusk ? "#8C9AA6" : "#B7C5D0"} />
      <rect x={512} y={100} width={268} height={10} fill="#000" opacity={0.12} />
      {!shut && <>
        {atm(590, STEP + 2, 1.1, empty ? "empty" : "ok", c.f, 0)}
        {atm(700, STEP + 2, 1.1, empty ? "empty" : "ok", c.f, 2)}
      </>}
      {shut && <g>
        <rect x={512} y={100} width={268} height={314} rx={5} fill="#8A9099" />
        {range(19).map((i) => <rect key={"sh" + i} x={512} y={104 + i * 16.5} width={268} height={11} fill="#9AA2AB" />)}
        <rect x={512} y={100} width={268} height={314} rx={5} fill="#000" opacity={0.12} />
        <text x={646} y={268} textAnchor="middle" fontSize={15} fontWeight={800} fill="#3B4A57" fontFamily={FONT}>மூடப்பட்டுள்ளது</text>
      </g>}
      {/* tube light over the machines: the light source of the scene */}
      <rect x={528} y={106} width={236} height={8} rx={4} fill={night ? "#FFF3C4" : "#F7F9FA"} />
      <ellipse className="soft" cx={646} cy={150} rx={150} ry={52} fill="#FFF6D8" opacity={night ? 0.16 : 0.1} />
      {/* poster and notice, between the door and the machines */}
      <rect x={300} y={162} width={92} height={108} rx={3} fill="#F4F1E8" />
      <rect x={304} y={166} width={84} height={30} fill="#D6AE62" />
      <text x={346} y={187} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2B1D14" fontFamily="sans-serif">UPI</text>
      {range(4).map((i) => <rect key={"p" + i} x={308} y={206 + i * 15} width={74 - (i % 2) * 24} height={5} rx={2} fill="#8A9AA6" />)}
      {/* CCTV, wires, weeds, kerb dress */}
      <path d={`M${L + 60} -40 V-16`} stroke="#3B4A57" strokeWidth={3} />
      <rect x={L + 50} y={-18} width={20} height={12} rx={3} fill="#3B4A57" />
      <circle cx={L + 66} cy={-12} r={3.4} fill="#2B333B" />
      {range(7).map((i) => <path key={"w" + i} className="soft" d={`M${300 + i * 44} ${STEP - 6} q4 -12 9 -1 q5 -12 8 1`} stroke="#6E8B4E" strokeWidth={2} fill="none" opacity={0.5} />)}
      {night && <rect className="soft" x={L - 40} y={TOP} width={W + 80} height={GROUND - TOP} fill="#0B1A2A" opacity={0.26} />}
      {dusk && <rect className="soft" x={L - 40} y={TOP} width={W + 80} height={GROUND - TOP} fill="#4A2E1E" opacity={0.12} />}
    </g>;
  },
  ground: (c: Ctx) => {
    const night = c.time === "night", dusk = c.time === "dusk";
    return <g>
      <rect x={L - 40} y={GROUND} width={W + 80} height={60} fill={night ? "#6A6C70" : dusk ? "#A3988C" : "#CFC3B2"} />
      {range(9).map((i) => <path key={"pav" + i} d={`M${L + i * 96} ${GROUND} V${GROUND + 60}`} stroke="#000" strokeOpacity={0.07} strokeWidth={2} />)}
      {/* step up to the machines, and the kerb */}
      <rect x={506} y={STEP} width={280} height={GROUND - STEP + 4} fill={night ? "#5A6065" : dusk ? "#9A9188" : "#BFB4A4"} />
      <rect x={506} y={STEP} width={280} height={5} fill={night ? "#6E7478" : "#D2C8B8"} />
      <rect x={L} y={GROUND + 4} width={W} height={8} fill={night ? "#4C5257" : "#B6AB9C"} />
      <rect x={L} y={GROUND + 12} width={W} height={48} fill={night ? "#5E6065" : dusk ? "#96897F" : "#C2B6A5"} />
      {c.rain && <rect x={L} y={GROUND} width={W} height={60} fill="#7FA8C9" opacity={0.12} />}
      {/* a parked bicycle, well left of the queue */}
      <g transform="translate(96 452) scale(0.9)">
        <circle cx={0} cy={0} r={16} fill="none" stroke="#2B333B" strokeWidth={3} />
        <circle cx={54} cy={0} r={16} fill="none" stroke="#2B333B" strokeWidth={3} />
        <path d="M0 0 L20 -26 H44 L54 0 M20 -26 L30 -6 H44" stroke="#2B333B" strokeWidth={3} fill="none" />
        <path d="M14 -30 H26" stroke="#2B333B" strokeWidth={3} />
      </g>
      {SHADOW(400, GROUND + 20, 120, 0.1)}
    </g>;
  },
};

export const buildSet7 = (ref: Set7, f: number, t: number): Layer[] | null => {
  if (!NAMES7.includes(ref.name)) return null;
  const c: Ctx = { f, t, time: (ref.time ?? "day") as Ctx["time"], rain: !!ref.rain, sign: ref.sign };
  const k = (l: Layer[]) => l.map((x) => ({ ...x, ink: true }));
  return k([
    { d: 0.55, node: Bank.wall(c, !!ref.empty, !!ref.shut) },
    { d: 1, node: Bank.ground(c) },
    { d: 1, front: STEP - 2, node: null }, // the step hides anyone standing behind it
  ]);
};
export const signBoxes7 = (s: Set7) => (s.name === "atmBank" ? [{ x0: 104, y0: 78, x1: 320, y1: 116 }] : []);

// ---------- opt-in props ----------
// wallet: an open bifold on a table. One side is card slots, the other a note sleeve that is empty
// at notes = 0 (the "not even ₹100 in cash" beat) and holds folded notes otherwise.
const wallet = (x: number, y: number, s = 1, notes = 3, rot = 0) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <ellipse className="soft" cx={4} cy={6} rx={82} ry={14} fill="#000" opacity={0.22} />
  {/* back panel of the leather */}
  <path d="M-76 -4 Q-78 -64 -56 -66 H56 Q78 -64 76 -4 Z" fill="#4B2D16" />
  <path d="M-76 -4 Q0 10 76 -4" stroke="#33200F" strokeWidth={2.4} fill="none" opacity={0.7} />
  {/* left half: three card slots, empty */}
  <path d="M-72 -8 Q-74 -60 -54 -62 H-8 Q2 -44 0 -8 Z" fill="#7E5330" />
  {range(3).map((i) => <g key={i}>
    <path d={`M${-68} ${-50 + i * 15} H${-10 + i * 2}`} stroke="#5C3A20" strokeWidth={3.4} strokeLinecap="round" opacity={0.9} />
    <path d={`M${-68} ${-47 + i * 15} H${-10 + i * 2}`} stroke="#C8A87E" strokeWidth={1} strokeDasharray="3 4" opacity={0.6} />
  </g>)}
  <rect x={-64} y={-58} width={18} height={12} rx={2} fill="#E8DCC4" opacity={0.85} />{/* one card left in the top slot */}
  {/* right half: the note sleeve */}
  <path d="M4 -8 Q2 -60 22 -62 H54 Q74 -58 72 -8 Z" fill="#8A5C36" />
  <rect x={10} y={-54} width={56} height={38} rx={3} fill="#2F1C0D" />
  <path d="M10 -54 H66" stroke="#B08A5E" strokeWidth={2} opacity={0.8} />
  {notes === 0
    ? <g opacity={0.55}>
        <path d="M14 -50 H62 M14 -44 H62" stroke="#8A6A44" strokeWidth={2} strokeLinecap="round" />
        <path d="M14 -22 H62" stroke="#8A6A44" strokeWidth={2} strokeDasharray="5 6" strokeLinecap="round" />
      </g>
    : range(notes).map((i) => <g key={i} transform={`translate(${12 + i * 3} ${-52 + i * 3}) rotate(${(i - 1) * 3} ${28} ${19})`}>
        <rect width={52} height={34} rx={2} fill="#D8C48A" />
        <rect width={52} height={34} rx={2} fill="none" stroke="#A8915A" strokeWidth={1.3} />
        <circle cx={26} cy={17} r={9} fill="#C3AC70" />
        <text x={26} y={22} textAnchor="middle" fontSize={11} fontWeight={800} fill="#8A7440" fontFamily="sans-serif">₹</text>
      </g>)}
  {/* centre fold, stitching, clasp */}
  <path d="M0 -62 V-8" stroke="#3B2412" strokeWidth={2} opacity={0.55} />
  <path d="M-70 -12 Q0 2 70 -12" stroke="#C8A87E" strokeWidth={1.2} fill="none" strokeDasharray="4 5" opacity={0.55} />
  <rect x={58} y={-40} width={10} height={13} rx={2} fill="#D6AE62" />
</g>;

// stanchion + rope for the queue
const stanchion = (x: number, y: number, s = 1, rope = true, flip = false) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
  {SHADOW(0, 2, 18, 0.24)}
  <ellipse cx={0} cy={0} rx={16} ry={5} fill="#3B4A57" />
  <rect x={-2.4} y={-74} width={4.8} height={74} fill="#8FA3B5" />
  <rect x={-2.4} y={-74} width={1.8} height={74} fill="#C8D4DC" />
  <circle cx={0} cy={-78} r={4.4} fill="#D6AE62" />
  {rope && <path d="M0 -68 Q46 -46 92 -68" stroke="#B3122E" strokeWidth={4} fill="none" opacity={0.9} />}
</g>;

export type Prop7 = { kind: "wallet" | "stanchion"; x: number; floor: number; s?: number; notes?: number; rot?: number; rope?: boolean; flip?: boolean };
export const PROP7 = ["wallet", "stanchion"];
export const Prop7View: React.FC<{ p: Prop7 }> = ({ p }) =>
  p.kind === "wallet" ? wallet(p.x, p.floor, p.s ?? 1, p.notes ?? 3, p.rot ?? 0)
    : stanchion(p.x, p.floor, p.s ?? 1, p.rope !== false, !!p.flip);
