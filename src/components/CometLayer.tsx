import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { COMET_BASE_INTERVAL_MS, COMET_LIFETIME_MS } from '../logic/comets';
import { haptic } from '../hooks/useHaptic';
import { playSound } from '../logic/sound';

interface CometState {
  id: number;
  topPct: number;
  durationS: number;
}

/** Комета летит через экран; пока не поймана — исчезает через COMET_LIFETIME_MS */
export function CometLayer() {
  const [comet, setComet] = useState<CometState | null>(null);
  const cometLab = useGameStore((s) => s.lab['comet'] ?? 0);
  const labRef = useRef(cometLab);
  labRef.current = cometLab;

  useEffect(() => {
    let spawnTimer: ReturnType<typeof setTimeout> | undefined;
    let lifeTimer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      const mult = 0.87 ** labRef.current;
      const delay = COMET_BASE_INTERVAL_MS * mult * (0.7 + Math.random() * 0.6);
      spawnTimer = setTimeout(() => {
        setComet({
          id: Date.now(),
          topPct: 8 + Math.random() * 55,
          durationS: (COMET_LIFETIME_MS / 1000) * 0.95,
        });
        lifeTimer = setTimeout(() => setComet(null), COMET_LIFETIME_MS);
        schedule();
      }, delay);
    };
    schedule();

    return () => {
      if (spawnTimer !== undefined) clearTimeout(spawnTimer);
      if (lifeTimer !== undefined) clearTimeout(lifeTimer);
    };
  }, []);

  if (!comet) return null;

  return (
    <button
      key={comet.id}
      type="button"
      className="comet"
      style={{ top: `${comet.topPct}%`, animationDuration: `${comet.durationS}s` }}
      aria-label="Поймать комету!"
      onClick={() => {
        haptic([12, 20, 12]);
        playSound('comet');
        setComet(null);
        useGameStore.getState().catchComet();
      }}
    >
      <span className="comet-tail" aria-hidden="true" />
      <span className="comet-head" aria-hidden="true">☄️</span>
    </button>
  );
}