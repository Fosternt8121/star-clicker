import type { UpgradeDef } from '../types';
import { formatNumber, formatRate } from '../logic/format';
import { haptic } from '../hooks/useHaptic';

interface UpgradeCardProps {
  def: UpgradeDef;
  count: number;
  cost: number;
  affordable: boolean;
  onBuy: () => void;
}

export function UpgradeCard({ def, count, cost, affordable, onBuy }: UpgradeCardProps) {
  const effect =
    def.kind === 'building'
      ? `+${formatRate(def.power)}/сек${count > 0 ? ` · всего ${formatRate(def.power * count)}/сек` : ''}`
      : `+${def.power} к силе клика`;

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
        <div className="card-effect">{effect}</div>
      </div>
      <button
        type="button"
        className="btn btn-buy"
        disabled={!affordable}
        onClick={() => {
          haptic(12);
          onBuy();
        }}
      >
        <span className="btn-buy-cost">{formatNumber(cost)}</span>
        <span className="btn-buy-unit">пыли</span>
      </button>
    </article>
  );
}