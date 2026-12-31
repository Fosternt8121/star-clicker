import { useEffect, useMemo } from 'react';
import { haptic } from '../hooks/useHaptic';

interface SupernovaOverlayProps {
  gain: number;
  onDone: () => void;
}

interface BurstParticle {
  id: number;
  angle: number;
  dist: number;
  size: number;
  delay: number;
  color: string;
}

const COLORS = ['#fde68a', '#fbbf24', '#f59e0b', '#fff7ed', '#a78bfa', '#c4b5fd', '#60a5fa'];

/** Полноэкранная анимация взрыва звезды при престиже */
export function SupernovaOverlay({ gain, onDone }: SupernovaOverlayProps) {
  const particles = useMemo<BurstParticle[]>(() => {
    const arr: BurstParticle[] = [];
    for (let i = 0; i < 46; i += 1) {
      arr.push({
        id: i,
        angle: (i / 46) * Math.PI * 2 + Math.random() * 0.5,
        dist: 120 + Math.random() * 220,
        size: 4 + Math.random() * 9,
        delay: Math.random() * 0.12,
        color: COLORS[i % COLORS.length],
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    haptic([30, 60, 30, 80, 60]);
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="supernova" role="status" aria-live="assertive" onClick={onDone}>
      <div className="supernova-scrim" />
      <div className="supernova-flash" />

      {/* центральное ядро: сжимается, затем взрывается */}
      <div className="supernova-core">
        <svg viewBox="0 0 320 320" className="supernova-star" aria-hidden="true">
          <defs>
            <radialGradient id="nova-fill" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.45" stopColor="#fde68a" />
              <stop offset="1" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <path
            d="M160 18 L199 128 L316 129 L222 199 L257 311 L160 243 L63 311 L98 199 L4 129 L121 128 Z"
            fill="url(#nova-fill)"
          />
        </svg>
      </div>

      {/* ударные волны */}
      <span className="supernova-ring supernova-ring-1" aria-hidden="true" />
      <span className="supernova-ring supernova-ring-2" aria-hidden="true" />
      <span className="supernova-ring supernova-ring-3" aria-hidden="true" />

      {/* разлетающиеся частицы */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="supernova-particle"
          style={
            {
              background: p.color,
              width: p.size,
              height: p.size,
              '--dx': `${Math.cos(p.angle) * p.dist}px`,
              '--dy': `${Math.sin(p.angle) * p.dist}px`,
              animationDelay: `${p.delay}s`,
            } as React.CSSProperties
          }
          aria-hidden="true"
        />
      ))}

      <div className="supernova-text">
        <div className="supernova-title">СВЕРХНОВАЯ!</div>
        <div className="supernova-gain">+{gain} 💥 ядер</div>
      </div>
    </div>
  );
}