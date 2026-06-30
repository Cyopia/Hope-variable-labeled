/* ==========================================================================
   CS2 Loadout Maker — data layer
   Price reference: csgoskins.gg (https://csgoskins.gg/). csgoskins.gg blocks
   automated/CORS requests from a static page, so prices here are a curated
   static snapshot in the spirit of typical csgoskins.gg listings rather than
   a live feed. Swap `buildPrices()`'s inputs or wire up FETCH_PRICE_API below
   if you later have a backend that can proxy live prices.
   ========================================================================== */

const WEAR_ORDER = ['FN', 'MW', 'FT', 'WW', 'BS'];

const WEAR_LABELS = {
  FN: 'Factory New',
  MW: 'Minimal Wear',
  FT: 'Field-Tested',
  WW: 'Well-Worn',
  BS: 'Battle-Scarred',
};

// Multiplier relative to the best (lowest-index) available wear for a skin.
const WEAR_CURVE = { FN: 1, MW: 0.82, FT: 0.62, WW: 0.5, BS: 0.4 };

const RARITY_COLORS = {
  consumer: '#b0c3d9',
  industrial: '#5e98d9',
  milspec: '#4b69ff',
  restricted: '#8847ff',
  classified: '#d32ce6',
  covert: '#eb4b4b',
  contraband: '#e4ae39',
  gold: '#ffd700',
};

const RARITY_LABELS = {
  consumer: 'Consumer Grade',
  industrial: 'Industrial Grade',
  milspec: 'Mil-Spec',
  restricted: 'Restricted',
  classified: 'Classified',
  covert: 'Covert',
  contraband: 'Contraband',
  gold: 'Extraordinary',
};

// Given a base price (anchored to the first wear in `wears`), compute a
// price for every wear in `wears` using the relative WEAR_CURVE.
function buildPrices(base, wears) {
  const anchorMult = WEAR_CURVE[wears[0]];
  const prices = {};
  wears.forEach((w) => {
    prices[w] = Math.round((base * (WEAR_CURVE[w] / anchorMult)) * 100) / 100;
  });
  return prices;
}

const FULL_WEARS = WEAR_ORDER;
const NO_BS_WEARS = ['FN', 'MW', 'FT', 'WW'];
const LATE_WEARS = ['FT', 'WW', 'BS'];
const PATTERN_WEARS = ['FN', 'MW'];

function skin(name, rarity, base, wears = FULL_WEARS) {
  return { name, rarity, wears, prices: buildPrices(base, wears) };
}

function vanilla(price = 0) {
  return { name: 'Vanilla (No Skin)', rarity: 'consumer', wears: null, prices: { ONE: price } };
}

const GUNS = [
  // Pistols
  { id: 'glock18', name: 'Glock-18', cat: 'pistols', team: 'T' },
  { id: 'usp_s', name: 'USP-S', cat: 'pistols', team: 'CT' },
  { id: 'p2000', name: 'P2000', cat: 'pistols', team: 'CT' },
  { id: 'p250', name: 'P250', cat: 'pistols', team: 'BOTH' },
  { id: 'tec9', name: 'Tec-9', cat: 'pistols', team: 'T' },
  { id: 'fiveseven', name: 'Five-SeveN', cat: 'pistols', team: 'CT' },
  { id: 'cz75a', name: 'CZ75-Auto', cat: 'pistols', team: 'BOTH' },
  { id: 'deagle', name: 'Desert Eagle', cat: 'pistols', team: 'BOTH' },
  { id: 'elite', name: 'Dual Berettas', cat: 'pistols', team: 'BOTH' },
  { id: 'r8', name: 'R8 Revolver', cat: 'pistols', team: 'BOTH' },

  // SMGs
  { id: 'mac10', name: 'MAC-10', cat: 'smgs', team: 'T' },
  { id: 'mp9', name: 'MP9', cat: 'smgs', team: 'CT' },
  { id: 'mp7', name: 'MP7', cat: 'smgs', team: 'BOTH' },
  { id: 'ump45', name: 'UMP-45', cat: 'smgs', team: 'BOTH' },
  { id: 'p90', name: 'P90', cat: 'smgs', team: 'BOTH' },
  { id: 'bizon', name: 'PP-Bizon', cat: 'smgs', team: 'BOTH' },
  { id: 'mp5sd', name: 'MP5-SD', cat: 'smgs', team: 'BOTH' },

  // Heavy
  { id: 'nova', name: 'Nova', cat: 'heavy', team: 'BOTH' },
  { id: 'xm1014', name: 'XM1014', cat: 'heavy', team: 'BOTH' },
  { id: 'sawedoff', name: 'Sawed-Off', cat: 'heavy', team: 'T' },
  { id: 'mag7', name: 'MAG-7', cat: 'heavy', team: 'CT' },
  { id: 'm249', name: 'M249', cat: 'heavy', team: 'BOTH' },
  { id: 'negev', name: 'Negev', cat: 'heavy', team: 'BOTH' },

  // Rifles
  { id: 'ak47', name: 'AK-47', cat: 'rifles', team: 'T' },
  { id: 'm4a4', name: 'M4A4', cat: 'rifles', team: 'CT' },
  { id: 'm4a1s', name: 'M4A1-S', cat: 'rifles', team: 'CT' },
  { id: 'galil', name: 'Galil AR', cat: 'rifles', team: 'T' },
  { id: 'famas', name: 'FAMAS', cat: 'rifles', team: 'CT' },
  { id: 'sg553', name: 'SG 553', cat: 'rifles', team: 'T' },
  { id: 'aug', name: 'AUG', cat: 'rifles', team: 'CT' },
  { id: 'ssg08', name: 'SSG 08', cat: 'rifles', team: 'BOTH' },
  { id: 'awp', name: 'AWP', cat: 'rifles', team: 'BOTH' },
  { id: 'scar20', name: 'SCAR-20', cat: 'rifles', team: 'CT' },
  { id: 'g3sg1', name: 'G3SG1', cat: 'rifles', team: 'T' },

  // Knives
  { id: 'karambit', name: 'Karambit', cat: 'knife', team: 'BOTH' },
  { id: 'm9bayonet', name: 'M9 Bayonet', cat: 'knife', team: 'BOTH' },
  { id: 'butterfly', name: 'Butterfly Knife', cat: 'knife', team: 'BOTH' },
  { id: 'bayonet', name: 'Bayonet', cat: 'knife', team: 'BOTH' },
  { id: 'flip', name: 'Flip Knife', cat: 'knife', team: 'BOTH' },
  { id: 'gut', name: 'Gut Knife', cat: 'knife', team: 'BOTH' },
  { id: 'huntsman', name: 'Huntsman Knife', cat: 'knife', team: 'BOTH' },
  { id: 'falchion', name: 'Falchion Knife', cat: 'knife', team: 'BOTH' },
  { id: 'bowie', name: 'Bowie Knife', cat: 'knife', team: 'BOTH' },
  { id: 'shadowdaggers', name: 'Shadow Daggers', cat: 'knife', team: 'BOTH' },

  // Gloves
  { id: 'sportgloves', name: 'Sport Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'specialistgloves', name: 'Specialist Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'drivergloves', name: 'Driver Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'handwraps', name: 'Hand Wraps', cat: 'gloves', team: 'BOTH' },
  { id: 'motogloves', name: 'Moto Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'hydragloves', name: 'Hydra Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'brokenfanggloves', name: 'Broken Fang Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'bloodhoundgloves', name: 'Bloodhound Gloves', cat: 'gloves', team: 'BOTH' },
  { id: 'nogloves', name: 'No Gloves', cat: 'gloves', team: 'BOTH' },
];

const SKINS = {
  // ---- Pistols ----
  glock18: [
    skin('Glock-18 | Fade', 'classified', 480),
    skin('Glock-18 | Water Elemental', 'restricted', 20),
    skin('Glock-18 | Moonrise', 'restricted', 18),
    skin('Glock-18 | Bunsen Burner', 'restricted', 12),
    skin('Glock-18 | Snack Attack', 'milspec', 6),
    vanilla(),
  ],
  usp_s: [
    skin('USP-S | Kill Confirmed', 'covert', 90),
    skin('USP-S | Neo-Noir', 'covert', 45),
    skin('USP-S | Orion', 'classified', 60),
    skin('USP-S | Cortex', 'milspec', 8),
    skin('USP-S | Caiman', 'milspec', 6),
    vanilla(),
  ],
  p2000: [
    skin('P2000 | Fire Elemental', 'classified', 55),
    skin('P2000 | Imperial Dragon', 'classified', 35),
    skin('P2000 | Ocean Foam', 'milspec', 5),
    vanilla(),
  ],
  p250: [
    skin('P250 | Nuclear Threat', 'covert', 70),
    skin('P250 | Asiimov', 'covert', 35, LATE_WEARS),
    skin('P250 | Mehndi', 'restricted', 12),
    skin('P250 | Whiteout', 'restricted', 8),
    vanilla(),
  ],
  tec9: [
    skin('Tec-9 | Fuel Injector', 'covert', 30),
    skin('Tec-9 | Decimator', 'restricted', 10),
    skin('Tec-9 | Bamboozle', 'milspec', 4),
    vanilla(),
  ],
  fiveseven: [
    skin('Five-SeveN | Case Hardened', 'classified', 40),
    skin('Five-SeveN | Hyper Beast', 'covert', 18),
    skin('Five-SeveN | Monkey Business', 'milspec', 5),
    vanilla(),
  ],
  cz75a: [
    skin('CZ75-Auto | Tigris', 'restricted', 12),
    skin('CZ75-Auto | Victoria', 'restricted', 8),
    vanilla(),
  ],
  deagle: [
    skin('Desert Eagle | Blaze', 'covert', 450),
    skin('Desert Eagle | Printstream', 'covert', 130),
    skin('Desert Eagle | Code Red', 'covert', 90),
    skin('Desert Eagle | Hypnotic', 'restricted', 30),
    vanilla(),
  ],
  elite: [
    skin('Dual Berettas | Dezastre', 'covert', 18),
    skin('Dual Berettas | Cobra Strike', 'covert', 14),
    vanilla(),
  ],
  r8: [
    skin('R8 Revolver | Fade', 'classified', 220),
    skin('R8 Revolver | Reboot', 'restricted', 8),
    vanilla(),
  ],

  // ---- SMGs ----
  mac10: [
    skin('MAC-10 | Fade', 'classified', 90),
    skin('MAC-10 | Neon Rider', 'covert', 35),
    skin('MAC-10 | Tatter', 'milspec', 3),
    vanilla(),
  ],
  mp9: [
    skin('MP9 | Bulldozer', 'classified', 15),
    skin('MP9 | Hot Rod', 'classified', 12),
    vanilla(),
  ],
  mp7: [
    skin('MP7 | Bloodsport', 'covert', 25),
    skin('MP7 | Nemesis', 'restricted', 10),
    vanilla(),
  ],
  ump45: [
    skin('UMP-45 | Primal Saber', 'covert', 35),
    skin('UMP-45 | Momentum', 'restricted', 6),
    vanilla(),
  ],
  p90: [
    skin('P90 | Asiimov', 'covert', 60, LATE_WEARS),
    skin('P90 | Death by Kitty', 'classified', 30),
    vanilla(),
  ],
  bizon: [
    skin('PP-Bizon | Judgement of Anubis', 'classified', 20),
    vanilla(),
  ],
  mp5sd: [
    skin('MP5-SD | Phosphor', 'restricted', 10),
    vanilla(),
  ],

  // ---- Heavy ----
  nova: [
    skin('Nova | Hyper Beast', 'restricted', 8),
    skin('Nova | Antique', 'milspec', 3),
    vanilla(),
  ],
  xm1014: [
    skin('XM1014 | Tranquility', 'classified', 25),
    skin('XM1014 | Seasons', 'milspec', 4),
    vanilla(),
  ],
  sawedoff: [
    skin('Sawed-Off | The Kraken', 'classified', 30),
    skin('Sawed-Off | Wasteland Princess', 'restricted', 10),
    vanilla(),
  ],
  mag7: [
    skin('MAG-7 | Insomnia', 'classified', 15),
    skin('MAG-7 | Bulldozer', 'restricted', 8),
    vanilla(),
  ],
  m249: [
    skin('M249 | System Lock', 'restricted', 5),
    vanilla(),
  ],
  negev: [
    skin('Negev | Loudmouth', 'milspec', 3),
    vanilla(),
  ],

  // ---- Rifles ----
  ak47: [
    skin('AK-47 | Wild Lotus', 'covert', 12000),
    skin('AK-47 | Fire Serpent', 'covert', 2200),
    skin('AK-47 | Case Hardened', 'classified', 250),
    skin('AK-47 | Vulcan', 'covert', 320, NO_BS_WEARS),
    skin('AK-47 | Bloodsport', 'covert', 95),
    skin('AK-47 | Asiimov', 'covert', 110, LATE_WEARS),
    skin('AK-47 | Redline', 'classified', 45, LATE_WEARS),
    vanilla(),
  ],
  m4a4: [
    skin('M4A4 | Howl', 'contraband', 4200),
    skin('M4A4 | Asiimov', 'covert', 95, LATE_WEARS),
    skin('M4A4 | Neo-Noir', 'covert', 75),
    skin('M4A4 | Dragon King', 'classified', 40),
    skin('M4A4 | Desolate Space', 'classified', 30),
    vanilla(),
  ],
  m4a1s: [
    skin('M4A1-S | Printstream', 'covert', 140),
    skin('M4A1-S | Welcome to the Jungle', 'covert', 60),
    skin('M4A1-S | Golden Coil', 'classified', 45),
    skin('M4A1-S | Hyper Beast', 'classified', 35),
    vanilla(),
  ],
  galil: [
    skin('Galil AR | Chatterbox', 'classified', 30),
    skin('Galil AR | Cerberus', 'classified', 18),
    skin('Galil AR | Eco', 'milspec', 3),
    vanilla(),
  ],
  famas: [
    skin('FAMAS | Afterimage', 'classified', 12),
    skin('FAMAS | Roll Cage', 'restricted', 6),
    vanilla(),
  ],
  sg553: [
    skin('SG 553 | Integrale', 'classified', 15),
    skin('SG 553 | Cyrex', 'classified', 12),
    skin('SG 553 | Pulse', 'restricted', 8),
    vanilla(),
  ],
  aug: [
    skin('AUG | Akihabara Accept', 'covert', 80),
    skin('AUG | Chameleon', 'classified', 18),
    vanilla(),
  ],
  ssg08: [
    skin('SSG 08 | Dragonfire', 'classified', 25),
    skin('SSG 08 | Blood in the Water', 'classified', 18),
    vanilla(),
  ],
  awp: [
    skin('AWP | Dragon Lore', 'covert', 9500),
    skin('AWP | Gungnir', 'covert', 7000),
    skin('AWP | Medusa', 'covert', 5200, LATE_WEARS),
    skin('AWP | Fade', 'classified', 950, PATTERN_WEARS),
    skin('AWP | Asiimov', 'covert', 130, LATE_WEARS),
    skin('AWP | Hyper Beast', 'covert', 90),
    vanilla(),
  ],
  scar20: [
    skin('SCAR-20 | Cardiac', 'classified', 25),
    skin('SCAR-20 | Splash Jam', 'restricted', 8),
    vanilla(),
  ],
  g3sg1: [
    skin('G3SG1 | The Executioner', 'classified', 15),
    skin('G3SG1 | Orange Crash', 'restricted', 12),
    vanilla(),
  ],
};

// ---- Knives: generated from per-knife-type and per-finish multipliers ----
const KNIFE_TYPE_MULT = {
  karambit: 1.6,
  m9bayonet: 1.45,
  butterfly: 1.7,
  bayonet: 1.1,
  flip: 0.7,
  gut: 0.55,
  huntsman: 0.75,
  falchion: 0.65,
  bowie: 0.8,
  shadowdaggers: 0.6,
};

const KNIFE_FINISHES = [
  { key: 'Fade', base: 900, wears: FULL_WEARS },
  { key: 'Doppler (Phase 2)', base: 700, wears: PATTERN_WEARS },
  { key: 'Marble Fade', base: 1100, wears: PATTERN_WEARS },
  { key: 'Tiger Tooth', base: 600, wears: PATTERN_WEARS },
  { key: 'Crimson Web', base: 1400, wears: FULL_WEARS },
];

// Rare Doppler phases only modeled for the three most-traded knife types.
const RUBY_SAPPHIRE_KNIVES = ['karambit', 'm9bayonet', 'butterfly'];

Object.keys(KNIFE_TYPE_MULT).forEach((id) => {
  const gun = GUNS.find((g) => g.id === id);
  const mult = KNIFE_TYPE_MULT[id];
  const list = KNIFE_FINISHES.map((f) =>
    skin(`${gun.name} | ${f.key}`, f.key === 'Crimson Web' || f.key === 'Fade' ? 'covert' : 'gold', Math.round(f.base * mult), f.wears)
  );
  if (RUBY_SAPPHIRE_KNIVES.includes(id)) {
    list.push(skin(`${gun.name} | Doppler (Ruby)`, 'gold', Math.round(1600 * mult), PATTERN_WEARS));
    list.push(skin(`${gun.name} | Doppler (Sapphire)`, 'gold', Math.round(1650 * mult), PATTERN_WEARS));
  }
  list.push(vanilla(Math.round(130 * mult)));
  SKINS[id] = list;
});

// ---- Gloves: generated from per-glove-type and per-pattern multipliers ----
const GLOVE_TYPE_MULT = {
  sportgloves: 1.3,
  specialistgloves: 1.5,
  drivergloves: 1.0,
  handwraps: 0.9,
  motogloves: 0.8,
  hydragloves: 1.1,
  brokenfanggloves: 1.0,
  bloodhoundgloves: 1.2,
};

const GLOVE_PATTERNS = {
  sportgloves: [['Vice', 700], ["Pandora's Box", 350], ['Slingshot', 180]],
  specialistgloves: [['Crimson Kimono', 700], ['Emerald Web', 350], ['Foundation', 180]],
  drivergloves: [['King Snake', 700], ['Convoy', 350], ['Snow Leopard', 180]],
  handwraps: [['Cobalt Skulls', 700], ['Slaughter', 350], ['Leather', 180]],
  motogloves: [['Spearmint', 700], ['Boom!', 350], ['Polygon', 180]],
  hydragloves: [['Case Hardened', 700], ['Rattler', 350], ['Emerald', 180]],
  brokenfanggloves: [['Jade', 700], ['Yellow-banded', 350], ['Unhinged', 180]],
  bloodhoundgloves: [['Charred', 700], ['Guerrilla', 350], ['Snakebite', 180]],
};

Object.keys(GLOVE_TYPE_MULT).forEach((id) => {
  const gun = GUNS.find((g) => g.id === id);
  const mult = GLOVE_TYPE_MULT[id];
  const list = GLOVE_PATTERNS[id].map(([name, base]) =>
    skin(`${gun.name} | ${name}`, 'gold', Math.round(base * mult))
  );
  SKINS[id] = list;
});

SKINS.nogloves = [vanilla()];

// ---- Budget-relative "Price Range" sort configuration per category ----
const RANGE_CONFIG = {
  pistols: { lowMult: 0.01, highMult: 0.05, minBudget: 20, label: 'pistol' },
  smgs: { lowMult: 0.01, highMult: 0.05, minBudget: 20, label: 'SMG' },
  heavy: { lowMult: 0.01, highMult: 0.05, minBudget: 20, label: 'heavy weapon' },
  rifles: { lowMult: 0.03, highMult: 0.12, minBudget: 50, label: 'rifle' },
  knife: { lowMult: 0.4, highMult: 0.8, minBudget: 300, label: 'knife' },
  gloves: { lowMult: 0.15, highMult: 0.35, minBudget: 150, label: 'gloves' },
};

const CATEGORIES = [
  { id: 'pistols', label: 'Pistols' },
  { id: 'smgs', label: 'SMGs' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'rifles', label: 'Rifles' },
  { id: 'knife', label: 'Knife' },
  { id: 'gloves', label: 'Gloves' },
];
