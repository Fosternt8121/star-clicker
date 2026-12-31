import type { UpgradeDef } from '../types';

/** Стоимость следующей единицы: base * growth^count */
export function upgradeCost(def: UpgradeDef, count: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.costGrowth, count));
}

/** Суммарная цена покупки amount единиц подряд */
export function bulkCost(def: UpgradeDef, count: number, amount: number): number {
  let sum = 0;
  for (let i = 0; i < amount; i += 1) sum += upgradeCost(def, count + i);
  return sum;
}

/** Множитель престижа: каждое ядро сверхновой даёт +10% ко всему */
export function kernelMultiplier(kernels: number): number {
  return 1 + kernels * 0.1;
}

/** Сколько ядер даст престиж при текущем заработке за забег */
export function prestigeGain(totalEarnedRun: number): number {
  return Math.floor(Math.sqrt(totalEarnedRun / 1_000_000));
}

/** Порог, после которого престиж минимум ×1 */
export const PRESTIGE_THRESHOLD = 1_000_000;

/** Вехи: каждые N зданий удваивают их выработку */
export const MILESTONE_EVERY = 25;

export function milestoneMult(count: number): number {
  return Math.pow(2, Math.floor(count / MILESTONE_EVERY));
}

/** Сколько зданий до следующей вехи */
export function nextMilestoneIn(count: number): number {
  return MILESTONE_EVERY - (count % MILESTONE_EVERY);
}

export const BUILDINGS: UpgradeDef[] = [
  {
    id: 'drone',
    kind: 'building',
    name: 'Дрон-сборщик',
    desc: 'Маленький робот, который собирает пыльца с астероидов.',
    icon: '🤖',
    baseCost: 15,
    costGrowth: 1.15,
    power: 0.1,
  },
  {
    id: 'rocket',
    kind: 'building',
    name: 'Ракета',
    desc: 'Пролетает мимо звёзд и стряхивает пыль в трюм.',
    icon: '🚀',
    baseCost: 100,
    costGrowth: 1.15,
    power: 1,
  },
  {
    id: 'satellite',
    kind: 'building',
    name: 'Спутник',
    desc: 'Синхронная орбита и антенны для сбора пыли.',
    icon: '🛰️',
    baseCost: 1_100,
    costGrowth: 1.15,
    power: 8,
  },
  {
    id: 'moonbase',
    kind: 'building',
    name: 'Лунная база',
    desc: 'Целый завод по переработке лунного реголита.',
    icon: '🌙',
    baseCost: 12_000,
    costGrowth: 1.15,
    power: 47,
  },
  {
    id: 'planet',
    kind: 'building',
    name: 'Планетарная фабрика',
    desc: 'Переплавляет целые астероиды в звёздную пыль.',
    icon: '🪐',
    baseCost: 130_000,
    costGrowth: 1.15,
    power: 260,
  },
  {
    id: 'blackhole',
    kind: 'building',
    name: 'Чёрная дыра',
    desc: 'Аккреционный диск: пыль сыплется сама собой.',
    icon: '🕳️',
    baseCost: 1_400_000,
    costGrowth: 1.15,
    power: 1_400,
  },
  {
    id: 'galaxy',
    kind: 'building',
    name: 'Галактика',
    desc: 'Спиральный рукав как гигантский конвертер пыли.',
    icon: '🌌',
    baseCost: 20_000_000,
    costGrowth: 1.15,
    power: 7_800,
  },
  {
    id: 'nebula',
    kind: 'building',
    name: 'Туманность',
    desc: 'Область, где рождаются звёзды... и пыль.',
    icon: '✨',
    baseCost: 330_000_000,
    costGrowth: 1.15,
    power: 44_000,
  },
  {
    id: 'quasar',
    kind: 'building',
    name: 'Квазар',
    desc: 'Сверхмассивная чёрная дыра, ревущая на всю галактику.',
    icon: '🌠',
    baseCost: 5_000_000_000,
    costGrowth: 1.15,
    power: 250_000,
  },
  {
    id: 'supercluster',
    kind: 'building',
    name: 'Сверхскопление',
    desc: 'Тысячи галактик, связанных одной целью — пылью.',
    icon: '🌐',
    baseCost: 80_000_000_000,
    costGrowth: 1.15,
    power: 1_400_000,
  },
  {
    id: 'universe',
    kind: 'building',
    name: 'Вселенная',
    desc: 'Целая вселенная, переработанная в звёздную пыль.',
    icon: '🌌',
    baseCost: 1_500_000_000_000,
    costGrowth: 1.15,
    power: 8_000_000,
  },
  {
    id: 'multiverse',
    kind: 'building',
    name: 'Мультивселенная',
    desc: 'Пыль из бесконечного числа реальностей сразу.',
    icon: '♾️',
    baseCost: 30_000_000_000_000,
    costGrowth: 1.15,
    power: 45_000_000,
  },
];

export const CLICK_UPGRADES: UpgradeDef[] = [
  {
    id: 'gloves',
    kind: 'click',
    name: 'Звёздные перчатки',
    desc: '+2 к силе клика за уровень. Хватай пыль голыми руками!',
    icon: '🧤',
    baseCost: 60,
    costGrowth: 1.55,
    power: 2,
  },
  {
    id: 'laser',
    kind: 'click',
    name: 'Лазерный захват',
    desc: '+12 к силе клика за уровень. Точечный сбор пыли лучом.',
    icon: '🔦',
    baseCost: 5_000,
    costGrowth: 1.6,
    power: 12,
  },
  {
    id: 'gravity',
    kind: 'click',
    name: 'Гравитационный молот',
    desc: '+80 к силе клика за уровень. Бьёт по астероидам.',
    icon: '🔨',
    baseCost: 250_000,
    costGrowth: 1.65,
    power: 80,
  },
  {
    id: 'plasma',
    kind: 'click',
    name: 'Плазменный резак',
    desc: '+600 к силе клика за уровень. Режет звёзды как масло.',
    icon: '⚔️',
    baseCost: 12_000_000,
    costGrowth: 1.7,
    power: 600,
  },
  {
    id: 'singularity',
    kind: 'click',
    name: 'Сингулярный удар',
    desc: '+6 000 к силе клика за уровень. Мощь чёрной дыры в одном касании.',
    icon: '💥',
    baseCost: 900_000_000,
    costGrowth: 1.75,
    power: 6_000,
  },
];

export const ALL_UPGRADES: UpgradeDef[] = [...CLICK_UPGRADES, ...BUILDINGS];

export function getUpgrade(id: string): UpgradeDef | undefined {
  return ALL_UPGRADES.find((u) => u.id === id);
}