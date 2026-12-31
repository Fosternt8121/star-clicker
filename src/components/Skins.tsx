import { useGameStore } from '../store/useGameStore';
import { SKINS } from '../logic/skins';
import { formatNumber } from '../logic/format';
import { haptic } from '../hooks/useHaptic';
import { playSound } from '../logic/sound';

const STAR_PATH =
  'M160 18 L199 128 L316 129 L222 199 L257 311 L160 243 L63 311 L98 199 L4 129 L121 128 Z';

function SkinPreview({ colors, id }: { colors: { from: string; mid: string; to: string }; id: string }) {
  return (
    <svg viewBox="0 0 320 320" className="skin-preview" aria-hidden="true">
      <defs>
        <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.from} />
          <stop offset="0.55" stopColor={colors.mid} />
          <stop offset="1" stopColor={colors.to} />
        </linearGradient>
      </defs>
      <path d={STAR_PATH} fill={`url(#sg-${id})`} strokeWidth="10" strokeLinejoin="round" />
    </svg>
  );
}

export function Skins() {
  const dust = useGameStore((s) => s.dust);
  const kernels = useGameStore((s) => s.kernels);
  const owned = useGameStore((s) => s.ownedSkins);
  const current = useGameStore((s) => s.skin);
  const buySkin = useGameStore((s) => s.buySkin);
  const equipSkin = useGameStore((s) => s.equipSkin);

  return (
    <div className="skins">
      <div className="skins-grid">
        {SKINS.map((skin) => {
          const isOwned = owned.includes(skin.id);
          const isCurrent = current === skin.id;
          const currency = skin.price.currency === 'dust' ? dust : kernels;
          const affordable = currency >= skin.price.amount;
          return (
            <div
              key={skin.id}
              className={`skin-card ${isCurrent ? 'skin-card-current' : ''} ${
                !isOwned && !affordable ? 'card-disabled' : ''
              }`}
            >
              <SkinPreview colors={skin.colors} id={skin.id} />
              <div className="skin-name">{skin.name}</div>
              <div className="skin-desc">{skin.desc}</div>
              {isCurrent ? (
                <button type="button" className="btn btn-equipped" disabled>
                  Надета
                </button>
              ) : isOwned ? (
                <button
                  type="button"
                  className="btn btn-buy"
                  onClick={() => {
                    haptic(10);
                    playSound('buy');
                    equipSkin(skin.id);
                  }}
                >
                  <span className="btn-buy-cost">Надеть</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-buy"
                  disabled={!affordable}
                  onClick={() => {
                    haptic(10);
                    playSound('buy');
                    buySkin(skin.id);
                  }}
                >
                  <span className="btn-buy-cost">
                    {formatNumber(skin.price.amount)}{' '}
                    {skin.price.currency === 'dust' ? '✨' : '💥'}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}