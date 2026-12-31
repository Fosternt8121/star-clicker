/**
 * Стабы браузерных API для node — должны выполниться ДО загрузки стора/App.
 */
const g = globalThis as unknown as Record<string, unknown>;

g['localStorage'] = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};
g['window'] = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
};
g['document'] = {
  addEventListener: () => undefined,
  visibilityState: 'visible',
};