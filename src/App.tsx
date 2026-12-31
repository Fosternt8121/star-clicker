import { useEffect, useRef, useState } from 'react';
import { BarChart3, FlaskConical, Gem, Settings, ShoppingBag, Trophy, Palette } from 'lucide-react';
import {
  useGameStore,
  perSecond,
  MIN_OFFLINE_MS,
  canClaimDaily,
} from './store/useGameStore';
import { offlineCapMs } from './store/useGameStore';
import { formatDuration, formatNumber } from './logic/format';
import { ACHIEVEMENTS } from './logic/achievements';
import { StarField } from './components/StarField';
import { StatsHeader } from './components/StatsHeader';
import { BuffBar } from './components/BuffBar';
import { StarButton } from './components/StarButton';
import { CometLayer } from './components/CometLayer';
import { PrestigeBar } from './components/PrestigeBar';
import { SupernovaOverlay } from './components/SupernovaOverlay';
import { Shop } from './components/Shop';
import { Lab } from './components/Lab';
import { Skins } from './components/Skins';
import { Artifacts } from './components/Artifacts';
import { AchievementsPanel } from './components/AchievementsPanel';
import { StatsPanel } from './components/StatsPanel';
import { ConfirmModal } from './components/ConfirmModal';
import { DailyBonus } from './components/DailyBonus';
import { SettingsModal } from './components/SettingsModal';
import { playSound } from './logic/sound';

type Tab = 'shop' | 'lab' | 'artifacts' | 'skins' | 'achievements' | 'stats';

interface OfflineInfo {
  gain: number;
  awayMs: number;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('shop');
  const [offline, setOffline] = useState<OfflineInfo | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const newAchievement = useGameStore((s) => s.newAchievement);
  const cometToast = useGameStore((s) => s.cometToast);
  const artifactToast = useGameStore((s) => s.artifactToast);
  const novaTrigger = useGameStore((s) => s.novaTrigger);
  const novaGain = useGameStore((s) => s.novaGain);
  const [nova, setNova] = useState<{ gain: number; key: number } | null>(null);

  useEffect(() => {
    if (novaTrigger > 0) {
      setNova({ gain: novaGain, key: novaTrigger });
      playSound('prestige');
    }
  }, [novaTrigger, novaGain]);

  // клик пробелом на десктопе
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      e.preventDefault();
      useGameStore.getState().click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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
    let showedOffline = false;
    if (away > MIN_OFFLINE_MS && perSecond(s) > 0) {
      const cap = offlineCapMs(s);
      const gain = s.applyOffline(away);
      if (gain >= 1) {
        setOffline({ gain, awayMs: Math.min(away, cap) });
        showedOffline = true;
      }
    }
    if (!showedOffline && canClaimDaily(s)) setDailyOpen(true);
  }, []);

  const closeOffline = () => {
    setOffline(null);
    if (canClaimDaily(useGameStore.getState())) setDailyOpen(true);
  };

  // тост достижения
  useEffect(() => {
    if (!newAchievement) return;
    playSound('achievement');
    const t = setTimeout(() => useGameStore.getState().clearNewAchievement(), 3200);
    return () => clearTimeout(t);
  }, [newAchievement]);

  // тост кометы
  useEffect(() => {
    if (!cometToast) return;
    const t = setTimeout(() => useGameStore.getState().clearCometToast(), 3200);
    return () => clearTimeout(t);
  }, [cometToast]);

  // тост артефакта
  useEffect(() => {
    if (!artifactToast) return;
    playSound('achievement');
    const t = setTimeout(() => useGameStore.getState().clearArtifactToast(), 3800);
    return () => clearTimeout(t);
  }, [artifactToast]);

  const achievementDef = newAchievement
    ? ACHIEVEMENTS.find((a) => a.id === newAchievement)
    : undefined;

  return (
    <div className={`app ${nova ? 'app-shake' : ''}`}>
      <StarField />
      <CometLayer />

      <header className="app-header">
        <div className="app-title">
          <span className="app-title-icon">🌟</span>
          <h1>Звёздный кликер</h1>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setSettingsOpen(true)}
          aria-label="Настройки"
        >
          <Settings size={20} />
        </button>
      </header>

      <main className="app-main">
        <StatsHeader />
        <BuffBar />
        <StarButton />
        <PrestigeBar />

        <nav className="tabs tabs-6" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'shop'}
            className={`tab ${tab === 'shop' ? 'tab-active' : ''}`}
            onClick={() => setTab('shop')}
          >
            <ShoppingBag size={15} />
            <span className="tab-label">Магазин</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'lab'}
            className={`tab ${tab === 'lab' ? 'tab-active' : ''}`}
            onClick={() => setTab('lab')}
          >
            <FlaskConical size={15} />
            <span className="tab-label">Лаборатория</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'artifacts'}
            className={`tab ${tab === 'artifacts' ? 'tab-active' : ''}`}
            onClick={() => setTab('artifacts')}
          >
            <Gem size={15} />
            <span className="tab-label">Артефакты</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'skins'}
            className={`tab ${tab === 'skins' ? 'tab-active' : ''}`}
            onClick={() => setTab('skins')}
          >
            <Palette size={15} />
            <span className="tab-label">Скины</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'achievements'}
            className={`tab ${tab === 'achievements' ? 'tab-active' : ''}`}
            onClick={() => setTab('achievements')}
          >
            <Trophy size={15} />
            <span className="tab-label">Награды</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stats'}
            className={`tab ${tab === 'stats' ? 'tab-active' : ''}`}
            onClick={() => setTab('stats')}
          >
            <BarChart3 size={15} />
            <span className="tab-label">Статы</span>
          </button>
        </nav>

        {tab === 'shop' && <Shop />}
        {tab === 'lab' && <Lab />}
        {tab === 'artifacts' && <Artifacts />}
        {tab === 'skins' && <Skins />}
        {tab === 'achievements' && <AchievementsPanel />}
        {tab === 'stats' && <StatsPanel />}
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

      {nova && (
        <SupernovaOverlay
          key={nova.key}
          gain={nova.gain}
          onDone={() => setNova(null)}
        />
      )}

      {cometToast && (
        <div className="toast toast-comet" role="status">
          <span className="toast-icon">{cometToast.icon}</span>
          <div>
            <div className="toast-title">{cometToast.title}</div>
            <div className="toast-text">{cometToast.text}</div>
          </div>
        </div>
      )}

      {artifactToast && (
        <div className="toast toast-artifact" role="status">
          <span className="toast-icon">{artifactToast.icon}</span>
          <div>
            <div className="toast-title">Найден артефакт!</div>
            <div className="toast-text">{artifactToast.name}</div>
          </div>
        </div>
      )}

      {offline && (
        <div className="modal-scrim" onClick={closeOffline}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">🌙✨</div>
            <h2>С возвращением!</h2>
            <p>
              Пока вас не было ({formatDuration(offline.awayMs)}), космическая ферма
              собрала <strong className="gold">{formatNumber(offline.gain)}</strong>{' '}
              звёздной пыли.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={closeOffline}
            >
              Забрать
            </button>
          </div>
        </div>
      )}

      {dailyOpen && <DailyBonus onClose={() => setDailyOpen(false)} />}

      {settingsOpen && (
        <SettingsModal
          onClose={() => setSettingsOpen(false)}
          onReset={() => {
            setSettingsOpen(false);
            setConfirmReset(true);
          }}
        />
      )}

      {confirmReset && (
        <ConfirmModal
          title="Сбросить весь прогресс?"
          text="Пыль, здания, улучшения, ядра, скины и достижения будут стёрты навсегда. Это действие нельзя отменить."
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