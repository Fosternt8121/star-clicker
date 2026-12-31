import { useGameStore, perSecond, ACHIEVEMENT_BONUS } from '../store/useGameStore';
import { formatNumber, formatRate, formatDuration } from '../logic/format';
import { ACHIEVEMENTS } from '../logic/achievements';
import { SKINS } from '../logic/skins';
import { LAB_UPGRADES } from '../logic/lab';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-row">
      <span className="stat-row-label">{label}</span>
      <span className="stat-row-value">{value}</span>
    </div>
  );
}

export function StatsPanel() {
  const s = useGameStore();

  const maxLab = Math.max(0, ...LAB_UPGRADES.map((u) => s.lab[u.id] ?? 0));

  return (
    <div className="stats-panel">
      <section className="stats-block">
        <h3 className="stats-block-title">Забег</h3>
        <Row label="Пыль сейчас" value={formatNumber(s.dust)} />
        <Row label="Заработано за забег" value={formatNumber(s.totalEarnedRun)} />
        <Row label="Скорость" value={`${formatRate(perSecond(s))}/сек`} />
        <Row label="Лучшая скорость" value={`${formatRate(s.stats.bestPs)}/сек`} />
      </section>

      <section className="stats-block">
        <h3 className="stats-block-title">Всё время</h3>
        <Row label="Заработано пыли" value={formatNumber(s.totalEarned)} />
        <Row label="Кликов" value={formatNumber(s.totalClicks)} />
        <Row label="Критических кликов" value={formatNumber(s.stats.crits)} />
        <Row label="Макс. комбо" value={formatNumber(s.stats.maxCombo)} />
        <Row label="Комет поймано" value={formatNumber(s.stats.cometsCaught)} />
        <Row label="Время в игре" value={formatDuration(s.stats.playtimeMs)} />
      </section>

      <section className="stats-block">
        <h3 className="stats-block-title">Прогресс</h3>
        <Row label="Сверхновых совершено" value={formatNumber(s.prestigeCount)} />
        <Row label="Ядер сверхновых" value={formatNumber(s.kernels)} />
        <Row label="Макс. уровень в лабе" value={`${maxLab}`} />
        <Row
          label="Достижения"
          value={`${s.unlockedAchievements.length}/${ACHIEVEMENTS.length}`}
        />
        <Row
          label="Бонус от достижений"
          value={`+${Math.round(s.unlockedAchievements.length * ACHIEVEMENT_BONUS * 100)}% к доходу`}
        />
        <Row label="Скины" value={`${s.ownedSkins.length}/${SKINS.length}`} />
      </section>
    </div>
  );
}