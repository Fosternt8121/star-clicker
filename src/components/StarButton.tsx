import { useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getSkin } from '../logic/skins';
import { formatNumber } from '../logic/format';
import { haptic } from '../hooks/useHaptic';
import type { FloatingNumber, Particle } from '../types';

const STAR_PATH =
  'M160 18 L199 128 L316 129 L222 199 L257 311 L160 243 L63 311 L98 199 L4 129 L121 128 Z';

const PARTICLE_COLORS = ['#fde68a', '#fbbf24', '#fff7ed', '#f59e0b'];

export function StarButton() {
  const [floats, setFloats] = useState<FloatingNumber[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const idRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const skinId = useGameStore((s) => s.skin);
  const skin = getSkin(skinId);

  const onPointerDown = (e: React.PointerEvent) => {
    const res = useGameStore.getState().click();
    haptic(res.crit ? [14, 24, 14] : 10);

    const rect = areaRef.current?.getBoundingClientRect();
    const fallbackX = (rect?.width ?? 0) / 2;
    const fallbackY = (rect?.height ?? 0) / 2;
    const x = rect ? e.clientX - rect.left : fallbackX;
    const y = rect ? e.clientY - rect.top : fallbackY;

    const id = ++idRef.current;
    setFloats((f) => [
      ...f.slice(-24),
      { id, x, y, value: `+${formatNumber(res.gain)}`, crit: res.crit },
    ]);
    setTimeout(() => setFloats((f) => f.filter((n) => n.id !== id)), 900);

    if (res.crit) {
      const burst: Particle[] = Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 50 + Math.random() * 60;
        return {
          id: 1000 + id * 100 + i,
          x,
          y,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
        };
      });
      setParticles((p) => [...p.slice(-40), ...burst]);
      setTimeout(
        () => setParticles((p) => p.filter((n) => n.id < 1000 + id * 100 || n.id >= 1000 + (id + 1) * 100)),
        700,
      );
    }
  };

  return (
    <div className="clicker-area" ref={areaRef}>
      <button
        type="button"
        className="star-btn"
        onPointerDown={onPointerDown}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Кликнуть по звезде и добыть звёздную пыль"
      >
        <svg viewBox="0 0 320 320" className="star-svg" aria-hidden="true">
          <defs>
            <radialGradient id="star-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={skin.colors.mid} stopOpacity="0.55" />
              <stop offset="1" stopColor={skin.colors.mid} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="star-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={skin.colors.from} />
              <stop offset="0.55" stopColor={skin.colors.mid} />
              <stop offset="1" stopColor={skin.colors.to} />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="158" fill="url(#star-glow)" />
          <path
            d={STAR_PATH}
            fill="url(#star-fill)"
            stroke={skin.colors.stroke}
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {floats.map((f) => (
        <span
          key={f.id}
          className={`float-number ${f.crit ? 'float-crit' : ''}`}
          style={{ left: f.x, top: f.y }}
          aria-hidden="true"
        >
          {f.crit && '✦ КРИТ '}
          {f.value}
        </span>
      ))}

      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={
            {
              left: p.x,
              top: p.y,
              background: p.color,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
            } as React.CSSProperties
          }
          aria-hidden="true"
        />
      ))}
    </div>
  );
}