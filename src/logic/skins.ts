/** Косметические скины звезды. Покупаются за пыль или ядра. */

export interface SkinColors {
  from: string;
  mid: string;
  to: string;
  glow: string;
  stroke: string;
}

export interface SkinDef {
  id: string;
  name: string;
  desc: string;
  price: { currency: 'dust' | 'kernels'; amount: number };
  colors: SkinColors;
}

export const SKINS: SkinDef[] = [
  {
    id: 'gold',
    name: 'Золотая',
    desc: 'Классика жанра.',
    price: { currency: 'dust', amount: 0 },
    colors: { from: '#fef3c7', mid: '#fbbf24', to: '#f59e0b', glow: 'rgba(251,191,36,0.4)', stroke: '#fffbeb' },
  },
  {
    id: 'aurora',
    name: 'Аврора',
    desc: 'Изумрудное сияние полярных широт.',
    price: { currency: 'dust', amount: 100_000 },
    colors: { from: '#d1fae5', mid: '#34d399', to: '#059669', glow: 'rgba(52,211,153,0.45)', stroke: '#ecfdf5' },
  },
  {
    id: 'ruby',
    name: 'Рубин',
    desc: 'Для тех, кто играет с огнём.',
    price: { currency: 'dust', amount: 1_000_000 },
    colors: { from: '#fecaca', mid: '#f87171', to: '#dc2626', glow: 'rgba(248,113,113,0.45)', stroke: '#fef2f2' },
  },
  {
    id: 'sapphire',
    name: 'Сапфир',
    desc: 'Глубина космического океана.',
    price: { currency: 'dust', amount: 10_000_000 },
    colors: { from: '#dbeafe', mid: '#60a5fa', to: '#2563eb', glow: 'rgba(96,165,250,0.45)', stroke: '#eff6ff' },
  },
  {
    id: 'nebula',
    name: 'Туманность',
    desc: 'Соскребена с края галактики.',
    price: { currency: 'kernels', amount: 5 },
    colors: { from: '#f5d0fe', mid: '#c026d3', to: '#7c3aed', glow: 'rgba(192,38,211,0.5)', stroke: '#fdf4ff' },
  },
  {
    id: 'void',
    name: 'Пустота',
    desc: 'Звезда, которая съела свою светимость.',
    price: { currency: 'kernels', amount: 15 },
    colors: { from: '#6d28d9', mid: '#312e81', to: '#0f0a1e', glow: 'rgba(139,92,246,0.55)', stroke: '#a78bfa' },
  },
];

export function getSkin(id: string): SkinDef {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}