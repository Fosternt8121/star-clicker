import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { BUILDINGS, CLICK_UPGRADES, bulkCost, upgradeCost } from '../logic/upgrades';
import type { UpgradeDef } from '../types';
import { UpgradeCard } from './UpgradeCard';

type BuyMode = number | 'max';
const AMOUNTS: number[] = [1, 10, 25];
/** Предохранитель, чтобы цикл «макс» не ушёл в бесконечность */
const MAX_BULK = 1000;

/** Сколько штук можно купить на dust и во сколько это встанет */
function resolveBulk(
  def: UpgradeDef,
  count: number,
  dust: number,
  mode: BuyMode,
): { amount: number; cost: number } {
  if (mode !== 'max') {
    return { amount: mode, cost: bulkCost(def, count, mode) };
  }
  let amount = 0;
  let cost = 0;
  while (amount < MAX_BULK) {
    const next = upgradeCost(def, count + amount);
    if (cost + next > dust) break;
    cost += next;
    amount += 1;
  }
  return { amount, cost };
}

export function Shop() {
  const [mode, setMode] = useState<BuyMode>(1);
  const dust = useGameStore((s) => s.dust);
  const buildings = useGameStore((s) => s.buildings);
  const clickUpgrades = useGameStore((s) => s.clickUpgrades);
  const buyBuilding = useGameStore((s) => s.buyBuilding);
  const buyClickUpgrade = useGameStore((s) => s.buyClickUpgrade);

  return (
    <div className="shop">
      <div className="shop-toolbar">
        <span className="shop-toolbar-label">Покупать</span>
        <div className="amount-switch" role="group" aria-label="Количество покупки">
          {AMOUNTS.map((a) => (
            <button
              key={a}
              type="button"
              className={`amount-btn ${mode === a ? 'amount-btn-active' : ''}`}
              onClick={() => setMode(a)}
            >
              ×{a}
            </button>
          ))}
          <button
            type="button"
            className={`amount-btn ${mode === 'max' ? 'amount-btn-active' : ''}`}
            onClick={() => setMode('max')}
          >
            Макс
          </button>
        </div>
      </div>

      <h2 className="shop-section">Улучшения клика</h2>
      <div className="shop-list">
        {CLICK_UPGRADES.map((def) => {
          const count = clickUpgrades[def.id] ?? 0;
          const { amount, cost } = resolveBulk(def, count, dust, mode);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              amount={amount}
              affordable={amount > 0 && dust >= cost}
              onBuy={() => buyClickUpgrade(def.id, amount)}
            />
          );
        })}
      </div>

      <h2 className="shop-section">Космическая ферма</h2>
      <div className="shop-list">
        {BUILDINGS.map((def) => {
          const count = buildings[def.id] ?? 0;
          const { amount, cost } = resolveBulk(def, count, dust, mode);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              amount={amount}
              affordable={amount > 0 && dust >= cost}
              onBuy={() => buyBuilding(def.id, amount)}
            />
          );
        })}
      </div>
    </div>
  );
}