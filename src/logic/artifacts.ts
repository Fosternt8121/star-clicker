/**
 * Артефакты (реликвии) — коллекционные предметы с пассивными бонусами.
 * Выпадают с комет и за престиж, каждый предмет можно получить один раз.
 */

export type ArtifactRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface ArtifactBonus {
  /** Прибавка к силе клика (доля: 0.05 = +5%) */
  click?: number;
  /** Прибавка к доходу зданий (доля) */
  buildings?: number;
  /** Прибавка к шансу крита (доля, идёт в общий шанс) */
  crit?: number;
  /** Прибавка к офлайн-доходу (доля) */
  offline?: number;
  /** Прибавка к бонусу за каждое очко комбо (доля: 0.004 = +20% к базовым 2%) */
  combo?: number;
  /** Прибавка к силе исступления (доля: 0.25 = ×7 → ×8.75) */
  frenzy?: number;
}

export interface ArtifactDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  rarity: ArtifactRarity;
  bonus: ArtifactBonus;
}

export const ARTIFACTS: ArtifactDef[] = [
  // ---------- обычные ----------
  {
    id: 'stardust',
    name: 'Звёздная пылинка',
    desc: '+5% к силе клика',
    icon: '✨',
    rarity: 'common',
    bonus: { click: 0.05 },
  },
  {
    id: 'moon-crystal',
    name: 'Лунный кристалл',
    desc: '+8% к доходу зданий',
    icon: '💎',
    rarity: 'common',
    bonus: { buildings: 0.08 },
  },
  {
    id: 'lens',
    name: 'Осколок линзы',
    desc: '+2% к шансу крита',
    icon: '🔍',
    rarity: 'common',
    bonus: { crit: 0.02 },
  },
  {
    id: 'hourglass',
    name: 'Песочные часы',
    desc: '+10% к офлайн-доходу',
    icon: '⏳',
    rarity: 'common',
    bonus: { offline: 0.1 },
  },
  {
    id: 'spark',
    name: 'Искра',
    desc: '+6% к силе клика',
    icon: '⚡',
    rarity: 'common',
    bonus: { click: 0.06 },
  },
  {
    id: 'solar-battery',
    name: 'Солнечная батарея',
    desc: '+6% к доходу зданий',
    icon: '🔋',
    rarity: 'common',
    bonus: { buildings: 0.06 },
  },
  {
    id: 'glass-eye',
    name: 'Стеклянный глаз',
    desc: '+1,5% к шансу крита',
    icon: '👁️',
    rarity: 'common',
    bonus: { crit: 0.015 },
  },
  {
    id: 'meteor-dust',
    name: 'Метеорная крупица',
    desc: '+20% к бонусу комбо',
    icon: '🌠',
    rarity: 'common',
    bonus: { combo: 0.004 },
  },
  // ---------- редкие ----------
  {
    id: 'comet-shard',
    name: 'Осколок кометы',
    desc: '+12% к силе клика',
    icon: '☄️',
    rarity: 'rare',
    bonus: { click: 0.12 },
  },
  {
    id: 'reactor-core',
    name: 'Ядро реактора',
    desc: '+15% к доходу зданий',
    icon: '⚛️',
    rarity: 'rare',
    bonus: { buildings: 0.15 },
  },
  {
    id: 'prism',
    name: 'Призма',
    desc: '+4% к шансу крита',
    icon: '🔮',
    rarity: 'rare',
    bonus: { crit: 0.04 },
  },
  {
    id: 'void-clock',
    name: 'Часы пустоты',
    desc: '+20% к офлайн-доходу',
    icon: '🕰️',
    rarity: 'rare',
    bonus: { offline: 0.2 },
  },
  {
    id: 'pulse-ring',
    name: 'Пульсарное кольцо',
    desc: '+15% к силе клика',
    icon: '📡',
    rarity: 'rare',
    bonus: { click: 0.15 },
  },
  {
    id: 'star-forge',
    name: 'Звёздная кузня',
    desc: '+18% к доходу зданий',
    icon: '🔥',
    rarity: 'rare',
    bonus: { buildings: 0.18 },
  },
  {
    id: 'plasma-flask',
    name: 'Плазменная колба',
    desc: '+40% к бонусу комбо',
    icon: '🧪',
    rarity: 'rare',
    bonus: { combo: 0.008 },
  },
  {
    id: 'ice-core',
    name: 'Ледяное ядро',
    desc: '+15% к офлайн-доходу',
    icon: '🧊',
    rarity: 'rare',
    bonus: { offline: 0.15 },
  },
  // ---------- эпические ----------
  {
    id: 'singularity',
    name: 'Сингулярность',
    desc: '+25% к силе клика',
    icon: '🌀',
    rarity: 'epic',
    bonus: { click: 0.25 },
  },
  {
    id: 'galaxy-heart',
    name: 'Сердце галактики',
    desc: '+30% к доходу зданий',
    icon: '🌌',
    rarity: 'epic',
    bonus: { buildings: 0.3 },
  },
  {
    id: 'eclipse',
    name: 'Затмение',
    desc: '+6% к шансу крита',
    icon: '🌑',
    rarity: 'epic',
    bonus: { crit: 0.06 },
  },
  {
    id: 'hypernova',
    name: 'Гиперновая',
    desc: '+25% к силе исступления',
    icon: '💥',
    rarity: 'epic',
    bonus: { frenzy: 0.25 },
  },
  {
    id: 'chronos',
    name: 'Хронос',
    desc: '+30% к офлайн-доходу',
    icon: '⏱️',
    rarity: 'epic',
    bonus: { offline: 0.3 },
  },
  {
    id: 'tempo-engine',
    name: 'Двигатель темпа',
    desc: '+100% к бонусу комбо',
    icon: '⚙️',
    rarity: 'epic',
    bonus: { combo: 0.02 },
  },
  // ---------- легендарные ----------
  {
    id: 'cosmic-crown',
    name: 'Космическая корона',
    desc: '+50% к клику и +50% к зданиям',
    icon: '👑',
    rarity: 'legendary',
    bonus: { click: 0.5, buildings: 0.5 },
  },
  {
    id: 'heart-of-universe',
    name: 'Сердце Вселенной',
    desc: '+40% к клику, зданиям и исступлению',
    icon: '❤️‍🔥',
    rarity: 'legendary',
    bonus: { click: 0.4, buildings: 0.4, frenzy: 0.4 },
  },
];

export const RARITY_META: Record<
  ArtifactRarity,
  { label: string; color: string; weight: number }
> = {
  common: { label: 'Обычный', color: '#9ca3af', weight: 60 },
  rare: { label: 'Редкий', color: '#60a5fa', weight: 25 },
  epic: { label: 'Эпический', color: '#c084fc', weight: 12 },
  legendary: { label: 'Легендарный', color: '#fbbf24', weight: 3 },
};

export interface ArtifactBonuses {
  click: number;
  buildings: number;
  crit: number;
  offline: number;
  combo: number;
  frenzy: number;
}

/** Суммарные бонусы от найденных артефактов */
export function artifactBonuses(owned: string[]): ArtifactBonuses {
  const total: ArtifactBonuses = {
    click: 0,
    buildings: 0,
    crit: 0,
    offline: 0,
    combo: 0,
    frenzy: 0,
  };
  for (const id of owned) {
    const def = ARTIFACTS.find((a) => a.id === id);
    if (!def) continue;
    total.click += def.bonus.click ?? 0;
    total.buildings += def.bonus.buildings ?? 0;
    total.crit += def.bonus.crit ?? 0;
    total.offline += def.bonus.offline ?? 0;
    total.combo += def.bonus.combo ?? 0;
    total.frenzy += def.bonus.frenzy ?? 0;
  }
  return total;
}

/** Шанс выпадения артефакта при поимке кометы */
export const ARTIFACT_COMET_CHANCE = 0.15;
/** Шанс выпадения артефакта при престиже */
export const ARTIFACT_PRESTIGE_CHANCE = 0.5;

/**
 * Случайный ещё не найденный артефакт.
 * Редкость выбирается по весам среди доступных, затем случайный предмет из неё.
 * Возвращает null, если коллекция собрана полностью.
 */
export function rollArtifact(owned: string[]): ArtifactDef | null {
  const remaining = ARTIFACTS.filter((a) => !owned.includes(a.id));
  if (remaining.length === 0) return null;

  const byRarity = new Map<ArtifactRarity, ArtifactDef[]>();
  for (const a of remaining) {
    const list = byRarity.get(a.rarity) ?? [];
    list.push(a);
    byRarity.set(a.rarity, list);
  }
  const entries = [...byRarity.entries()];
  const totalWeight = entries.reduce((sum, [r]) => sum + RARITY_META[r].weight, 0);
  let roll = Math.random() * totalWeight;
  for (const [rarity, list] of entries) {
    roll -= RARITY_META[rarity].weight;
    if (roll <= 0) return list[Math.floor(Math.random() * list.length)];
  }
  return remaining[Math.floor(Math.random() * remaining.length)];
}