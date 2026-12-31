const SUFFIXES = ['', ' тыс.', ' млн', ' млрд', ' трлн', ' квдр', ' квнт', ' сект'];

/** Компактный формат чисел с русскими суффиксами: 12 345 → «12,3 тыс.» */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '∞';
  if (n < 0) return `-${formatNumber(-n)}`;
  if (n < 10_000) return Math.floor(n).toLocaleString('ru-RU');

  let tier = 0;
  let v = n;
  while (v >= 1000 && tier < SUFFIXES.length - 1) {
    v /= 1000;
    tier += 1;
  }
  const digits = v >= 100 ? 0 : v >= 10 ? 1 : 2;
  return `${v.toFixed(digits).replace('.', ',')}${SUFFIXES[tier]}`;
}

/** Скорость с одним знаком после запятой: «3,4/сек» */
export function formatRate(n: number): string {
  if (n < 10) {
    return n.toFixed(1).replace('.', ',');
  }
  return formatNumber(n);
}

/** Время в формате «2 ч 13 мин» */
export function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60_000);
  if (totalMin < 1) return 'меньше минуты';
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}