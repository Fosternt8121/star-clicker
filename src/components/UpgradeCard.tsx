import type { UpgradeDef } from '../types';
import { formatNumber, formatRate } from '../logic/format';
import { MILESTONE_EVERY, nextMilestoneIn } from '../logic/upgrades';
import { haptic } from '../hooks/useHaptic';
import { playSound } from '../logic/sound';

interface UpgradeCardProps {
  def: UpgradeDef;
  count: number;
  cost: number;
  amount?: number;
  affordable: boolean;
  onBuy: () => void;
}

export function UpgradeCard({
  def,
  count,
  cost,
  amount = 1,
  affordable,
  onBuy,
}: UpgradeCardProps) {
  const effect =
    def.kind === 'building'
      ? `+${formatRate(def.power)}/сек${count > 0 ? ` · всего ${formatRate(def.power * count * 2 ** Math.floor(count / MILESTONE_EVERY))}/сек` : ''}`
      : `+${def.power} к силе клика`;

  const toMilestone = def.kind === 'building' ? nextMilestoneIn(count) : 0;

  return (
    <article className={`card ${affordable ? '' : 'card-disabled'}`}>
      <div className="card-icon" aria-hidden="true">
        {def.icon}
      </div>
      <div className="card-body">
        <div className="card-name">
          {def.name}
          {count > 0 && <span className="card-count">×{count}</span>}
        </div>
        <div className="card-desc">{def.desc}</div>
        <div className="card-effect">
          {effect}
          {def.kind === 'building' && toMilestone < MILESTONE_EVERY && (
            <span className="card-milestone"> · ×2 через {toMilestone}</span>
          )}
        </div>
      </div>
      <button
        type="button"
        className="btn btn-buy"
        disabled={!affordable}
        onClick={() => {
          haptic(12);
          playSound('buy');
          onBuy();
        }}
      >
        <span className="btn-buy-cost">{formatNumber(cost)}</span>
        <span className="btn-buy-unit">
          {amount > 1 ? `×${amount} пыли` : amount === 0 ? 'не хватает' : 'пыли'}
        </span>
      </button>
    </article>
  );
}