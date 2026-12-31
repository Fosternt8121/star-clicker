import { create } from 'zustand';
import {
  BUILDINGS,
  CLICK_UPGRADES,
  bulkCost,
  kernelMultiplier,
  prestigeGain,
  getUpgrade,
  milestoneMult,
} from '../logic/upgrades';
import { ACHIEVEMENTS } from '../logic/achievements';
import { LAB_UPGRADES, labCost } from '../logic/lab';
import { SKINS } from '../logic/skins';
import {
  artifactBonuses,
  rollArtifact,
  ARTIFACT_COMET_CHANCE,
  ARTIFACT_PRESTIGE_CHANCE,
} from '../logic/artifacts';
import type { ArtifactDef } from '../logic/artifacts';
import {
  rollCometType,
  FRENZY_MULT,
  OVERDRIVE_MULT,
  OVERDRIVE_MS,
} from '../logic/comets';
import { formatNumber } from '../logic/format';
import type { AchievementStats } from '../types';

const SAVE_KEY = 'star-clicker-save-v1';

/** Базовый офлайн-кап и скорость (растут с прокачкой «Ночной дозор») */
const OFFLINE_BASE_CAP_MS = 8 * 60 * 60 * 1000;
const OFFLINE_BASE_RATE = 0.5;
/** Меньше этой отлучки — не показываем окно «с возвращением» */
export const MIN_OFFLINE_MS = 60_000;

export interface GameStats {
  playtimeMs: number;
  bestPs: number;
  cometsCaught: number;
  crits: number;
  maxCombo: number;
}

export interface CometToast {
  icon: string;
  title: string;
  text: string;
}

interface SaveData {
  dust: number;
  totalEarned: number;
  totalEarnedRun: number;
  totalClicks: number;
  buildings: Record<string, number>;
  clickUpgrades: Record<string, number>;
  lab: Record<string, number>;
  kernels: number;
  prestigeCount: number;
  unlockedAchievements: string[];
  ownedSkins: string[];
  artifacts: string[];
  skin: string;
  frenzyUntil: number;
  overdriveUntil: number;
  stats: GameStats;
  dailyStreak: number;
  lastDailyClaim: string;
  lastSeen: number;
}

function zeroCounts(): Record<string, number> {
  const r: Record<string, number> = {};
  for (const u of [...BUILDINGS, ...CLICK_UPGRADES, ...LAB_UPGRADES]) r[u.id] = 0;
  return r;
}

function defaultSave(): SaveData {
  return {
    dust: 0,
    totalEarned: 0,
    totalEarnedRun: 0,
    totalClicks: 0,
    buildings: zeroCounts(),
    clickUpgrades: zeroCounts(),
    lab: zeroCounts(),
    kernels: 0,
    prestigeCount: 0,
    unlockedAchievements: [],
    ownedSkins: ['gold'],
    artifacts: [],
    skin: 'gold',
    frenzyUntil: 0,
    overdriveUntil: 0,
    stats: { playtimeMs: 0, bestPs: 0, cometsCaught: 0, crits: 0, maxCombo: 0 },
    dailyStreak: 0,
    lastDailyClaim: '',
    lastSeen: Date.now(),
  };
}

function parseSave(raw: string): SaveData | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = defaultSave();
    return {
      ...base,
      ...parsed,
      buildings: { ...base.buildings, ...(parsed.buildings ?? {}) },
      clickUpgrades: { ...base.clickUpgrades, ...(parsed.clickUpgrades ?? {}) },
      lab: { ...base.lab, ...(parsed.lab ?? {}) },
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      ownedSkins: Array.isArray(parsed.ownedSkins) && parsed.ownedSkins.length > 0
        ? parsed.ownedSkins
        : ['gold'],
      artifacts: Array.isArray(parsed.artifacts) ? parsed.artifacts : [],
    };
  } catch {
    return null;
  }
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return parseSave(raw) ?? defaultSave();
  } catch {
    return defaultSave();
  }
}

function currentSaveData(): SaveData {
  const s = useGameStore.getState();
  return {
    dust: s.dust,
    totalEarned: s.totalEarned,
    totalEarnedRun: s.totalEarnedRun,
    totalClicks: s.totalClicks,
    buildings: s.buildings,
    clickUpgrades: s.clickUpgrades,
    lab: s.lab,
    kernels: s.kernels,
    prestigeCount: s.prestigeCount,
    unlockedAchievements: s.unlockedAchievements,
    ownedSkins: s.ownedSkins,
    artifacts: s.artifacts,
    skin: s.skin,
    frenzyUntil: s.frenzyUntil,
    overdriveUntil: s.overdriveUntil,
    stats: s.stats,
    dailyStreak: s.dailyStreak,
    lastDailyClaim: s.lastDailyClaim,
    lastSeen: Date.now(),
  };
}

function persist(): void {
  const data = currentSaveData();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // хранилище может быть заблокировано — не страшно
  }
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
function schedulePersist(): void {
  if (saveTimer !== undefined) clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 1000);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist();
  });
}

/** Всё, что нужно для расчёта силы клика и производства */
export interface CalcState {
  clickUpgrades: Record<string, number>;
  buildings: Record<string, number>;
  kernels: number;
  lab: Record<string, number>;
  frenzyUntil: number;
  overdriveUntil: number;
  unlockedAchievements: string[];
  artifacts: string[];
}

/** Каждое достижение даёт +2% к доходу (клик и ферма) */
export const ACHIEVEMENT_BONUS = 0.02;

export function achievementMult(s: Pick<CalcState, 'unlockedAchievements'>): number {
  return 1 + ACHIEVEMENT_BONUS * (s.unlockedAchievements?.length ?? 0);
}

/** Сила клика: база + улучшения, × ядра, × лаборатория, × достижения, × исступление */
export function clickPower(s: CalcState, now = Date.now()): number {
  let base = 1;
  for (const u of CLICK_UPGRADES) base += u.power * (s.clickUpgrades[u.id] ?? 0);
  let mult =
    kernelMultiplier(s.kernels) *
    2 ** (s.lab['finger'] ?? 0) *
    achievementMult(s) *
    (1 + artifactBonuses(s.artifacts ?? []).click);
  if (s.frenzyUntil > now) {
    mult *= FRENZY_MULT * (1 + artifactBonuses(s.artifacts ?? []).frenzy);
  }
  return base * mult;
}

/** Пыль в секунду: здания с вехами, × ядра, × лаборатория, × достижения, × сверхразгон */
export function perSecond(s: CalcState, now = Date.now()): number {
  let sum = 0;
  for (const b of BUILDINGS) {
    const c = s.buildings[b.id] ?? 0;
    sum += b.power * c * milestoneMult(c);
  }
  let mult =
    kernelMultiplier(s.kernels) *
    2 ** (s.lab['factory'] ?? 0) *
    achievementMult(s) *
    (1 + artifactBonuses(s.artifacts ?? []).buildings);
  if (s.overdriveUntil > now) mult *= OVERDRIVE_MULT;
  return sum * mult;
}

export function critChance(s: CalcState): number {
  return Math.min(
    0.6,
    0.02 + 0.02 * (s.lab['crit'] ?? 0) + artifactBonuses(s.artifacts ?? []).crit,
  );
}

export function critMult(s: CalcState): number {
  return 10 + 5 * (s.lab['critPower'] ?? 0);
}

/* ---------- комбо за быстрые клики ---------- */

/** Пауза между кликами, после которой комбо сгорает */
export const COMBO_WINDOW_MS = 900;
/** Максимальное комбо */
export const COMBO_MAX = 50;
/** Каждое очко комбо даёт +2% к клику (макс +98% на 50) */
export const COMBO_BONUS = 0.02;

export function comboMult(combo: number, bonus = 0): number {
  return 1 + Math.max(0, combo - 1) * (COMBO_BONUS + bonus);
}

export function offlineCapMs(s: CalcState): number {
  return OFFLINE_BASE_CAP_MS + 2 * 60 * 60 * 1000 * (s.lab['offline'] ?? 0);
}

export function offlineRate(s: CalcState): number {
  return OFFLINE_BASE_RATE + 0.08 * (s.lab['offline'] ?? 0) + artifactBonuses(s.artifacts ?? []).offline;
}

/* ---------- ежедневный бонус ---------- */

export interface DailyReward {
  dust: number;
  kernels: number;
  streak: number;
}

function dayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function canClaimDaily(s: Pick<SaveData, 'lastDailyClaim'>): boolean {
  return s.lastDailyClaim !== dayKey(0);
}

/** Стрик после сегодняшнего получения: продолжается, если заходил вчера */
export function nextDailyStreak(s: Pick<SaveData, 'lastDailyClaim' | 'dailyStreak'>): number {
  return s.lastDailyClaim === dayKey(-1) ? s.dailyStreak + 1 : 1;
}

export function dailyRewardPreview(s: CalcState & Pick<SaveData, 'lastDailyClaim' | 'dailyStreak'>): DailyReward {
  const streak = nextDailyStreak(s);
  const base = Math.max(perSecond(s) * 300, 100);
  const dust = base * (1 + 0.25 * (streak - 1));
  return { dust, kernels: streak % 7 === 0 ? 1 : 0, streak };
}

export interface ClickResult {
  gain: number;
  crit: boolean;
}

export interface GameState extends SaveData {
  /** только что открытое достижение — для тоста */
  newAchievement: string | null;
  /** текущее комбо кликов (не сохраняется) */
  combo: number;
  /** время последнего клика для расчёта комбо */
  lastClickAt: number;
  /** тост поймавшей кометы */
  cometToast: CometToast | null;
  artifactToast: ArtifactDef | null;
  /** счётчик запусков анимации сверхновой (не сохраняется) */
  novaTrigger: number;
  /** сколько ядер дал последний престиж — для оверлея */
  novaGain: number;

  click: () => ClickResult;
  buyBuilding: (id: string, amount?: number) => void;
  buyClickUpgrade: (id: string, amount?: number) => void;
  buyLab: (id: string) => void;
  buySkin: (id: string) => boolean;
  equipSkin: (id: string) => void;
  catchComet: () => void;
  tick: (dtMs: number) => void;
  prestige: () => number;
  applyOffline: (awayMs: number) => number;
  checkAchievements: () => void;
  clearNewAchievement: () => void;
  clearCometToast: () => void;
  clearArtifactToast: () => void;
  claimDaily: () => DailyReward | null;
  exportSave: () => string;
  importSave: (raw: string) => boolean;
  resetAll: () => void;
}

export const useGameStore = create<GameState>()((set, get) => ({
  ...loadSave(),
  newAchievement: null,
  combo: 0,
  lastClickAt: 0,
  cometToast: null,
  artifactToast: null,
  novaTrigger: 0,
  novaGain: 0,

  click: () => {
    const s = get();
    const now = Date.now();
    const combo = now - s.lastClickAt < COMBO_WINDOW_MS ? Math.min(s.combo + 1, COMBO_MAX) : 1;
    const isCrit = Math.random() < critChance(s);
    let gain =
      clickPower(s, now) * comboMult(combo, artifactBonuses(s.artifacts ?? []).combo);
    if (isCrit) gain *= critMult(s);
    set((st) => ({
      dust: st.dust + gain,
      totalEarned: st.totalEarned + gain,
      totalEarnedRun: st.totalEarnedRun + gain,
      totalClicks: st.totalClicks + 1,
      combo,
      lastClickAt: now,
      stats: {
        ...st.stats,
        crits: isCrit ? st.stats.crits + 1 : st.stats.crits,
        maxCombo: Math.max(st.stats.maxCombo, combo),
      },
    }));
    get().checkAchievements();
    schedulePersist();
    return { gain, crit: isCrit };
  },

  buyBuilding: (id, amount = 1) => {
    if (amount <= 0) return;
    const def = getUpgrade(id);
    if (!def || def.kind !== 'building') return;
    const s = get();
    const count = s.buildings[id] ?? 0;
    const cost = bulkCost(def, count, amount);
    if (s.dust < cost) return;
    set((st) => ({
      dust: st.dust - cost,
      buildings: { ...st.buildings, [id]: count + amount },
    }));
    get().checkAchievements();
    schedulePersist();
  },

  buyClickUpgrade: (id, amount = 1) => {
    if (amount <= 0) return;
    const def = getUpgrade(id);
    if (!def || def.kind !== 'click') return;
    const s = get();
    const count = s.clickUpgrades[id] ?? 0;
    const cost = bulkCost(def, count, amount);
    if (s.dust < cost) return;
    set((st) => ({
      dust: st.dust - cost,
      clickUpgrades: { ...st.clickUpgrades, [id]: count + amount },
    }));
    schedulePersist();
  },

  buyLab: (id) => {
    const def = LAB_UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const s = get();
    const lvl = s.lab[id] ?? 0;
    if (lvl >= def.maxLevel) return;
    const cost = labCost(def, lvl);
    if (s.kernels < cost) return;
    set((st) => ({
      kernels: st.kernels - cost,
      lab: { ...st.lab, [id]: lvl + 1 },
    }));
    get().checkAchievements();
    schedulePersist();
  },

  buySkin: (id) => {
    const def = SKINS.find((s) => s.id === id);
    if (!def) return false;
    const s = get();
    if (s.ownedSkins.includes(id)) return false;
    if (def.price.currency === 'dust') {
      if (s.dust < def.price.amount) return false;
      set((st) => ({
        dust: st.dust - def.price.amount,
        ownedSkins: [...st.ownedSkins, id],
        skin: id,
      }));
    } else {
      if (s.kernels < def.price.amount) return false;
      set((st) => ({
        kernels: st.kernels - def.price.amount,
        ownedSkins: [...st.ownedSkins, id],
        skin: id,
      }));
    }
    get().checkAchievements();
    schedulePersist();
    return true;
  },

  equipSkin: (id) => {
    const s = get();
    if (!s.ownedSkins.includes(id)) return;
    set({ skin: id });
    schedulePersist();
  },

  catchComet: () => {
    const s = get();
    const now = Date.now();
    const type = rollCometType();
    let toast: CometToast;
    if (type === 'lucky') {
      const gain = Math.max(
        perSecond(s, now) * 90,
        clickPower(s, now) * 30,
        100,
      );
      set((st) => ({
        dust: st.dust + gain,
        totalEarned: st.totalEarned + gain,
        totalEarnedRun: st.totalEarnedRun + gain,
        stats: { ...st.stats, cometsCaught: st.stats.cometsCaught + 1 },
      }));
      toast = { icon: '🍀', title: 'Комета поймана!', text: `+${formatNumber(gain)} пыли` };
    } else if (type === 'frenzy') {
      const durMs = (30 + 10 * (s.lab['frenzy'] ?? 0)) * 1000;
      set((st) => ({
        frenzyUntil: Math.max(st.frenzyUntil, now) + durMs,
        stats: { ...st.stats, cometsCaught: st.stats.cometsCaught + 1 },
      }));
      const frenzyPower = FRENZY_MULT * (1 + artifactBonuses(s.artifacts ?? []).frenzy);
      toast = {
        icon: '🔥',
        title: 'Исступление!',
        text: `Клик ×${frenzyPower.toFixed(2).replace('.', ',')} на ${Math.round(durMs / 1000)} с`,
      };
    } else {
      set((st) => ({
        overdriveUntil: Math.max(st.overdriveUntil, now) + OVERDRIVE_MS,
        stats: { ...st.stats, cometsCaught: st.stats.cometsCaught + 1 },
      }));
      toast = { icon: '⚡', title: 'Сверхразгон!', text: `Ферма ×${OVERDRIVE_MULT} на ${OVERDRIVE_MS / 1000} с` };
    }
    set({ cometToast: toast });
    if (Math.random() < ARTIFACT_COMET_CHANCE) {
      const found = rollArtifact(s.artifacts);
      if (found) {
        set((st) => ({
          artifacts: [...st.artifacts, found.id],
          artifactToast: found,
        }));
      }
    }
    get().checkAchievements();
    schedulePersist();
  },

  tick: (dtMs) => {
    const s = get();
    const ps = perSecond(s);
    const autoRate = s.lab['autoclick'] ?? 0;
    const autoGain = autoRate > 0 ? clickPower(s) * autoRate * (dtMs / 1000) : 0;
    const gain = ps * (dtMs / 1000) + autoGain;
    set((st) => ({
      dust: st.dust + gain,
      totalEarned: st.totalEarned + gain,
      totalEarnedRun: st.totalEarnedRun + gain,
      stats: {
        ...st.stats,
        playtimeMs: st.stats.playtimeMs + dtMs,
        bestPs: Math.max(st.stats.bestPs, ps + (autoRate > 0 ? clickPower(s) * autoRate : 0)),
      },
    }));
    get().checkAchievements();
  },

  prestige: () => {
    const s = get();
    const gain = prestigeGain(s.totalEarnedRun);
    if (gain < 1) return 0;
    const seedLvl = s.lab['seed'] ?? 0;
    const startDust = seedLvl > 0 ? 10 ** (2 + seedLvl) : 0;
    set({
      dust: startDust,
      totalEarnedRun: startDust,
      buildings: zeroCounts(),
      clickUpgrades: zeroCounts(),
      kernels: s.kernels + gain,
      prestigeCount: s.prestigeCount + 1,
      frenzyUntil: 0,
      overdriveUntil: 0,
      novaTrigger: s.novaTrigger + 1,
      novaGain: gain,
    });
    if (Math.random() < ARTIFACT_PRESTIGE_CHANCE) {
      const found = rollArtifact(s.artifacts);
      if (found) {
        set((st) => ({
          artifacts: [...st.artifacts, found.id],
          artifactToast: found,
        }));
      }
    }
    get().checkAchievements();
    persist();
    return gain;
  },

  applyOffline: (awayMs) => {
    const s = get();
    const capped = Math.min(awayMs, offlineCapMs(s));
    const gain = perSecond(s) * (capped / 1000) * offlineRate(s);
    if (gain <= 0) return 0;
    set((st) => ({
      dust: st.dust + gain,
      totalEarned: st.totalEarned + gain,
      totalEarnedRun: st.totalEarnedRun + gain,
    }));
    schedulePersist();
    return gain;
  },

  checkAchievements: () => {
    const s = get();
    const stats: AchievementStats = {
      totalClicks: s.totalClicks,
      totalEarned: s.totalEarned,
      dust: s.dust,
      buildings: s.buildings,
      prestigeCount: s.prestigeCount,
      kernels: s.kernels,
      bestPs: s.stats.bestPs,
      cometsCaught: s.stats.cometsCaught,
      crits: s.stats.crits,
      maxCombo: s.stats.maxCombo,
      maxLabLevel: Math.max(0, ...LAB_UPGRADES.map((u) => s.lab[u.id] ?? 0)),
      skinsOwned: s.ownedSkins.length,
      artifacts: s.artifacts.length,
    };
    const newly = ACHIEVEMENTS.filter(
      (a) => !s.unlockedAchievements.includes(a.id) && a.check(stats),
    );
    if (newly.length > 0) {
      set((st) => ({
        unlockedAchievements: [...st.unlockedAchievements, ...newly.map((a) => a.id)],
        newAchievement: newly[newly.length - 1].id,
      }));
    }
  },

  clearNewAchievement: () => set({ newAchievement: null }),

  clearCometToast: () => set({ cometToast: null }),

  clearArtifactToast: () => set({ artifactToast: null }),

  claimDaily: () => {
    const s = get();
    if (!canClaimDaily(s)) return null;
    const reward = dailyRewardPreview(s);
    set((st) => ({
      dust: st.dust + reward.dust,
      totalEarned: st.totalEarned + reward.dust,
      totalEarnedRun: st.totalEarnedRun + reward.dust,
      kernels: st.kernels + reward.kernels,
      dailyStreak: reward.streak,
      lastDailyClaim: dayKey(0),
    }));
    get().checkAchievements();
    persist();
    return reward;
  },

  exportSave: () => JSON.stringify(currentSaveData()),

  importSave: (raw) => {
    const parsed = parseSave(raw.trim());
    if (!parsed) return false;
    set({ ...parsed, newAchievement: null, cometToast: null, artifactToast: null });
    get().checkAchievements();
    persist();
    return true;
  },

  resetAll: () => {
    set({ ...defaultSave(), newAchievement: null, cometToast: null, artifactToast: null });
    persist();
  },
}));