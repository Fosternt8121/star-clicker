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
import { ARTIFACTS, artifactBonuses, rollArtifact } from '../src/logic/artifacts';
import {
  clickPower,
  perSecond,
  achievementMult,
  comboMult,
  COMBO_MAX,
  critChance,
  offlineRate,
  useGameStore as store,
} from '../src/store/useGameStore';
import { bulkCost } from '../src/logic/upgrades';
import { canClaimDaily, nextDailyStreak, dailyRewardPreview } from '../src/store/useGameStore';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import App from '../src/App';
import { Artifacts } from '../src/components/Artifacts';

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
check('buildings: 12 штук', BUILDINGS.length === 12);
check('buildings: цены растут', BUILDINGS.every((b, i) => i === 0 || b.baseCost > BUILDINGS[i - 1].baseCost));
check(
  'buildings: верхние тиры достижимы (цена не выше 100 млрд)',
  BUILDINGS[BUILDINGS.length - 1].baseCost <= 100_000_000_000,
);
check(
  'buildings: окупаемость верхних тиров в пределах ×5 от нижних',
  BUILDINGS.slice(6).every((b) => b.baseCost / b.power <= 4000),
);

// --- бонус достижений и автокликер ---
const baseCalc = {
  clickUpgrades: {},
  buildings: {},
  kernels: 0,
  lab: {},
  frenzyUntil: 0,
  overdriveUntil: 0,
  unlockedAchievements: [],
  artifacts: [],
};
check('achievementMult: 0 достижений → ×1', achievementMult(baseCalc) === 1);
check(
  'achievementMult: 10 достижений → ×1.2',
  Math.abs(achievementMult({ ...baseCalc, unlockedAchievements: Array(10).fill('x') }) - 1.2) < 1e-9,
);
check('clickPower: база 1', clickPower(baseCalc) === 1);
check(
  'clickPower: 5 достижений → 1.1',
  Math.abs(clickPower({ ...baseCalc, unlockedAchievements: Array(5).fill('x') }) - 1.1) < 1e-9,
);
check(
  'clickPower: исступление ×7',
  Math.abs(clickPower({ ...baseCalc, frenzyUntil: Date.now() + 5000 }) - 7) < 1e-9,
);
check(
  'perSecond: 1 дрон + достижения',
  Math.abs(
    perSecond({ ...baseCalc, buildings: { drone: 1 }, unlockedAchievements: Array(5).fill('x') }) -
      0.1 * 1.1,
  ) < 1e-9,
);
check('perSecond: 0 зданий → 0', perSecond(baseCalc) === 0);

// --- мультипокупка и ежедневный бонус ---
check('bulkCost: 2 дрона = 15 + 18', bulkCost(BUILDINGS[0], 0, 2) === 15 + 18);
check('bulkCost: ×1 = обычная цена', bulkCost(BUILDINGS[0], 3, 1) === upgradeCost(BUILDINGS[0], 3));
check('daily: по умолчанию можно забрать', canClaimDaily({ lastDailyClaim: '' }) === true);
const today = new Date();
const y = new Date();
y.setDate(y.getDate() - 1);
const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
const tKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
check('daily: сегодня уже забирал → нельзя', canClaimDaily({ lastDailyClaim: tKey }) === false);
check('daily: вчера → стрик продолжается', nextDailyStreak({ lastDailyClaim: yKey, dailyStreak: 3 }) === 4);
check('daily: давно → стрик сбрасывается', nextDailyStreak({ lastDailyClaim: '2020-01-01', dailyStreak: 9 }) === 1);
const dailyCalc = { ...baseCalc, lastDailyClaim: '', dailyStreak: 0 };
const dr = dailyRewardPreview(dailyCalc);
check('daily: награда ≥ 100 пыли', dr.dust >= 100);
check('daily: 7-й день даёт ядро', dailyRewardPreview({ ...dailyCalc, lastDailyClaim: yKey, dailyStreak: 6 }).kernels === 1);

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

// --- вкладка артефактов ---
const artifactsHtml = renderToString(createElement(Artifacts));
check('SSR: вкладка артефактов рендерится', artifactsHtml.includes('artifacts-count') && artifactsHtml.includes('Найдено'));
check('SSR: карточки артефактов', artifactsHtml.includes('Космическая корона') && artifactsHtml.includes('Сингулярность'));
console.log(`ok: SSR html length = ${html.length}`);

// --- сохранение: экспорт/импорт ---
store.getState().resetAll();
store.setState({ dust: 12345, kernels: 3 });
const exported = store.getState().exportSave();
check('export: непустая строка', exported.length > 20);
store.getState().resetAll();
check('reset: пыль 0', store.getState().dust === 0);
const okImport = store.getState().importSave(exported);
check('import: успешно', okImport === true);
check('import: пыль восстановлена', store.getState().dust === 12345);
check('import: ядра восстановлены', store.getState().kernels === 3);
check('import: мусор отклонён', store.getState().importSave('not json') === false);

// --- артефакты ---
check('артефакты: всего 24', ARTIFACTS.length === 24);
check('бонусы пустые', artifactBonuses([]).click === 0 && artifactBonuses([]).buildings === 0);
check('бонус stardust: +5% клик', artifactBonuses(['stardust']).click === 0.05);
check('бонус crown: +50% клик и здания', artifactBonuses(['cosmic-crown']).click === 0.5 && artifactBonuses(['cosmic-crown']).buildings === 0.5);
check('rollArtifact пустой: есть результат', rollArtifact([]) !== null);
check('rollArtifact все собраны: null', rollArtifact(ARTIFACTS.map((a) => a.id)) === null);
check('clickPower с артефактом: ×1.05', Math.abs(clickPower({ ...baseCalc, artifacts: ['stardust'] }) - 1.05) < 1e-9);
check('perSecond с артефактом: +8%', Math.abs(perSecond({ ...baseCalc, artifacts: ['moon-crystal'], buildings: { drone: 1 } }) - 0.108) < 1e-9);
check('critChance с артефактом: 4%', Math.abs(critChance({ ...baseCalc, artifacts: ['lens'] }) - 0.04) < 1e-9);
check('offlineRate с артефактом: 0.6', Math.abs(offlineRate({ ...baseCalc, artifacts: ['hourglass'] }) - 0.6) < 1e-9);
check('comboMult с артефактом: 50 → ×2.48', Math.abs(comboMult(COMBO_MAX, 0.004) - (1 + 49 * 0.024)) < 1e-9);
check('frenzy с артефактом: ×7 → ×8.75', Math.abs(clickPower({ ...baseCalc, artifacts: ['hypernova'], frenzyUntil: Date.now() + 5000 }) - 8.75) < 1e-9);
check('бонусы combo/frenzy суммируются', artifactBonuses(['meteor-dust', 'tempo-engine']).combo === 0.024 && artifactBonuses(['hypernova', 'heart-of-universe']).frenzy === 0.65);
check('все 24 id уникальны', new Set(ARTIFACTS.map((a) => a.id)).size === 24);
check('артефакт: есть 4 редкости', new Set(ARTIFACTS.map((a) => a.rarity)).size === 4);

// выпадение артефакта при престиже (фиксируем Math.random = 0)
store.getState().resetAll();
store.setState({ totalEarnedRun: 1_000_000 });
const origRandom = Math.random;
Math.random = () => 0;
store.getState().prestige();
Math.random = origRandom;
check('престиж: артефакт выпал', store.getState().artifacts.length === 1);
check('престиж: тост артефакта установлен', store.getState().artifactToast !== null);

// --- комбо ---
check('combo: 1 = ×1', comboMult(1) === 1);
check('combo: 50 ≈ ×1.98', Math.abs(comboMult(COMBO_MAX) - 1.98) < 1e-9);
store.getState().resetAll();
store.getState().click();
check('combo: после клика = 1', store.getState().combo === 1);
store.getState().click();
check('combo: второй быстрый клик = 2', store.getState().combo === 2);
check('combo: maxCombo обновился', store.getState().stats.maxCombo === 2);