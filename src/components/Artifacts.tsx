import { useGameStore } from '../store/useGameStore';
import { ARTIFACTS, RARITY_META, artifactBonuses } from '../logic/artifacts';
import { COMBO_BONUS } from '../store/useGameStore';

export function Artifacts() {
  const owned = useGameStore((s) => s.artifacts);
  const bonuses = artifactBonuses(owned);

  return (
    <div className="artifacts">
      <div className="artifacts-summary">
        <div className="artifacts-count">
          Найдено <strong className="gold">{owned.length}</strong> из {ARTIFACTS.length}
        </div>
        <div className="artifacts-bonuses">
          {bonuses.click > 0 && (
            <span className="chip chip-gold">+{Math.round(bonuses.click * 100)}% клик</span>
          )}
          {bonuses.buildings > 0 && (
            <span className="chip chip-mint">
              +{Math.round(bonuses.buildings * 100)}% здания
            </span>
          )}
          {bonuses.crit > 0 && (
            <span className="chip chip-buff">
              +{Math.round(bonuses.crit * 100)}% крит
            </span>
          )}
          {bonuses.offline > 0 && (
            <span className="chip chip-gold">
              +{Math.round(bonuses.offline * 100)}% офлайн
            </span>
          )}
          {bonuses.combo > 0 && (
            <span className="chip chip-combo">
              +{Math.round((bonuses.combo / COMBO_BONUS) * 100)}% комбо
            </span>
          )}
          {bonuses.frenzy > 0 && (
            <span className="chip chip-buff">
              +{Math.round(bonuses.frenzy * 100)}% исступление
            </span>
          )}
          {owned.length === 0 && (
            <span className="artifacts-hint">
              Ловите кометы и совершайте престиж, чтобы найти реликвии
            </span>
          )}
        </div>
      </div>

      <div className="artifacts-grid">
        {ARTIFACTS.map((a) => {
          const has = owned.includes(a.id);
          const meta = RARITY_META[a.rarity];
          return (
            <div
              key={a.id}
              className={`artifact-card artifact-${a.rarity} ${has ? 'artifact-owned' : 'artifact-locked'}`}
            >
              <div className="artifact-icon">{has ? a.icon : '❔'}</div>
              <div className="artifact-name">{a.name}</div>
              <div className="artifact-rarity" style={{ color: meta.color }}>
                {meta.label}
              </div>
              <div className="artifact-desc">{a.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}