export type GamePhase =
  | 'menu'
  | 'playing'
  | 'paused'
  | 'falling'
  | 'gameover';

export type ModalScreen =
  | 'none'
  | 'shop'
  | 'missions'
  | 'daily'
  | 'settings';

export type CharacterId =
  | 'original'
  | 'rich'
  | 'super'
  | 'funny'
  | 'special'
  | 'scholar'
  | 'robocat'
  | 'kid'
  | 'uncle'
  | 'slim'
  | 'skater'
  | 'turban';

export type WorldZone = 'city' | 'railway' | 'beach';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  tagline: string;
  price: number;
  portraitSprite: string;
  kurtaColor: string;
  vestColor: string;
  shoesColor: string;
  bagColor: string;
  accentColor: string;
  bonusDesc: string;
  coinBonusMult: number;
  startShield?: boolean;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'original',
    name: 'Dadu (Original)',
    tagline: 'White kurta, orange vest, purple shoes & lucky $ sack',
    price: 0,
    portraitSprite: '/sprites/card_original.png',
    kurtaColor: '#f8fafc',
    vestColor: '#ea580c',
    shoesColor: '#6b21a8',
    bagColor: '#d4a359',
    accentColor: '#facc15',
    bonusDesc: 'Classic runner balance',
    coinBonusMult: 1,
  },
  {
    id: 'rich',
    name: 'Dadu (Rich)',
    tagline: 'Teal blazer, gold chains & cool black sunglasses',
    price: 450,
    portraitSprite: '/sprites/card_rich.png',
    kurtaColor: '#facc15',
    vestColor: '#0f526b',
    shoesColor: '#1e293b',
    bagColor: '#fbbf24',
    accentColor: '#fde047',
    bonusDesc: '+20% Coin Value',
    coinBonusMult: 1.2,
  },
  {
    id: 'super',
    name: 'Dadu (Super)',
    tagline: 'Blue superhero suit, gold $ emblem & red cape',
    price: 900,
    portraitSprite: '/sprites/card_super.png',
    kurtaColor: '#1d4ed8',
    vestColor: '#ef4444',
    shoesColor: '#dc2626',
    bagColor: '#facc15',
    accentColor: '#fde047',
    bonusDesc: 'Starts every run with a Shield!',
    coinBonusMult: 1.1,
    startShield: true,
  },
  {
    id: 'funny',
    name: 'Dadu (Funny)',
    tagline: 'Party rainbow tunic, goofy glasses & propeller cap',
    price: 650,
    portraitSprite: '/sprites/card_funny.png',
    kurtaColor: '#ec4899',
    vestColor: '#facc15',
    shoesColor: '#2563eb',
    bagColor: '#fde047',
    accentColor: '#38bdf8',
    bonusDesc: '+15% Coin Value & Extra Bounce',
    coinBonusMult: 1.15,
  },
  {
    id: 'special',
    name: 'Dadi (Special)',
    tagline: 'Play as 3D Dadi in emerald-gold saree!',
    price: 1500,
    portraitSprite: '/sprites/card_dadi_special.png',
    kurtaColor: '#16a34a',
    vestColor: '#db2777',
    shoesColor: '#5c3a21',
    bagColor: '#f59e0b',
    accentColor: '#facc15',
    bonusDesc: '+50% Coin Value & Start Shield!',
    coinBonusMult: 1.5,
    startShield: true,
  },
  {
    id: 'scholar',
    name: 'Chotu Scholar',
    tagline: 'Yellow polo, blue shorts, glasses & school backpack',
    price: 550,
    portraitSprite: '/sprites/runner_scholar.png',
    kurtaColor: '#facc15',
    vestColor: '#1d4ed8',
    shoesColor: '#1e3a8a',
    bagColor: '#1e293b',
    accentColor: '#ffffff',
    bonusDesc: '+10% Coin Value',
    coinBonusMult: 1.1,
  },
  {
    id: 'robocat',
    name: 'Robo Cat',
    tagline: 'Blue-white futuristic cat with red collar & gold bell',
    price: 1100,
    portraitSprite: '/sprites/runner_robocat.png',
    kurtaColor: '#0284c7',
    vestColor: '#ffffff',
    shoesColor: '#ffffff',
    bagColor: '#facc15',
    accentColor: '#ef4444',
    bonusDesc: 'Starts with Shield & +15% Coins!',
    coinBonusMult: 1.15,
    startShield: true,
  },
  {
    id: 'kid',
    name: 'Mischief Kid',
    tagline: 'Red tee, yellow shorts & unstoppable energy',
    price: 500,
    portraitSprite: '/sprites/runner_kid.png',
    kurtaColor: '#ef4444',
    vestColor: '#facc15',
    shoesColor: '#78350f',
    bagColor: '#d4a359',
    accentColor: '#facc15',
    bonusDesc: '+15% Coin Value',
    coinBonusMult: 1.15,
  },
  {
    id: 'uncle',
    name: 'Motu Uncle',
    tagline: 'Red kurta, navy vest & heroic handlebar moustache',
    price: 800,
    portraitSprite: '/sprites/runner_uncle.png',
    kurtaColor: '#dc2626',
    vestColor: '#1e293b',
    shoesColor: '#3f230e',
    bagColor: '#fbbf24',
    accentColor: '#facc15',
    bonusDesc: '+25% Coin Value',
    coinBonusMult: 1.25,
  },
  {
    id: 'slim',
    name: 'Patlu Buddy',
    tagline: 'Sunny yellow kurta, round glasses & quick strides',
    price: 750,
    portraitSprite: '/sprites/runner_slim.png',
    kurtaColor: '#eab308',
    vestColor: '#fde047',
    shoesColor: '#5c3a21',
    bagColor: '#d4a359',
    accentColor: '#38bdf8',
    bonusDesc: '+20% Coin Value',
    coinBonusMult: 1.2,
  },
  {
    id: 'skater',
    name: 'Street Teen',
    tagline: 'Green hoodie, backwards blue cap & rainbow sneakers',
    price: 950,
    portraitSprite: '/sprites/runner_skater.png',
    kurtaColor: '#16a34a',
    vestColor: '#2563eb',
    shoesColor: '#7c3aed',
    bagColor: '#38bdf8',
    accentColor: '#ec4899',
    bonusDesc: '+30% Coin Value',
    coinBonusMult: 1.3,
  },
  {
    id: 'turban',
    name: 'Pagri Dadu',
    tagline: 'Festive white pagri turban, embroidered vest & lucky sack',
    price: 1200,
    portraitSprite: '/sprites/runner_turban.png',
    kurtaColor: '#f8fafc',
    vestColor: '#ea580c',
    shoesColor: '#6b21a8',
    bagColor: '#d4a359',
    accentColor: '#ef4444',
    bonusDesc: '+35% Coin Value & Start Shield!',
    coinBonusMult: 1.35,
    startShield: true,
  },
];

export type PowerUpType =
  | 'magnet'
  | 'double'
  | 'speed'
  | 'shield'
  | 'multiplier'
  | 'freeze'
  | 'superjump';

export interface PowerUpDef {
  type: PowerUpType;
  label: string;
  shortLabel: string;
  duration: number; // seconds (shield lasts until hit or max 18s)
  color: string;
  bgHex: string;
  description: string;
}

export const POWERUP_DEFS: Record<PowerUpType, PowerUpDef> = {
  magnet: {
    type: 'magnet',
    label: 'Coin Magnet',
    shortLabel: 'MAGNET',
    duration: 10,
    color: '#ef4444',
    bgHex: '#dc2626',
    description: 'Pulls nearby coins & bags automatically',
  },
  double: {
    type: 'double',
    label: 'Double Coins',
    shortLabel: '2X COINS',
    duration: 12,
    color: '#facc15',
    bgHex: '#ca8a04',
    description: 'Collect 2x coins for a limited time',
  },
  speed: {
    type: 'speed',
    label: 'Speed Boost',
    shortLabel: 'TURBO',
    duration: 7,
    color: '#38bdf8',
    bgHex: '#0284c7',
    description: 'Blast forward & smash through obstacles',
  },
  shield: {
    type: 'shield',
    label: 'Shield Power',
    shortLabel: 'SHIELD',
    duration: 16,
    color: '#3b82f6',
    bgHex: '#1d4ed8',
    description: 'Protects Dadu from one obstacle hit',
  },
  multiplier: {
    type: 'multiplier',
    label: 'Coin Multiplier',
    shortLabel: '5X MULT',
    duration: 9,
    color: '#f59e0b',
    bgHex: '#b45309',
    description: 'Collect 5x coins & bonus score!',
  },
  freeze: {
    type: 'freeze',
    label: 'Time Freeze',
    shortLabel: 'FREEZE',
    duration: 8,
    color: '#67e8f9',
    bgHex: '#0891b2',
    description: 'Slows traffic & obstacles to an icy crawl',
  },
  superjump: {
    type: 'superjump',
    label: 'Super Jump',
    shortLabel: 'SPRING',
    duration: 11,
    color: '#4ade80',
    bgHex: '#15803d',
    description: 'Jump twice as high over tall barriers',
  },
};

export interface MissionDef {
  id: string;
  title: string;
  metric: 'coins' | 'distance' | 'bags' | 'obstacles' | 'games';
  target: number;
  rewardCoins: number;
}

export const MISSIONS_LIST: MissionDef[] = [
  {
    id: 'm_coins_100',
    title: 'Collect 100 Coins',
    metric: 'coins',
    target: 100,
    rewardCoins: 150,
  },
  {
    id: 'm_dist_500',
    title: 'Run 500 Meters',
    metric: 'distance',
    target: 500,
    rewardCoins: 200,
  },
  {
    id: 'm_bags_10',
    title: 'Collect 10 Money Bags',
    metric: 'bags',
    target: 10,
    rewardCoins: 250,
  },
  {
    id: 'm_obs_20',
    title: 'Avoid 20 Obstacles',
    metric: 'obstacles',
    target: 20,
    rewardCoins: 180,
  },
  {
    id: 'm_games_3',
    title: 'Play 3 Games',
    metric: 'games',
    target: 3,
    rewardCoins: 120,
  },
  {
    id: 'm_coins_500',
    title: 'Collect 500 Coins',
    metric: 'coins',
    target: 500,
    rewardCoins: 450,
  },
  {
    id: 'm_dist_1500',
    title: 'Run 1,500 Meters',
    metric: 'distance',
    target: 1500,
    rewardCoins: 600,
  },
];

export interface DailyRewardDef {
  day: number;
  coins: number;
  label: string;
  bonus?: string;
}

export const DAILY_REWARDS: DailyRewardDef[] = [
  { day: 1, coins: 100, label: 'Day 1' },
  { day: 2, coins: 200, label: 'Day 2' },
  { day: 3, coins: 350, label: 'Day 3' },
  { day: 4, coins: 500, label: 'Day 4' },
  { day: 5, coins: 700, label: 'Day 5' },
  { day: 6, coins: 900, label: 'Day 6' },
  { day: 7, coins: 1500, label: 'Day 7', bonus: 'Mega Jackpot!' },
];

export type ShopItemId = 'headstart_shield' | 'magnet_boost' | 'revive_heart';

export interface ShopUpgradeDef {
  id: ShopItemId;
  name: string;
  description: string;
  price: number;
  maxStack: number;
}

export const SHOP_UPGRADES: ShopUpgradeDef[] = [
  {
    id: 'revive_heart',
    name: 'Revive Heart',
    description: 'Continue right where Dadi caught you',
    price: 120,
    maxStack: 9,
  },
  {
    id: 'headstart_shield',
    name: 'Headstart Shield',
    description: 'Auto-equip a Shield on your next run',
    price: 80,
    maxStack: 5,
  },
  {
    id: 'magnet_boost',
    name: 'Power Magnet Pack',
    description: 'Start your next run with Coin Magnet active',
    price: 100,
    maxStack: 5,
  },
];

export interface SaveData {
  totalCoins: number;
  bestDistance: number;
  bestScore: number;
  unlockedCharacters: CharacterId[];
  selectedCharacter: CharacterId;
  purchasedItems: Record<ShopItemId, number>;
  missionProgress: Record<'coins' | 'distance' | 'bags' | 'obstacles' | 'games', number>;
  claimedMissions: string[];
  dailyStreakDay: number; // 0..7 claimed count
  lastDailyClaimDate: string; // YYYY-MM-DD
  settings: {
    musicEnabled: boolean;
    sfxEnabled: boolean;
  };
}

export interface HudState {
  coins: number;
  bags: number;
  distance: number;
  score: number;
  obstaclesAvoided: number;
  activePowerUps: { type: PowerUpType; remaining: number; duration: number }[];
  dadiProximity: number; // 0..1 (1 = right behind!)
  speedKmh: number;
}

export interface RunSummary {
  distance: number;
  coins: number;
  bags: number;
  score: number;
  obstaclesAvoided: number;
  isNewBestScore: boolean;
  isNewBestDistance: boolean;
}
