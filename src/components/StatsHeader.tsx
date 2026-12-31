import { useGameStore, perSecond, clickPower, comboMult, ACHIEVEMENT_BONUS } from '../store/useGameStore';
import { artifactBonuses } from '../logic/artifacts';
import { formatNumber, formatRate } from '../logic/format';

export function StatsHeader() {
  const dust = useGameStore((s) => s.dust);
  const kernels = useGameStore((s) => s.kernels);
  const unlockedCount = useGameStore((s) => s.unlockedAchievements.length);
  const autoRate = useGameStore((s) => s.lab['autoclick'] ?? 0);
  const combo = useGameStore((s) => s.combo);
  const state = useGameStore();

  const ps = perSecond(state);
  const cp = clickPower(state);

  return (
    <section className="stats" aria-label="Статистика">
      <div className="stats-dust">
        <span className="stats-dust-value">{formatNumber(dust)}</span>
        <span className="stats-dust-label">звёздной пыли</span>
      </div>
      <div className="stats-chips">
        <span className="chip">⚡ {formatRate(ps)}/сек</span>
        <span className="chip">👆 +{formatNumber(cp)}/клик</span>
        {combo >= 3 && (
          <span className="chip chip-combo">
            🔥 ×{comboMult(combo, artifactBonuses(state.artifacts ?? []).combo).toFixed(2).replace('.', ',')} комбо ({combo})
          </span>
        )}
        {autoRate > 0 && (
          <span className="chip">🦾 {autoRate} авто/сек</span>
        )}
        {kernels > 0 && (
          <span className="chip chip-gold">
            💥 {kernels} ядер · +{kernels * 10}%
          </span>
        )}
        {unlockedCount > 0 && (
          <span className="chip chip-mint">
            🏆 +{Math.round(unlockedCount * ACHIEVEMENT_BONUS * 100)}%
          </span>
        )}
      </div>
    </section>
  );
}