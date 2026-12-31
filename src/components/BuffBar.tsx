import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { FRENZY_MULT, OVERDRIVE_MULT } from '../logic/comets';
import { artifactBonuses } from '../logic/artifacts';

function fmtLeft(ms: number): string {
  const s = Math.ceil(ms / 1000);
  if (s >= 60) return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return `${s} с`;
}

/** Чипы активных баффов с обратным отсчётом */
export function BuffBar() {
  const frenzyUntil = useGameStore((s) => s.frenzyUntil);
  const overdriveUntil = useGameStore((s) => s.overdriveUntil);
  const artifacts = useGameStore((s) => s.artifacts);
  const [, force] = useState(0);

  useEffect(() => {
    if (frenzyUntil <= Date.now() && overdriveUntil <= Date.now()) return;
    const id = setInterval(() => force((x) => x + 1), 500);
    return () => clearInterval(id);
  }, [frenzyUntil, overdriveUntil]);

  const now = Date.now();
  const chips: { icon: string; label: string; left: number }[] = [];
  if (frenzyUntil > now) {
    const frenzyPower = FRENZY_MULT * (1 + artifactBonuses(artifacts ?? []).frenzy);
    chips.push({
      icon: '🔥',
      label: `Исступление ×${frenzyPower.toFixed(2).replace('.', ',')}`,
      left: frenzyUntil - now,
    });
  }
  if (overdriveUntil > now) {
    chips.push({ icon: '⚡', label: `Сверхразгон ×${OVERDRIVE_MULT}`, left: overdriveUntil - now });
  }
  if (chips.length === 0) return null;

  return (
    <div className="buffs" aria-live="polite">
      {chips.map((c) => (
        <span key={c.label} className="chip chip-buff">
          {c.icon} {c.label} · {fmtLeft(c.left)}
        </span>
      ))}
    </div>
  );
}