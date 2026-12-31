import { useGameStore, perSecond, clickPower } from '../store/useGameStore';
import { formatNumber, formatRate } from '../logic/format';

export function StatsHeader() {
  const dust = useGameStore((s) => s.dust);
  const kernels = useGameStore((s) => s.kernels);
  const buildings = useGameStore((s) => s.buildings);
  const clickUpgrades = useGameStore((s) => s.clickUpgrades);

  const ps = perSecond({ buildings, kernels });
  const cp = clickPower({ clickUpgrades, kernels });

  return (
    <section className="stats" aria-label="Статистика">
      <div className="stats-dust">
        <span className="stats-dust-value">{formatNumber(dust)}</span>
        <span className="stats-dust-label">звёздной пыли</span>
      </div>
      <div className="stats-chips">
        <span className="chip">⚡ {formatRate(ps)}/сек</span>
        <span className="chip">👆 +{formatNumber(cp)}/клик</span>
        {kernels > 0 && (
          <span className="chip chip-gold">
            💥 {kernels} ядер · +{kernels * 10}%
          </span>
        )}
      </div>
    </section>
  );
}