import { useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { formatNumber } from '../logic/format';
import { haptic } from '../hooks/useHaptic';
import type { FloatingNumber } from '../types';

const STAR_PATH =
  'M160 18 L199 128 L316 129 L222 199 L257 311 L160 243 L63 311 L98 199 L4 129 L121 128 Z';

export function StarButton() {
  const [floats, setFloats] = useState<FloatingNumber[]>([]);
  const idRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    const gain = useGameStore.getState().click();
    haptic(10);

    const rect = areaRef.current?.getBoundingClientRect();
    const fallbackX = (rect?.width ?? 0) / 2;
    const fallbackY = (rect?.height ?? 0) / 2;
    const x = rect ? e.clientX - rect.left : fallbackX;
    const y = rect ? e.clientY - rect.top : fallbackY;

    const id = ++idRef.current;
    setFloats((f) => [...f.slice(-24), { id, x, y, value: `+${formatNumber(gain)}` }]);
    setTimeout(() => {
      setFloats((f) => f.filter((n) => n.id !== id));
    }, 900);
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
              <stop offset="0" stopColor="#fbbf24" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="star-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fef3c7" />
              <stop offset="0.5" stopColor="#fbbf24" />
              <stop offset="1" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="158" fill="url(#star-glow)" />
          <path
            d={STAR_PATH}
            fill="url(#star-fill)"
            stroke="#fffbeb"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {floats.map((f) => (
        <span
          key={f.id}
          className="float-number"
          style={{ left: f.x, top: f.y }}
          aria-hidden="true"
        >
          {f.value}
        </span>
      ))}
    </div>
  );
}