/** Кометы: редкий кликабельный бонус, летящий через экран. */

export type CometType = 'lucky' | 'frenzy' | 'overdrive';

/** Базовый интервал появления кометы, мс (потом делится на магнит) */
export const COMET_BASE_INTERVAL_MS = 60_000;
/** Комета живёт столько, прежде чем улетит */
export const COMET_LIFETIME_MS = 9_000;
/** «Исступление»: множитель силы клика */
export const FRENZY_MULT = 7;
/** «Сверхразгон»: множитель производства */
export const OVERDRIVE_MULT = 3;
export const OVERDRIVE_MS = 60_000;

export function rollCometType(): CometType {
  const r = Math.random();
  if (r < 0.45) return 'lucky';
  if (r < 0.75) return 'frenzy';
  return 'overdrive';
}