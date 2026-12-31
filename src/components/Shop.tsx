import { useGameStore } from '../store/useGameStore';
import { BUILDINGS, CLICK_UPGRADES, upgradeCost } from '../logic/upgrades';
import { UpgradeCard } from './UpgradeCard';

export function Shop() {
  const dust = useGameStore((s) => s.dust);
  const buildings = useGameStore((s) => s.buildings);
  const clickUpgrades = useGameStore((s) => s.clickUpgrades);
  const buyBuilding = useGameStore((s) => s.buyBuilding);
  const buyClickUpgrade = useGameStore((s) => s.buyClickUpgrade);

  return (
    <div className="shop">
      <h2 className="shop-section">Улучшения клика</h2>
      <div className="shop-list">
        {CLICK_UPGRADES.map((def) => {
          const count = clickUpgrades[def.id] ?? 0;
          const cost = upgradeCost(def, count);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              affordable={dust >= cost}
              onBuy={() => buyClickUpgrade(def.id)}
            />
          );
        })}
      </div>

      <h2 className="shop-section">Космическая ферма</h2>
      <div className="shop-list">
        {BUILDINGS.map((def) => {
          const count = buildings[def.id] ?? 0;
          const cost = upgradeCost(def, count);
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              count={count}
              cost={cost}
              affordable={dust >= cost}
              onBuy={() => buyBuilding(def.id)}
            />
          );
        })}
      </div>
    </div>
  );
}