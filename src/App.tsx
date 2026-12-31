import { useEffect, useRef, useState } from 'react';
import { Settings, Trophy } from 'lucide-react';
import {
  useGameStore,
  perSecond,
  MIN_OFFLINE_MS,
  OFFLINE_CAP_MS,
} from './store/useGameStore';
import { formatDuration, formatNumber } from './logic/format';
import { ACHIEVEMENTS } from './logic/achievements';
import { StarField } from './components/StarField';
import { StatsHeader } from './components/StatsHeader';
import { StarButton } from './components/StarButton';
import { PrestigeBar } from './components/PrestigeBar';
import { Shop } from './components/Shop';
import { AchievementsPanel } from './components/AchievementsPanel';
import { ConfirmModal } from './components/ConfirmModal';

type Tab = 'shop' | 'achievements';

interface OfflineInfo {
  gain: number;
  awayMs: number;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('shop');
  const [offline, setOffline] = useState<OfflineInfo | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const newAchievement = useGameStore((s) => s.newAchievement);
  const unlockedCount = useGameStore((s) => s.unlockedAchievements.length);

  // игровой тик: начисляем пыль от зданий
  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      useGameStore.getState().tick(dt);
    }, 250);
    return () => clearInterval(id);
  }, []);

  // офлайн-доход при возвращении (один раз на загрузку)
  const offlineHandled = useRef(false);
  useEffect(() => {
    if (offlineHandled.current) return;
    offlineHandled.current = true;
    const s = useGameStore.getState();
    const away = Date.now() - s.lastSeen;
    if (away > MIN_OFFLINE_MS && perSecond(s) > 0) {
      const gain = s.applyOffline(away);
      if (gain >= 1) {
        setOffline({ gain, awayMs: Math.min(away, OFFLINE_CAP_MS) });
      }
    }
  }, []);

  // тост достижения
  useEffect(() => {
    if (!newAchievement) return;
    const t = setTimeout(() => useGameStore.getState().clearNewAchievement(), 3200);
    return () => clearTimeout(t);
  }, [newAchievement]);

  const achievementDef = newAchievement
    ? ACHIEVEMENTS.find((a) => a.id === newAchievement)
    : undefined;

  return (
    <div className="app">
      <StarField />

      <header className="app-header">
        <div className="app-title">
          <span className="app-title-icon">🌟</span>
          <h1>Звёздный кликер</h1>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setConfirmReset(true)}
          aria-label="Настройки"
        >
          <Settings size={20} />
        </button>
      </header>

      <main className="app-main">
        <StatsHeader />
        <StarButton />
        <PrestigeBar />

        <nav className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'shop'}
            className={`tab ${tab === 'shop' ? 'tab-active' : ''}`}
            onClick={() => setTab('shop')}
          >
            🛒 Магазин
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'achievements'}
            className={`tab ${tab === 'achievements' ? 'tab-active' : ''}`}
            onClick={() => setTab('achievements')}
          >
            <Trophy size={16} /> Достижения
            <span className="tab-count">
              {unlockedCount}/{ACHIEVEMENTS.length}
            </span>
          </button>
        </nav>

        {tab === 'shop' ? <Shop /> : <AchievementsPanel />}
      </main>

      {achievementDef && (
        <div className="toast" role="status">
          <span className="toast-icon">{achievementDef.icon}</span>
          <div>
            <div className="toast-title">Достижение получено!</div>
            <div className="toast-text">{achievementDef.name}</div>
          </div>
        </div>
      )}

      {offline && (
        <div className="modal-scrim" onClick={() => setOffline(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">🌙✨</div>
            <h2>С возвращением!</h2>
            <p>
              Пока вас не было ({formatDuration(offline.awayMs)}), космическая ферма
              собрала{' '}
              <strong className="gold">{formatNumber(offline.gain)}</strong> звёздной
              пыли.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setOffline(null)}
            >
              Забрать
            </button>
          </div>
        </div>
      )}

      {confirmReset && (
        <ConfirmModal
          title="Сбросить весь прогресс?"
          text="Пыль, здания, улучшения, ядра и достижения будут стёрты навсегда. Это действие нельзя отменить."
          confirmLabel="Сбросить"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            useGameStore.getState().resetAll();
            setConfirmReset(false);
            setTab('shop');
          }}
        />
      )}
    </div>
  );
}