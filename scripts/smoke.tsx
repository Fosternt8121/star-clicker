/**
 * Смоук-тест: проверяет игровую математику и что App рендерится без падений
 * (через react-dom/server). Запуск: rolldown-бандл + node.
 */
import './smoke-stubs';
import { formatNumber, formatRate, formatDuration } from '../src/logic/format';
import {
  upgradeCost,
  prestigeGain,
  kernelMultiplier,
  milestoneMult,
  nextMilestoneIn,
  BUILDINGS,
} from '../src/logic/upgrades';
import { labCost, LAB_UPGRADES } from '../src/logic/lab';
import { SKINS } from '../src/logic/skins';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import App from '../src/App';

function check(name: string, cond: boolean): void {
  if (!cond) {
    console.error(`FAIL: ${name}`);
    process.exitCode = 1;
  } else {
    console.log(`ok: ${name}`);
  }
}

// --- экономика ---
check('cost: базовая цена дрона = 15', upgradeCost(BUILDINGS[0], 0) === 15);
check('cost: рост ×1.15 → 18', upgradeCost(BUILDINGS[0], 1) === 18);
check(
  'cost: 10-й дрон',
  upgradeCost(BUILDINGS[0], 10) === Math.ceil(15 * Math.pow(1.15, 10)),
);
check('prestige: 1 млн → 1 ядро', prestigeGain(1_000_000) === 1);
check('prestige: 4 млн → 2 ядра', prestigeGain(4_000_000) === 2);
check('prestige: 999 999 → 0', prestigeGain(999_999) === 0);
check('kernel: ×1.3 при 3 ядрах', kernelMultiplier(3) === 1.3);

// --- вехи и лаборатория ---
check('milestone: 24 → ×1', milestoneMult(24) === 1);
check('milestone: 25 → ×2', milestoneMult(25) === 2);
check('milestone: 74 → ×4', milestoneMult(74) === 4);
check('milestone: до следующей ×2 через 5', nextMilestoneIn(20) === 5);
check('lab: базовая цена = base', labCost(LAB_UPGRADES[0], 0) === 1);
check('lab: рост ×4', labCost(LAB_UPGRADES[0], 1) === 4);
check('skins: 6 штук', SKINS.length === 6);
check('skins: золотая бесплатная', SKINS[0].price.amount === 0);

// --- форматирование ---
check('format: 1234 → с разделением', formatNumber(1234).length === 5);
console.log('  10 000 →', formatNumber(10_000));
console.log('  1 500 000 →', formatNumber(1_500_000));
console.log('  2 500 000 000 →', formatNumber(2_500_000_000));
console.log('  12 345 678 901 234 →', formatNumber(12_345_678_901_234));
check('rate: 0.1 → «0,1»', formatRate(0.1) === '0,1');
check('duration: 62 мин → «1 ч 2 мин»', formatDuration(62 * 60_000) === '1 ч 2 мин');

// --- SSR всего приложения ---
const html = renderToString(createElement(App));

check('SSR: отрендерилось', html.length > 1000);
check('SSR: есть заголовок', html.includes('Звёздный кликер'));
check('SSR: есть кнопка-звезда', html.includes('star-btn'));
check('SSR: есть статистика', html.includes('звёздной пыли'));
check('SSR: есть магазин', html.includes('Магазин'));
check('SSR: есть здания', html.includes('Дрон-сборщик'));
console.log(`ok: SSR html length = ${html.length}`);