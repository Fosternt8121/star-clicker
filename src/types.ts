export type UpgradeKind = 'click' | 'building';

export interface UpgradeDef {
  id: string;
  kind: UpgradeKind;
  name: string;
  desc: string;
  icon: string;
  baseCost: number;
  costGrowth: number;
  /** сколько пыли даёт уровень: для кликов — к силе клика, для зданий — в секунду */
  power: number;
}

export interface AchievementStats {
  totalClicks: number;
  totalEarned: number;
  dust: number;
  buildings: Record<string, number>;
  prestigeCount: number;
  kernels: number;
  bestPs: number;
  cometsCaught: number;
  crits: number;
  maxLabLevel: number;
  skinsOwned: number;
  maxCombo: number;
  artifacts: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  check: (s: AchievementStats) => boolean;
}

export interface FloatingNumber {
  id: number;
  x: number;
  y: number;
  value: string;
  crit: boolean;
}

export interface Particle {
  id: number;
  group: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}