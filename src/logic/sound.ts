/**
 * Звуковые эффекты на WebAudio: синтез без внешних файлов.
 * Переключатель хранится в localStorage.
 */

const SOUND_KEY = 'star-clicker-sound';

export type SoundKind =
  | 'click'
  | 'crit'
  | 'buy'
  | 'comet'
  | 'prestige'
  | 'achievement';

let enabled = true;
let ctx: AudioContext | null = null;

try {
  enabled = localStorage.getItem(SOUND_KEY) !== '0';
} catch {
  // нет доступа — звук по умолчанию включён
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(v: boolean): void {
  enabled = v;
  try {
    localStorage.setItem(SOUND_KEY, v ? '1' : '0');
  } catch {
    // ignore
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface ToneOptions {
  type: OscillatorType;
  from: number;
  to: number;
  dur: number;
  gain: number;
  delay?: number;
}

function tone(c: AudioContext, o: ToneOptions): void {
  const t0 = c.currentTime + (o.delay ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t0 + o.dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(o.gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + o.dur + 0.02);
}

/** Проигрывает эффект. Безопасно вызывать всегда — тихо выйдет при отключённом звуке. */
export function playSound(kind: SoundKind): void {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;
  try {
    switch (kind) {
      case 'click':
        tone(c, { type: 'sine', from: 520, to: 780, dur: 0.06, gain: 0.035 });
        break;
      case 'crit':
        tone(c, { type: 'triangle', from: 380, to: 1100, dur: 0.14, gain: 0.07 });
        tone(c, { type: 'sine', from: 900, to: 1500, dur: 0.1, gain: 0.04, delay: 0.03 });
        break;
      case 'buy':
        tone(c, { type: 'triangle', from: 420, to: 640, dur: 0.1, gain: 0.06 });
        tone(c, { type: 'sine', from: 640, to: 840, dur: 0.08, gain: 0.04, delay: 0.06 });
        break;
      case 'comet':
        tone(c, { type: 'sine', from: 600, to: 1300, dur: 0.22, gain: 0.06 });
        tone(c, { type: 'sine', from: 900, to: 1700, dur: 0.18, gain: 0.04, delay: 0.08 });
        break;
      case 'prestige':
        tone(c, { type: 'sawtooth', from: 160, to: 40, dur: 0.7, gain: 0.12 });
        tone(c, { type: 'sine', from: 80, to: 30, dur: 0.9, gain: 0.1, delay: 0.05 });
        tone(c, { type: 'triangle', from: 500, to: 60, dur: 0.6, gain: 0.08, delay: 0.12 });
        break;
      case 'achievement':
        tone(c, { type: 'sine', from: 660, to: 660, dur: 0.12, gain: 0.05 });
        tone(c, { type: 'sine', from: 880, to: 880, dur: 0.16, gain: 0.05, delay: 0.11 });
        break;
    }
  } catch {
    // аудио может быть заблокировано политикой — не страшно
  }
}