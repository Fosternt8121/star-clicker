import { useGameStore } from '../store/useGameStore';
import { ACHIEVEMENTS } from '../logic/achievements';

export function AchievementsPanel() {
  const unlocked = useGameStore((s) => s.unlockedAchievements);

  return (
    <div className="achievements">
      <div className="achievements-grid">
        {ACHIEVEMENTS.map((a) => {
          const isUnlocked = unlocked.includes(a.id);
          return (
            <div
              key={a.id}
              className={`achievement ${isUnlocked ? 'achievement-unlocked' : 'achievement-locked'}`}
            >
              <span className="achievement-icon" aria-hidden="true">
                {isUnlocked ? a.icon : '🔒'}
              </span>
              <div className="achievement-name">{a.name}</div>
              <div className="achievement-desc">{a.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}