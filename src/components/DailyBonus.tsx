import { useGameStore, dailyRewardPreview } from '../store/useGameStore';
import { formatNumber } from '../logic/format';
import { haptic } from '../hooks/useHaptic';
import { playSound } from '../logic/sound';

export function DailyBonus({ onClose }: { onClose: () => void }) {
  const state = useGameStore();
  const reward = dailyRewardPreview(state);

  const claim = () => {
    const got = useGameStore.getState().claimDaily();
    if (got) {
      haptic([12, 20, 12]);
      playSound('achievement');
    }
    onClose();
  };

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon">🎁</div>
        <h2>Ежедневный бонус</h2>
        <p>
          День <strong className="gold">{reward.streak}</strong> подряд!{' '}
          {reward.streak > 1 ? 'Стрик продолжается — награда растёт.' : 'Заходи каждый день, чтобы растить награду.'}
        </p>
        <div className="daily-reward">
          <span className="daily-reward-item">✨ {formatNumber(reward.dust)} пыли</span>
          {reward.kernels > 0 && (
            <span className="daily-reward-item daily-reward-core">
              💥 +{reward.kernels} ядро сверхновой
            </span>
          )}
        </div>
        <p className="daily-hint">
          На 7-й день стрика — ядро сверхновой. Пропустишь день — стрик сгорит.
        </p>
        <button type="button" className="btn btn-primary" onClick={claim}>
          Забрать
        </button>
      </div>
    </div>
  );
}