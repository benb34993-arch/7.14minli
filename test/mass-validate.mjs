/**
 * 大规模验证脚本 — 500+ 测试用例
 * 策略：生成500+个生辰 → 分别跑 bazi-ziwei-skill 和 mingli 两个引擎 → 比对 → 分类异常
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ============================================================
// 配置
// ============================================================

const BAZI_ZIWEI_CALC = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';
const MINGLI_CLI = 'D:/mingliresearch-agent';
const OUTPUT_DIR = 'D:/mingliresearch-agent/test/output';

// ============================================================
// 测试用例生成
// ============================================================

function generateCases() {
  const cases = [];
  
  // === 类别1: 十天干 × 十二个月 × 男女 (240 cases) ===
  // 每个日主找一个大致的日期范围
  const year = 2000;
  for (let month = 1; month <= 12; month++) {
    for (let day = 1; day <= 28; day += 9) { // 1, 10, 19, 28
      for (const gender of ['male', 'female']) {
        for (const hour of [0, 6, 12, 18]) {
          cases.push({ id: `sys-${cases.length+1}`, year, month, day, hour, minute: 0, gender });
        }
      }
    }
  }
  
  // === 类别2: 年份跨越 (1900-2100, 每10年, 100+ cases) ===
  for (let year = 1900; year <= 2100; year += 10) {
    for (const month of [1, 4, 7, 10]) {
      cases.push({ id: `year-${cases.length+1}`, year, month, day: 15, hour: 12, minute: 0, gender: year % 20 === 0 ? 'male' : 'female' });
    }
  }
  
  // === 类别3: 节气边界 (约30 cases) ===
  const boundaries = [
    [2000,2,3],[2000,2,5],[2000,5,4],[2000,5,6],
    [2000,8,6],[2000,8,8],[2000,11,6],[2000,11,8],
    [1998,2,3],[1998,2,5],[1998,5,5],[1998,5,7],
    [1998,8,7],[1998,8,9],[1998,11,6],[1998,11,8],
  ];
  for (const [y, m, d] of boundaries) {
    cases.push({ id: `bound-${cases.length+1}`, year: y, month: m, day: d, hour: 12, minute: 0, gender: 'male' });
    cases.push({ id: `bound-${cases.length+1}`, year: y, month: m, day: d, hour: 0, minute: 0, gender: 'female' });
  }
  
  // === 类别4: 时辰边界 (24 hours × 4 dates = 96 cases) ===
  for (const hour of [0,2,4,6,8,10,12,14,16,18,20,22]) {
    for (const [m,d] of [[3,15],[6,15],[9,15],[12,15]]) {
      cases.push({ id: `hour-${cases.length+1}`, year: 2000, month: m, day: d, hour, minute: 30, gender: 'male' });
    }
  }
  
  // === 类别5: 已知名人 (30+ cases) ===
  const celebrities = [
    // 政治人物
    { id: 'celeb-mao', year: 1893, month: 12, day: 26, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-zhou', year: 1898, month: 3, day: 5, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-deng', year: 1904, month: 8, day: 22, hour: 10, minute: 0, gender: 'male' },
    { id: 'celeb-jiang', year: 1887, month: 10, day: 31, hour: 12, minute: 0, gender: 'male' },
    { id: 'celeb-sun', year: 1866, month: 11, day: 12, hour: 4, minute: 0, gender: 'male' },
    { id: 'celeb-zeng', year: 1811, month: 11, day: 26, hour: 2, minute: 0, gender: 'male' },
    { id: 'celeb-qianlong', year: 1711, month: 9, day: 25, hour: 4, minute: 0, gender: 'male' },
    { id: 'celeb-kangxi', year: 1654, month: 5, day: 4, hour: 10, minute: 0, gender: 'male' },
    { id: 'celeb-caocao', year: 155, month: 7, day: 18, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-zhugeliang', year: 181, month: 4, day: 14, hour: 6, minute: 0, gender: 'male' },
    // 商业人物
    { id: 'celeb-gates', year: 1955, month: 10, day: 28, hour: 22, minute: 0, gender: 'male' },
    { id: 'celeb-jobs', year: 1955, month: 2, day: 24, hour: 19, minute: 0, gender: 'male' },
    { id: 'celeb-mayun', year: 1964, month: 9, day: 10, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-musk', year: 1971, month: 6, day: 28, hour: 7, minute: 30, gender: 'male' },
    { id: 'celeb-buffett', year: 1930, month: 8, day: 30, hour: 12, minute: 0, gender: 'male' },
    // 文化人物
    { id: 'celeb-luxun', year: 1881, month: 9, day: 25, hour: 6, minute: 0, gender: 'male' },
    { id: 'celeb-jin Yong', year: 1924, month: 3, day: 10, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-libai', year: 701, month: 2, day: 8, hour: 12, minute: 0, gender: 'male' },
    { id: 'celeb-dufu', year: 712, month: 2, day: 12, hour: 8, minute: 0, gender: 'male' },
    { id: 'celeb-sushi', year: 1037, month: 1, day: 8, hour: 10, minute: 0, gender: 'male' },
    // 女性名人
    { id: 'celeb-wuzetian', year: 624, month: 2, day: 17, hour: 8, minute: 0, gender: 'female' },
    { id: 'celeb-cixi', year: 1835, month: 11, day: 29, hour: 10, minute: 0, gender: 'female' },
    { id: 'celeb-songqingling', year: 1893, month: 1, day: 27, hour: 6, minute: 0, gender: 'female' },
    { id: 'celeb-jiangqing', year: 1914, month: 3, day: 19, hour: 8, minute: 0, gender: 'female' },
    { id: 'celeb-zhang-ailing', year: 1920, month: 9, day: 30, hour: 8, minute: 0, gender: 'female' },
    { id: 'celeb-deng-lijun', year: 1953, month: 1, day: 29, hour: 6, minute: 0, gender: 'female' },
    // 普通人的随机日期
    { id: 'celeb-ssm', year: 1998, month: 9, day: 14, hour: 14, minute: 40, gender: 'male' },
  ];
  cases.push(...celebrities);
  
  // === 类别6: 随机补充 (凑够500+) ===
  const remaining = Math.max(0, 550 - cases.length);
  for (let i = 0; i < remaining; i++) {
    const y = 1920 + Math.floor(Math.random() * 160); // 1920-2080
    const m = 1 + Math.floor(Math.random() * 12);
    const d = 1 + Math.floor(Math.random() * 28);
    const h = Math.floor(Math.random() * 24);
    const g = Math.random() > 0.5 ? 'male' : 'female';
    cases.push({ id: `rand-${i+1}`, year: y, month: m, day: d, hour: h, minute: 0, gender: g });
  }
  
  return cases;
}

// ============================================================
// 运行 bazi-ziwei-skill 计算器（参考引擎）
// ============================================================

function runReference(c) {
  const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
  try {
    const result = execSync(cmd, { cwd: BAZI_ZIWEI_CALC, timeout: 10000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    // stdout is JSON, stderr has debug info
    const stdout = result.toString();
    return JSON.parse(stdout);
  } catch (e) {
    return { error: e.message };
  }
}

// ============================================================
// 运行 mingli 引擎
// ============================================================

function runMingli(c) {
  try {
    const script = `
import { computeBaziChart } from './src/engine/calculator.js';
const chart = computeBaziChart({
  year: ${c.year}, month: ${c.month}, day: ${c.day},
  hour: ${c.hour}, minute: ${c.minute},
  gender: '${c.gender}', isLunar: false, timeZone: 8
});
console.log(JSON.stringify({
  siZhu: {
    year: chart.siZhu.year.ganZhi,
    month: chart.siZhu.month.ganZhi,
    day: chart.siZhu.day.ganZhi,
    hour: chart.siZhu.hour.ganZhi,
  },
  dayMaster: chart.dayMaster,
  geJu: chart.enrichment.geJu.name,
  wangShuai: chart.enrichment.wangShuai.level,
  daYunStart: chart.daYunStart,
  shiShen: {
    year: chart.siZhu.year.shiShen,
    month: chart.siZhu.month.shiShen,
    day: chart.siZhu.day.shiShen,
    hour: chart.siZhu.hour.shiShen,
  }
}));
`;
    const tmpFile = path.join(OUTPUT_DIR, `_tmp_${c.id}.mjs`);
    fs.writeFileSync(tmpFile, script);
    const result = execSync(`npx tsx ${tmpFile}`, { cwd: MINGLI_CLI, timeout: 10000, encoding: 'utf8' });
    fs.unlinkSync(tmpFile);
    return JSON.parse(result.trim());
  } catch (e) {
    return { error: e.message };
  }
}

// ============================================================
// 比对
// ============================================================

function compare(ref, mingli, c) {
  const diffs = [];
  
  if (ref.error) { diffs.push('REF_ERROR: ' + ref.error); return diffs; }
  if (mingli.error) { diffs.push('MINGLI_ERROR: ' + mingli.error); return diffs; }
  
  // 比对四柱
  const refBazi = ref.bazi;
  if (!refBazi) { diffs.push('REF_NO_BAZI'); return diffs; }
  
  const siZhuKeys = ['year', 'month', 'day', 'hour'];
  for (const k of siZhuKeys) {
    const refGz = refBazi.siZhu[k];
    const mlGz = mingli.siZhu[k];
    if (!refGz || !mlGz) { diffs.push(`${k}_MISSING`); continue; }
    if (refGz.gan !== mlGz.gan || refGz.zhi !== mlGz.zhi) {
      diffs.push(`${k}: ref=${refGz.gan}${refGz.zhi} ml=${mlGz.gan}${mlGz.zhi}`);
    }
  }
  
  // 比对日主
  if (refBazi.dayMaster !== mingli.dayMaster) {
    diffs.push(`dayMaster: ref=${refBazi.dayMaster} ml=${mingli.dayMaster}`);
  }
  
  // 比对十神
  if (refBazi.shiShen) {
    for (const k of siZhuKeys) {
      if (refBazi.shiShen[k] !== mingli.shiShen[k]) {
        diffs.push(`shiShen.${k}: ref=${refBazi.shiShen[k]} ml=${mingli.shiShen[k]}`);
      }
    }
  }
  
  // 比对格局
  if (refBazi.enrichment?.格局?.primary) {
    const refGeJu = refBazi.enrichment.格局.primary + '格';
    if (refGeJu !== mingli.geJu) {
      diffs.push(`geJu: ref=${refGeJu} ml=${mingli.geJu}`);
    }
  }
  
  // 比对起运
  if (typeof refBazi.dayunStart === 'number' && refBazi.dayunStart !== mingli.daYunStart) {
    diffs.push(`daYunStart: ref=${refBazi.dayunStart} ml=${mingli.daYunStart}`);
  }
  
  return diffs;
}

// ============================================================
// 主流程
// ============================================================

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  
  const cases = generateCases();
  console.log(`生成 ${cases.length} 个测试用例\n`);
  
  const results = { total: cases.length, passed: 0, failed: 0, errors: [], byCategory: {} };
  const startTime = Date.now();
  
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    
    try {
      const ref = runReference(c);
      const ml = runMingli(c);
      const diffs = compare(ref, ml, c);
      
      if (diffs.length === 0) {
        results.passed++;
      } else {
        results.failed++;
        const cat = c.id.startsWith('celeb') ? 'celebrity' : 
                    c.id.startsWith('bound') ? 'boundary' :
                    c.id.startsWith('hour') ? 'hour' :
                    c.id.startsWith('year') ? 'year' :
                    c.id.startsWith('sys') ? 'systematic' : 'random';
        if (!results.byCategory[cat]) results.byCategory[cat] = { total: 0, failed: 0, diffs: [] };
        results.byCategory[cat].total++;
        results.byCategory[cat].failed++;
        
        const errMsg = `${c.id} | ${c.year}-${String(c.month).padStart(2,'0')}-${String(c.day).padStart(2,'0')} ${String(c.hour).padStart(2,'0')}:${String(c.minute).padStart(2,'0')} ${c.gender} | ${diffs.join('; ')}`;
        results.errors.push(errMsg);
        results.byCategory[cat].diffs.push(errMsg);
      }
    } catch (e) {
      results.failed++;
      results.errors.push(`${c.id}: EXCEPTION ${e.message}`);
    }
    
    // 进度
    if ((i + 1) % 50 === 0) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`  进度 ${i+1}/${cases.length} (${elapsed}s) | 通过 ${results.passed} | 失败 ${results.failed}`);
    }
  }
  
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  
  // 输出报告
  console.log(`\n${'='.repeat(70)}`);
  console.log(`  验证报告 - ${cases.length} 个测试用例 - 耗时 ${elapsed}s`);
  console.log(`${'='.repeat(70)}`);
  console.log(`  通过: ${results.passed} (${(results.passed/cases.length*100).toFixed(1)}%)`);
  console.log(`  失败: ${results.failed} (${(results.failed/cases.length*100).toFixed(1)}%)`);
  
  if (results.failed > 0) {
    console.log(`\n  按类别统计:`);
    for (const [cat, data] of Object.entries(results.byCategory)) {
      console.log(`    ${cat}: ${data.failed} 失败`);
    }
    
    console.log(`\n  前30条失败详情:`);
    for (const err of results.errors.slice(0, 30)) {
      console.log(`    ❌ ${err}`);
    }
    
    // 写入详细报告
    const reportPath = path.join(OUTPUT_DIR, 'validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`\n  完整报告: ${reportPath}`);
  }
  
  console.log(`\n  结论: ${results.failed === 0 ? '✅ 全部通过！' : `⚠️ ${results.failed} 个差异需要修复`}`);
  
  process.exit(results.failed > 0 ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
