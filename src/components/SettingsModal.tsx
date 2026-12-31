import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { isSoundEnabled, setSoundEnabled } from '../logic/sound';
import { haptic } from '../hooks/useHaptic';

interface SettingsModalProps {
  onClose: () => void;
  onReset: () => void;
}

export function SettingsModal({ onClose, onReset }: SettingsModalProps) {
  const [sound, setSound] = useState(isSoundEnabled());
  const [exported, setExported] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundEnabled(next);
    haptic(8);
  };

  const doExport = async () => {
    const data = useGameStore.getState().exportSave();
    setExported(data);
    try {
      await navigator.clipboard.writeText(data);
      setMessage('Сохранение скопировано в буфер обмена');
    } catch {
      setMessage('Скопируйте текст вручную ниже');
    }
  };

  const doImport = () => {
    const ok = useGameStore.getState().importSave(importText);
    if (ok) {
      setMessage('Сохранение загружено!');
      setImportText('');
      haptic([10, 20, 10]);
    } else {
      setMessage('Не удалось прочитать сохранение — проверьте текст');
    }
  };

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal modal-settings" onClick={(e) => e.stopPropagation()}>
        <h2>Настройки</h2>

        <button type="button" className="settings-row" onClick={toggleSound}>
          <span>{sound ? '🔊 Звук' : '🔇 Звук'}</span>
          <span className={`switch ${sound ? 'switch-on' : ''}`} aria-hidden="true">
            <span className="switch-knob" />
          </span>
        </button>

        <div className="settings-section">
          <div className="settings-label">Сохранение</div>
          <div className="settings-buttons">
            <button type="button" className="btn btn-ghost" onClick={doExport}>
              Скопировать
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setExported(null);
                setImportText('');
                setMessage(null);
              }}
            >
              Очистить
            </button>
          </div>
          {exported && (
            <textarea
              className="settings-textarea"
              readOnly
              value={exported}
              rows={3}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
          <textarea
            className="settings-textarea"
            placeholder="Вставьте сохранение сюда и нажмите «Загрузить»"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
          />
          <button
            type="button"
            className="btn btn-primary settings-import"
            disabled={importText.trim().length === 0}
            onClick={doImport}
          >
            Загрузить
          </button>
          {message && <div className="settings-message">{message}</div>}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Закрыть
          </button>
          <button type="button" className="btn btn-danger" onClick={onReset}>
            Сбросить прогресс
          </button>
        </div>
      </div>
    </div>
  );
}