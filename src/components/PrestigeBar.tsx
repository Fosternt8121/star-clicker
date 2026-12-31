import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { prestigeGain, PRESTIGE_THRESHOLD } from '../logic/upgrades';
import { formatNumber } from '../logic/format';
import { haptic } from '../hooks/useHaptic';
import { ConfirmModal } from './ConfirmModal';

export function PrestigeBar() {
  const totalEarnedRun = useGameStore((s) => s.totalEarnedRun);
  const kernels = useGameStore((s) => s.kernels);
  const [confirm, setConfirm] = useState(false);

  const gain = prestigeGain(totalEarnedRun);
  const nextThreshold = Math.pow(gain + 1, 2) * PRESTIGE_THRESHOLD;
  const progress = Math.min(1, totalEarnedRun / nextThreshold);

  const doPrestige = () => {
    const got = useGameStore.getState().prestige();
    if (got > 0) haptic([20, 40, 20]);
    setConfirm(false);
  };

  return (
    <section className="prestige">
      <div className="prestige-info">
        <div className="prestige-title">
          💥 Сверхновая
          {gain >= 1 && <span className="prestige-gain">+{gain} ядер</span>}
        </div>
        <div className="prestige-progress" aria-hidden="true">
          <div className="prestige-progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="prestige-hint">
          {gain >= 1
            ? `Престиж обнулит прогресс, но даст ${gain} ядер (каждое: +10% к доходу навсегда).`
            : `До первого ядра: ${formatNumber(Math.max(0, PRESTIGE_THRESHOLD - totalEarnedRun))} пыли за забег.`}
        </div>
      </div>
      <button
        type="button"
        className="btn btn-prestige"
        disabled={gain < 1}
        onClick={() => setConfirm(true)}
      >
        Сверхновая
      </button>

      {confirm && (
        <ConfirmModal
          title={`Совершить сверхновую?`}
          text={`Вы получите ${gain} ядер сверхновых (+${gain * 10}% к доходу навсегда). Пыль, здания и улучшения обнулятся. Ядра сейчас: ${kernels}.`}
          confirmLabel="Взрыв!"
          onCancel={() => setConfirm(false)}
          onConfirm={doPrestige}
        />
      )}
    </section>
  );
}