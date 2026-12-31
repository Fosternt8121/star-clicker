import { useMemo } from 'react';
import { prefersReducedMotion } from '../hooks/useHaptic';

interface Star {
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
}

/** Детерминированный псевдослучайный генератор, чтобы звёзды не прыгали между рендерами */
function makeStars(count: number): Star[] {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    size: 1 + rand() * 2.2,
    delay: rand() * 6,
    duration: 2.5 + rand() * 4,
  }));
}

export function StarField() {
  const reduced = prefersReducedMotion();
  const stars = useMemo(() => makeStars(70), []);

  return (
    <div className={`starfield ${reduced ? 'starfield-static' : ''}`} aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="star-dot"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}