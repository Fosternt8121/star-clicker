import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { BUILDINGS, CLICK_UPGRADES, bulkCost } from '../logic/upgrades';
import { UpgradeCard } from './UpgradeCard';

const AMOUNTS = [1, 10, 25] as const;

export function Shop() {
  const [amount, setAmount] = useState<number>(1);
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
              className={`amount-btn ${amount === a ? 'amount-btn-active' : ''}`}
              onClick={() => setAmount(a)}
            >
              ×{a}
            </button>
          ))}
        </div>
      </div>

      <h2 className="shop-section">Улучшения клика</h2>
      <div className="shop-list">
        {CLICK_UPGRADES.map((def) => {
          const count = clickUpgrades[def.id] ?? 0;
          const cost = bulkCost(def, count, amount);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              amount={amount}
              affordable={dust >= cost}
              onBuy={() => buyClickUpgrade(def.id, amount)}
            />
          );
        })}
      </div>

      <h2 className="shop-section">Космическая ферма</h2>
      <div className="shop-list">
        {BUILDINGS.map((def) => {
          const count = buildings[def.id] ?? 0;
          const cost = bulkCost(def, count, amount);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              amount={amount}
              affordable={dust >= cost}
              onBuy={() => buyBuilding(def.id, amount)}
            />
          );
        })}
      </div>
    </div>
  );
}