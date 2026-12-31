import { create } from 'zustand';
import {
  BUILDINGS,
  CLICK_UPGRADES,
  upgradeCost,
  kernelMultiplier,
  prestigeGain,
  getUpgrade,
} from '../logic/upgrades';
import { ACHIEVEMENTS } from '../logic/achievements';
import type { AchievementStats } from '../types';

const SAVE_KEY = 'star-clicker-save-v1';

/** Максимум времени, за который начисляется офлайн-доход */
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000; // 8 часов
/** Офлайн-доход идёт на половинной скорости */
export const OFFLINE_RATE = 0.5;
/** Меньше этой отлучки — не показываем окно «с возвращением» */
export const MIN_OFFLINE_MS = 60_000;

interface SaveData {
  dust: number;
  totalEarned: number;
  totalEarnedRun: number;
  totalClicks: number;
  buildings: Record<string, number>;
  clickUpgrades: Record<string, number>;
  kernels: number;
  prestigeCount: number;
  unlockedAchievements: string[];
  lastSeen: number;
}

function zeroCounts(): Record<string, number> {
  const r: Record<string, number> = {};
  for (const u of [...BUILDINGS, ...CLICK_UPGRADES]) r[u.id] = 0;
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
    kernels: 0,
    prestigeCount: 0,
    unlockedAchievements: [],
    lastSeen: Date.now(),
  };
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    return {
      ...base,
      ...parsed,
      buildings: { ...base.buildings, ...(parsed.buildings ?? {}) },
      clickUpgrades: { ...base.clickUpgrades, ...(parsed.clickUpgrades ?? {}) },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return defaultSave();
  }
}

function persist(): void {
  const s = useGameStore.getState();
  const data: SaveData = {
    dust: s.dust,
    totalEarned: s.totalEarned,
    totalEarnedRun: s.totalEarnedRun,
    totalClicks: s.totalClicks,
    buildings: s.buildings,
    clickUpgrades: s.clickUpgrades,
    kernels: s.kernels,
    prestigeCount: s.prestigeCount,
    unlockedAchievements: s.unlockedAchievements,
    lastSeen: Date.now(),
  };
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

/** Сила клика: база 1 + улучшения, всё умножается на множитель ядер */
export function clickPower(s: Pick<GameState, 'clickUpgrades' | 'kernels'>): number {
  let base = 1;
  for (const u of CLICK_UPGRADES) base += u.power * (s.clickUpgrades[u.id] ?? 0);
  return base * kernelMultiplier(s.kernels);
}

/** Пыль в секунду от зданий с множителем ядер */
export function perSecond(s: Pick<GameState, 'buildings' | 'kernels'>): number {
  let sum = 0;
  for (const b of BUILDINGS) sum += b.power * (s.buildings[b.id] ?? 0);
  return sum * kernelMultiplier(s.kernels);
}

export interface GameState extends SaveData {
  /** только что открытое достижение — для тоста */
  newAchievement: string | null;
  click: () => number;
  buyBuilding: (id: string) => void;
  buyClickUpgrade: (id: string) => void;
  tick: (dtMs: number) => void;
  prestige: () => number;
  applyOffline: (awayMs: number) => number;
  checkAchievements: () => void;
  clearNewAchievement: () => void;
  resetAll: () => void;
}

export const useGameStore = create<GameState>()((set, get) => ({
  ...loadSave(),
  newAchievement: null,

  click: () => {
    const gain = clickPower(get());
    set((st) => ({
      dust: st.dust + gain,
      totalEarned: st.totalEarned + gain,
      totalEarnedRun: st.totalEarnedRun + gain,
      totalClicks: st.totalClicks + 1,
    }));
    get().checkAchievements();
    schedulePersist();
    return gain;
  },

  buyBuilding: (id) => {
    const def = getUpgrade(id);
    if (!def || def.kind !== 'building') return;
    const s = get();
    const count = s.buildings[id] ?? 0;
    const cost = upgradeCost(def, count);
    if (s.dust < cost) return;
    set((st) => ({
      dust: st.dust - cost,
      buildings: { ...st.buildings, [id]: count + 1 },
    }));
    get().checkAchievements();
    schedulePersist();
  },

  buyClickUpgrade: (id) => {
    const def = getUpgrade(id);
    if (!def || def.kind !== 'click') return;
    const s = get();
    const count = s.clickUpgrades[id] ?? 0;
    const cost = upgradeCost(def, count);
    if (s.dust < cost) return;
    set((st) => ({
      dust: st.dust - cost,
      clickUpgrades: { ...st.clickUpgrades, [id]: count + 1 },
    }));
    schedulePersist();
  },

  tick: (dtMs) => {
    const gain = perSecond(get()) * (dtMs / 1000);
    if (gain <= 0) return;
    set((st) => ({
      dust: st.dust + gain,
      totalEarned: st.totalEarned + gain,
      totalEarnedRun: st.totalEarnedRun + gain,
    }));
    get().checkAchievements();
  },

  prestige: () => {
    const s = get();
    const gain = prestigeGain(s.totalEarnedRun);
    if (gain < 1) return 0;
    set({
      dust: 0,
      totalEarnedRun: 0,
      buildings: zeroCounts(),
      clickUpgrades: zeroCounts(),
      kernels: s.kernels + gain,
      prestigeCount: s.prestigeCount + 1,
    });
    get().checkAchievements();
    persist();
    return gain;
  },

  applyOffline: (awayMs) => {
    const capped = Math.min(awayMs, OFFLINE_CAP_MS);
    const gain = perSecond(get()) * (capped / 1000) * OFFLINE_RATE;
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

  resetAll: () => {
    set({ ...defaultSave(), newAchievement: null });
    persist();
  },
}));