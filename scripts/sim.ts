/**
 * Симулятор «коплю на следующий тир + докупаю выгодное»:
 * - если накоплено на следующий тир — покупаем его
 * - иначе, если накоплено на лучшую по окупаемости доступную покупку — берём её
 * - иначе копим на цель
 */
import './smoke-stubs';
import { BUILDINGS, upgradeCost } from '../src/logic/upgrades';
import { perSecond, clickPower } from '../src/store/useGameStore';

const CLICKS_PER_SEC = 2;
const MAX_TIME = 24 * 3600;

const state = {
  dust: 0,
  buildings: {} as Record<string, number>,
  clickUpgrades: {} as Record<string, number>,
  kernels: 0,
  lab: {} as Record<string, number>,
  frenzyUntil: 0,
  overdriveUntil: 0,
  unlockedAchievements: [] as string[],
};

function rate(): number {
  return perSecond(state) + clickPower(state) * CLICKS_PER_SEC;
}

function fmt(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}ч ${m}м`;
  return `${m}м`;
}

let time = 0;
let totalEarned = 0;
const firstBuy: Record<string, number> = {};
let target = 0;

while (time < MAX_TIME && target < BUILDINGS.length) {
  const next = BUILDINGS[target];
  const nextCost = upgradeCost(next, state.buildings[next.id] ?? 0);

  // кандидаты на докупку (кроме цели) — по окупаемости
  let bestOther: { id: string; cost: number; ratio: number } | null = null;
  for (let i = 0; i < target; i += 1) {
    const b = BUILDINGS[i];
    const c = state.buildings[b.id] ?? 0;
    const cost = upgradeCost(b, c);
    const ratio = b.power / cost;
    if (!bestOther || ratio > bestOther.ratio) bestOther = { id: b.id, cost, ratio };
  }

  // если накопили на цель — покупаем
  if (state.dust >= nextCost) {
    state.dust -= nextCost;
    const c = state.buildings[next.id] ?? 0;
    state.buildings[next.id] = c + 1;
    if (c === 0) firstBuy[next.id] = time;
    target += 1;
    continue;
  }

  // докупаем выгодное, если его цена <= 25% от цели
  if (bestOther && bestOther.cost <= nextCost * 0.25 && state.dust >= bestOther.cost) {
    state.dust -= bestOther.cost;
    state.buildings[bestOther.id] = (state.buildings[bestOther.id] ?? 0) + 1;
    continue;
  }

  // копим: до цели или до докупки, что ближе
  const r = rate();
  const needTarget = nextCost - state.dust;
  const needOther =
    bestOther && bestOther.cost <= nextCost * 0.25
      ? bestOther.cost - state.dust
      : Infinity;
  const waitDust = Math.min(needTarget, needOther);
  const dt = Math.max(0, waitDust) / r;
  totalEarned += r * dt;
  state.dust += r * dt;
  time += dt;
  if (dt === 0) break;
}

console.log('=== Время до первого экземпляра каждого здания ===');
for (const b of BUILDINGS) {
  console.log(
    `${b.icon} ${b.name.padEnd(22)} ${firstBuy[b.id] !== undefined ? fmt(firstBuy[b.id]) : 'не куплено'}`,
  );
}
console.log(
  `\nДо конца цепочки: ${fmt(time)}, totalEarned=${totalEarned.toExponential(2)}, rate=${rate().toExponential(2)}/сек`,
);
const kernels = Math.floor(Math.sqrt(totalEarned / 1_000_000));
console.log(`Престиж после цепочки: ${kernels} ядер (+${kernels * 10}% к доходу)`);