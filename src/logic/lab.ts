/**
 * Лаборатория — постоянные прокачки, покупаемые за ядра сверхновых.
 * Не сбрасываются при престиже.
 */

export interface LabUpgradeDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number;
  /** текст текущего эффекта для уровня lvl */
  effect: (lvl: number) => string;
}

export const LAB_UPGRADES: LabUpgradeDef[] = [
  {
    id: 'finger',
    name: 'Звёздный палец',
    desc: 'Удваивает силу клика за уровень.',
    icon: '👆',
    baseCost: 1,
    costGrowth: 4,
    maxLevel: 10,
    effect: (lvl) => `Клик ×${2 ** lvl}`,
  },
  {
    id: 'factory',
    name: 'Антиматерия',
    desc: 'Удваивает производство фермы за уровень.',
    icon: '⚙️',
    baseCost: 1,
    costGrowth: 4,
    maxLevel: 10,
    effect: (lvl) => `Ферма ×${2 ** lvl}`,
  },
  {
    id: 'crit',
    name: 'Слабое звено',
    desc: '+2% к шансу критического клика за уровень.',
    icon: '🎯',
    baseCost: 1,
    costGrowth: 2.5,
    maxLevel: 15,
    effect: (lvl) => `Крит ${2 + 2 * lvl}%`,
  },
  {
    id: 'critPower',
    name: 'Крит-усилитель',
    desc: '+5 к множителю крита за уровень.',
    icon: '💢',
    baseCost: 2,
    costGrowth: 2.5,
    maxLevel: 12,
    effect: (lvl) => `Крит ×${10 + 5 * lvl}`,
  },
  {
    id: 'comet',
    name: 'Магнит для комет',
    desc: 'Кометы появляются на 13% чаще за уровень.',
    icon: '☄️',
    baseCost: 2,
    costGrowth: 3,
    maxLevel: 6,
    effect: (lvl) => `Чаще на ${Math.round((1 / 0.87 ** lvl - 1) * 100)}%`,
  },
  {
    id: 'frenzy',
    name: 'Удлинатель исступления',
    desc: '+10 секунд к бонусу «Исступление» за уровень.',
    icon: '🔥',
    baseCost: 1,
    costGrowth: 2.5,
    maxLevel: 10,
    effect: (lvl) => `Исступление ${30 + 10 * lvl} с`,
  },
  {
    id: 'seed',
    name: 'Космический семя',
    desc: 'Начинай каждый забег с кучей пыли.',
    icon: '🌱',
    baseCost: 1,
    costGrowth: 3,
    maxLevel: 8,
    effect: (lvl) => `Старт: ${lvl === 0 ? '—' : `${10 ** (2 + lvl)} пыли`}`,
  },
  {
    id: 'offline',
    name: 'Ночной дозор',
    desc: '+2 часа к офлайн-капу и +8% к офлайн-скорости за уровень.',
    icon: '🌙',
    baseCost: 3,
    costGrowth: 3,
    maxLevel: 5,
    effect: (lvl) => `Кап ${8 + 2 * lvl} ч · ${50 + 8 * lvl}%`,
  },
  {
    id: 'autoclick',
    name: 'Робо-палец',
    desc: 'Автоматически кликает по звезде, пока ты занят.',
    icon: '🦾',
    baseCost: 4,
    costGrowth: 3,
    maxLevel: 10,
    effect: (lvl) => (lvl === 0 ? '—' : `${lvl} авто-кликов/сек`),
  },
];

export function labCost(def: LabUpgradeDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.costGrowth, level));
}

export function getLabUpgrade(id: string): LabUpgradeDef | undefined {
  return LAB_UPGRADES.find((u) => u.id === id);
}