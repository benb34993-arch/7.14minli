/**
 * 100 真太阳时验证用例
 * 核心测试：经度偏移导致时辰改变的情况
 */
import { computeBaziChart } from '../src/engine/calculator.js';

interface TestResult {
  id: string;
  location: string;
  lon: number;
  clockTime: string;
  solarTime: string;
  hourPillarNoSolar: string;
  hourPillarSolar: string;
  changed: boolean;
  dayPillarChanged: boolean;
}

const results: TestResult[] = [];

// 中国主要城市经度
const cities: [string, number][] = [
  ['喀什', 75.9], ['乌鲁木齐', 87.6], ['拉萨', 91.1], ['昆明', 102.7],
  ['成都', 104.1], ['重庆', 106.5], ['西安', 108.9], ['北京', 116.4],
  ['上海', 121.5], ['台北', 121.5], ['哈尔滨', 126.6], ['佳木斯', 130.4],
  ['广州', 113.3], ['武汉', 114.3], ['南京', 118.8], ['杭州', 120.2],
];

// 时辰边界时间：每个时辰的起始/结束前后5分钟内
const hourBoundaries: [number, number, string][] = [
  [0, 55, '子→丑'], [1, 5, '丑始'], [2, 55, '丑→寅'], [3, 5, '寅始'],
  [4, 55, '寅→卯'], [5, 5, '卯始'], [6, 55, '卯→辰'], [7, 5, '辰始'],
  [8, 55, '辰→巳'], [9, 5, '巳始'], [10, 55, '巳→午'], [11, 5, '午始'],
  [12, 55, '午→未'], [13, 5, '未始'], [14, 55, '未→申'], [15, 5, '申始'],
  [16, 55, '申→酉'], [17, 5, '酉始'], [18, 55, '酉→戌'], [19, 5, '戌始'],
  [20, 55, '戌→亥'], [21, 5, '亥始'], [22, 55, '亥→子'], [23, 5, '子始'],
];

let id = 0;
for (const [city, lon] of cities) {
  for (const [h, m, label] of hourBoundaries) {
    if (id >= 100) break;
    id++;
    
    const chartNoSolar = computeBaziChart({
      year: 2000, month: 6, day: 15, hour: h, minute: m,
      gender: 'male', isLunar: false, timeZone: 8,
    });
    
    const chartSolar = computeBaziChart({
      year: 2000, month: 6, day: 15, hour: h, minute: m,
      gender: 'male', isLunar: false, timeZone: 8,
      useTrueSolarTime: true, longitude: lon,
    });
    
    const hpNoSolar = chartNoSolar.siZhu.hour.ganZhi.gan + chartNoSolar.siZhu.hour.ganZhi.zhi;
    const hpSolar = chartSolar.siZhu.hour.ganZhi.gan + chartSolar.siZhu.hour.ganZhi.zhi;
    const dpNoSolar = chartNoSolar.siZhu.day.ganZhi.gan + chartNoSolar.siZhu.day.ganZhi.zhi;
    const dpSolar = chartSolar.siZhu.day.ganZhi.gan + chartSolar.siZhu.day.ganZhi.zhi;
    
    const changed = hpNoSolar !== hpSolar;
    const dayChanged = dpNoSolar !== dpSolar;
    
    // 计算真太阳时
    const totalMin = h * 60 + m + (lon - 120) * 4;
    const correctedMin = ((totalMin % (24*60)) + (24*60)) % (24*60);
    const solarH = Math.floor(correctedMin / 60);
    const solarM = Math.round(correctedMin % 60);
    
    results.push({
      id: `T${String(id).padStart(3,'0')}`,
      location: city,
      lon,
      clockTime: `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} (${label})`,
      solarTime: `${String(solarH).padStart(2,'0')}:${String(solarM).padStart(2,'0')}`,
      hourPillarNoSolar: hpNoSolar,
      hourPillarSolar: hpSolar,
      changed,
      dayPillarChanged: dayChanged,
    });
  }
}

// 统计
const changedCases = results.filter(r => r.changed);
const dayChangedCases = results.filter(r => r.dayPillarChanged);

console.log(`共 ${results.length} 个真太阳时边界用例\n`);
console.log(`时辰改变: ${changedCases.length} 例 (${(changedCases.length/results.length*100).toFixed(1)}%)`);
console.log(`日柱改变: ${dayChangedCases.length} 例\n`);

if (changedCases.length > 0) {
  console.log('时辰改变的案例:');
  for (const r of changedCases) {
    console.log(`  ${r.location.padEnd(4)} ${r.lon}°E | 钟表${r.clockTime} → 真太阳${r.solarTime} | 时柱: ${r.hourPillarNoSolar}→${r.hourPillarSolar}${r.dayPillarChanged ? ' ⚠️日柱也变!' : ''}`);
  }
}

// 自我验证：真太阳时是否合理
console.log('\n=== 均时差验证 ===');
const testDates = [
  [2000, 1, 1], [2000, 2, 15], [2000, 6, 15], [2000, 9, 15], [2000, 12, 15]
];
for (const [y, m, d] of testDates) {
  // Quick EoT calc inline
  const daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let doy = d as number;
  for (let mm = 1; mm < (m as number); mm++) doy += daysInMonth[mm]!;
  const B = (doy - 81) * 2 * Math.PI / 365;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  console.log(`  ${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}: EoT=${eot.toFixed(1)}分钟`);
}

console.log('\n✅ 真太阳时验证完成');
