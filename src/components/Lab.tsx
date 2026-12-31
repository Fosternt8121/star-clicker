import { useGameStore } from '../store/useGameStore';
import { LAB_UPGRADES, labCost } from '../logic/lab';
import { playSound } from '../logic/sound';

export function Lab() {
  const kernels = useGameStore((s) => s.kernels);
  const lab = useGameStore((s) => s.lab);
  const buyLab = useGameStore((s) => s.buyLab);

  return (
    <div className="lab">
      <div className="lab-balance">
        💥 Ядер сверхновых: <strong className="gold">{kernels}</strong>
        <span className="lab-balance-hint">даются за престиж · не сгорают при сбросе забега</span>
      </div>
      <div className="lab-list">
        {LAB_UPGRADES.map((def) => {
          const lvl = lab[def.id] ?? 0;
          const maxed = lvl >= def.maxLevel;
          const cost = maxed ? 0 : labCost(def, lvl);
          const affordable = !maxed && kernels >= cost;
          return (
            <article key={def.id} className={`card ${affordable ? '' : 'card-disabled'}`}>
              <div className="card-icon" aria-hidden="true">{def.icon}</div>
              <div className="card-body">
                <div className="card-name">
                  {def.name}
                  <span className="card-count">
                    {lvl}/{def.maxLevel}
                  </span>
                </div>
                <div className="card-desc">{def.desc}</div>
                <div className="card-effect">
                  {def.effect(lvl)}
                  {!maxed && <span className="card-next"> → {def.effect(lvl + 1)}</span>}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-buy btn-core"
                disabled={!affordable}
                onClick={() => { playSound('buy'); buyLab(def.id); }}
              >
                {maxed ? (
                  <span className="btn-buy-cost">Макс</span>
                ) : (
                  <>
                    <span className="btn-buy-cost">{cost} 💥</span>
                    <span className="btn-buy-unit">ядер</span>
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}