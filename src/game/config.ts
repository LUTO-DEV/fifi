export const title = "Fifi's Golden Run",
  motto = "Every little adventure is better with you.",
  credit = "Made with love by Luqman ♥";
export const notes = [
  [100, "Look at you go, beautiful."],
  [250, "You make ordinary moments magical."],
  [500, "I'd choose you in every lifetime."],
  [1000, "My favorite destination will always be you."],
  [2000, "Forever sounds perfect with you."],
] as const;
export const encouragement = [
  "You light up this kingdom, Fifi.",
  "Another little adventure together?",
  "You’re my favorite kind of magic.",
  "So proud of you, my love.",
];
export const outfits = [
  "Cozy Casual",
  "Golden Hour",
  "Ice Queen",
  "Midnight Star",
];
export const prices = [0, 250, 600, 1200];
export const reward = { chip: 1, bag: 20, heart: 5 },
  bonusScore = 10;
export const realms = [
  "Golden Gardens",
  "Moonlight Kingdom",
  "Crystal Paradise",
];
export const storageKey = "fifi.golden.1";
export function profile(raw = "") {
  let p:
    | Partial<{
        bank: number;
        best: number;
        far: number;
        owned: boolean[];
        equipped: number;
        mute: boolean;
        smooth: boolean;
        taught: boolean;
      }>
    | undefined;
  try {
    p = JSON.parse(raw);
  } catch {}
  const num = (v: unknown) =>
    typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : 0;
  const owned = prices.map((_, i) => i === 0 || p?.owned?.[i] === true);
  return {
    bank: num(p?.bank),
    best: num(p?.best),
    far: num(p?.far),
    owned,
    equipped: owned[num(p?.equipped)] ? num(p?.equipped) : 0,
    mute: !!p?.mute,
    smooth: !!p?.smooth,
    taught: !!p?.taught,
  };
}
export function equip(p: ReturnType<typeof profile>, i: number) {
  if (!Number.isInteger(i) || prices[i] === undefined) return false;
  if (!p.owned[i]) {
    if (p.bank < prices[i]) return false;
    p.bank -= prices[i];
    p.owned[i] = true;
  }
  p.equipped = i;
  return true;
}
