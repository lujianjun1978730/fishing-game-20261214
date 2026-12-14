// The fish of Dawnlight Lake. Every species is original to this game: its own
// name, colours, pattern, size, fight and price. Casting farther out (deep
// water) shifts the odds toward the rare, valuable fish.

export const SPECIES = [
  { id: 'minnow',  name: 'Reed Minnow',    rarity: 'common',    kg: [0.1, 0.4],  coinsPerKg: 14, fight: 0.25, shallow: 34, deep: 6,  body: '#9fc6d8', belly: '#e8f4f8', fin: '#5e93ad', pattern: 'plain',   length: 54 },
  { id: 'perch',   name: 'Sunperch',       rarity: 'common',    kg: [0.3, 0.9],  coinsPerKg: 22, fight: 0.4,  shallow: 30, deep: 12, body: '#f2b04e', belly: '#ffe3ae', fin: '#c97e2c', pattern: 'stripes', length: 72 },
  { id: 'trout',   name: 'Amber Trout',    rarity: 'uncommon',  kg: [0.6, 1.8],  coinsPerKg: 34, fight: 0.6,  shallow: 16, deep: 24, body: '#d98a4b', belly: '#f7ddba', fin: '#9c5a2e', pattern: 'spots',   length: 96 },
  { id: 'carp',    name: 'Mirror Carp',    rarity: 'uncommon',  kg: [1.2, 3.4],  coinsPerKg: 30, fight: 0.75, shallow: 12, deep: 20, body: '#c9a86a', belly: '#efe0bd', fin: '#8f7440', pattern: 'scales',  length: 118 },
  { id: 'catfish', name: 'Dusk Catfish',   rarity: 'rare',      kg: [2.0, 5.2],  coinsPerKg: 44, fight: 0.9,  shallow: 4,  deep: 16, body: '#5d6f8e', belly: '#b9c6da', fin: '#3d4c66', pattern: 'whiskers', length: 132 },
  { id: 'koi',     name: 'Pearl Koi',      rarity: 'rare',      kg: [0.8, 2.2],  coinsPerKg: 85, fight: 0.7,  shallow: 2,  deep: 9,  body: '#f6f1e7', belly: '#ffffff', fin: '#e8a2a2', pattern: 'patches', length: 104 },
  { id: 'eel',     name: 'Lantern Eel',    rarity: 'epic',      kg: [0.7, 1.9],  coinsPerKg: 120, fight: 1.05, shallow: 0.6, deep: 5, body: '#3f7d74', belly: '#cfe8c9', fin: '#2a554e', pattern: 'glow',    length: 142 },
  { id: 'dawnfish', name: 'Golden Dawnfish', rarity: 'legendary', kg: [1.5, 3.6], coinsPerKg: 190, fight: 1.2, shallow: 0.2, deep: 3,  body: '#ffcf4d', belly: '#fff0b8', fin: '#e09a1f', pattern: 'glow',    length: 122 },
];

export const RARITY_COLORS = {
  common: '#b9d6e2',
  uncommon: '#8fe3a8',
  rare: '#7cc7ff',
  epic: '#d3a6ff',
  legendary: '#ffd94d',
};

// depth01: 0 = cast close to the dock, 1 = cast to the deep middle.
export function rollSpecies(rng, depth01, pickWeighted) {
  const entries = SPECIES.map((s) => ({
    value: s,
    weight: s.shallow + (s.deep - s.shallow) * depth01,
  }));
  return pickWeighted(rng, entries);
}

export function makeCatch(rng, species) {
  const kg = species.kg[0] + rng() * (species.kg[1] - species.kg[0]);
  const coins = Math.max(1, Math.round(kg * species.coinsPerKg));
  return { species, kg: Math.round(kg * 10) / 10, coins };
}
