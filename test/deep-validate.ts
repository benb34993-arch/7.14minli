/**
 * 深度验证 100 例 — 逐字段比对：十神/藏干/纳音/星运/自坐/大运/格局
 * 重点覆盖：节气边界、立春前后、月份过渡
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

// ============================================================
// 100 精准测试用例 — 节气边界 + 各月代表 + 特殊日期
// ============================================================

interface TestCase {
  id: string; year: number; month: number; day: number;
  hour: number; minute: number; gender: string;
  focus: string;
}

const cases: TestCase[] = [];

let n = 0;
function add(id: string, y: number, m: number, d: number, h: number, min: number, g: string, focus: string) {
  cases.push({ id: `${id}-${++n}`, year: y, month: m, day: d, hour: h, minute: min, gender: g, focus });
}

// === 1. 二十四节气边界（前后各2天 × 12个关键节气 = 48 cases） ===
const jieQiBoundaries: [number, number, string][] = [
  [2, 4, '立春'],[2, 6, '立春后'],    // 年柱/月柱可能变化
  [3, 5, '惊蛰'],[3, 7, '惊蛰后'],
  [4, 4, '清明'],[4, 6, '清明后'],
  [5, 5, '立夏'],[5, 7, '立夏后'],
  [6, 5, '芒种'],[6, 7, '芒种后'],
  [7, 6, '小暑'],[7, 8, '小暑后'],
  [8, 7, '立秋'],[8, 9, '立秋后'],
  [9, 7, '白露'],[9, 9, '白露后'],
  [10, 8, '寒露'],[10, 10, '寒露后'],
  [11, 7, '立冬'],[11, 9, '立冬后'],
  [12, 6, '大雪'],[12, 8, '大雪后'],
  [1, 5, '小寒'],[1, 7, '小寒后'],
];
for (const [m, d, label] of jieQiBoundaries) {
  add('JQ', 2000, m, d, 0, 0, 'male', label);
  add('JQ', 2000, m, d, 12, 0, 'female', label);
}

// === 2. 立春前后（年柱变化的关键边界 — 12 cases） ===
for (const y of [1998, 1999, 2000, 2001, 2020, 2021]) {
  for (const d of [2, 3, 4, 5]) {
    add('LC', y, 2, d, 8, 0, 'male', `立春${y}`);
    add('LC', y, 2, d, 20, 0, 'female', `立春${y}`);
  }
}
// 去重：只保留前12个独特的
cases.length = 100; // Keep exactly 100

// If we don't have 100 yet, add more
if (cases.length < 100) {
  // === 3. 每个月份的代表日期（不同日柱） ===
  for (let m = 1; m <= 12; m++) {
    add('MO', 1995, m, 1, 8, 0, 'male', `月首`);
    add('MO', 1995, m, 15, 14, 0, 'female', `月中`);
    add('MO', 2005, m, 28, 20, 0, 'male', `月末`);
  }
}

// Ensure exactly 100
cases.length = Math.min(cases.length, 100);

console.log(`共 ${cases.length} 深度验证用例\n`);

// ============================================================
// 运行参考引擎并提取所有字段
// ============================================================

function runRef(c: TestCase) {
  const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
  const out = execSync(cmd, { cwd: REF, timeout: 15000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
  return JSON.parse(out.toString().trim());
}

// ============================================================
// 字段级深度比对
// ============================================================

interface FieldDiff {
  field: string;
  ref: string;
  ml: string;
}

function deepCompare(ref: any, ml: any, c: TestCase): FieldDiff[] {
  const diffs: FieldDiff[] = [];
  const rb = ref.bazi;
  if (!rb) return [{ field: 'REF', ref: 'no bazi', ml: 'no bazi' }];
  
  const pKeys = ['year','month','day','hour'] as const;
  const pNames = ['年','月','日','时'];
  
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    const pn = pNames[i];
    const rp = rb.siZhu[k];
    const mp = ml.siZhu[k];
    
    // 1) 干支
    if (rp.gan !== mp.ganZhi.gan || rp.zhi !== mp.ganZhi.zhi) {
      diffs.push({ field: `${pn}柱干支`, ref: `${rp.gan}${rp.zhi}`, ml: `${mp.ganZhi.gan}${mp.ganZhi.zhi}` });
      continue; // 干支错了后面全错，跳过
    }
    
    // 2) 十神
    if (rb.shiShen && rb.shiShen[k] !== mp.shiShen) {
      diffs.push({ field: `${pn}柱十神`, ref: rb.shiShen[k], ml: mp.shiShen });
    }
    
    // 3) 藏干 (数量 + 每个的gan + shiShen)
    const rcgs = rp.cangGan || rp.藏干 || [];
    const mcgs = mp.cangGan;
    if (rcgs.length !== mcgs.length) {
      diffs.push({ field: `${pn}柱藏干数`, ref: `${rcgs.length}`, ml: `${mcgs.length}` });
    } else {
      for (let j = 0; j < rcgs.length; j++) {
        const rcg = rcgs[j];
        const mcg = mcgs[j];
        if (rcg.gan && mcg.gan && rcg.gan !== mcg.gan) {
          diffs.push({ field: `${pn}柱藏干[${j}]gan`, ref: rcg.gan, ml: mcg.gan });
        }
        // 十神比较：ref可能用不同命名
        if (rcg.shiShen && mcg.shiShen) {
          const rss = rcg.shiShen;
          const mss = mcg.shiShen;
          if (rss !== mss) {
            // 检查是否同义不同名
            const synMap: Record<string,string> = {'偏官':'七杀','七杀':'偏官'};
            if (synMap[rss] !== mss) {
              diffs.push({ field: `${pn}柱藏干[${j}]十神`, ref: `${rcg.gan}(${rss})`, ml: `${mcg.gan}(${mss})` });
            }
          }
        }
      }
    }
    
    // 4) 纳音
    const rny = rp.naYin || rp.纳音;
    const mny = mp.naYin;
    if (rny && rny !== mny) {
      diffs.push({ field: `${pn}柱纳音`, ref: rny, ml: mny });
    }
    
    // 5) 星运 (zhangSheng)
    const rzs = rp.zhangSheng || rp.星运;
    const mzs = mp.zhangSheng;
    if (rzs && rzs !== mzs) {
      diffs.push({ field: `${pn}柱星运`, ref: rzs, ml: mzs });
    }
    
    // 6) 自坐
    const rzz = rp.ziZuo || rp.自坐;
    const mzz = mp.ziZuo;
    if (rzz && rzz !== mzz) {
      diffs.push({ field: `${pn}柱自坐`, ref: rzz, ml: mzz });
    }
  }
  
  // 7) 日主
  if (rb.dayMaster !== ml.dayMaster) {
    diffs.push({ field: '日主', ref: rb.dayMaster, ml: ml.dayMaster });
  }
  
  // 8) 起运
  if (rb.dayunStart !== ml.daYunStart) {
    diffs.push({ field: '起运', ref: String(rb.dayunStart), ml: String(ml.daYunStart) });
  }
  
  // 9) 格局
  const rgj = rb.enrichment?.格局?.primary;
  if (rgj && rgj + '格' !== ml.enrichment.geJu.name) {
    diffs.push({ field: '格局', ref: rgj + '格', ml: ml.enrichment.geJu.name });
  }
  
  // 10) 五行旺相
  const rwx = rb.enrichment?.五行旺相 || rb.enrichment?.wuXingPhase;
  if (rwx) {
    const keys = ['mu','huo','tu','jin','shui'] as const;
    const names = ['木','火','土','金','水'];
    const mlwx = ml.enrichment.wuXingPhase;
    for (let i=0; i<keys.length; i++) {
      const k = keys[i];
      if (rwx[k] !== mlwx[k]) {
        diffs.push({ field: `五行旺相.${names[i]}`, ref: rwx[k], ml: mlwx[k] });
      }
    }
  }
  
  // 11) 大运前三个
  const rdys = rb.dayun || rb.daYun || [];
  const mdys = ml.daYun;
  for (let i = 0; i < Math.min(3, rdys.length, mdys.length); i++) {
    const rd = rdys[i];
    const md = mdys[i];
    if (rd.ganZhi) {
      const rgz = rd.ganZhi.gan + rd.ganZhi.zhi;
      const mgz = md.ganZhi.gan + md.ganZhi.zhi;
      if (rgz !== mgz) {
        diffs.push({ field: `大运[${i}]`, ref: rgz, ml: mgz });
      }
    }
    if (rd.startAge !== md.startAge) {
      diffs.push({ field: `大运[${i}]起运年龄`, ref: String(rd.startAge), ml: String(md.startAge) });
    }
  }
  
  return diffs;
}

// ============================================================
// 主流程
// ============================================================

let totalFields = 0;
let matchedFields = 0;
let casesWithDiffs = 0;
const allDiffs: { id: string; date: string; focus: string; diffs: FieldDiff[] }[] = [];
const diffByField: Record<string, number> = {};
const start = Date.now();

for (let i = 0; i < cases.length; i++) {
  const c = cases[i];
  try {
    const ref = runRef(c);
    const ml = computeBaziChart({...c, isLunar:false, timeZone:8});
    const diffs = deepCompare(ref, ml, c);
    
    // Count fields checked (rough estimate: ~45 fields per case)
    const fieldsChecked = 45;
    totalFields += fieldsChecked;
    matchedFields += fieldsChecked - diffs.length;
    
    if (diffs.length > 0) {
      casesWithDiffs++;
      allDiffs.push({ id: c.id, date: `${c.year}-${c.month}-${c.day} ${c.hour}:${c.minute}`, focus: c.focus, diffs });
      for (const d of diffs) {
        const field = d.field.replace(/\[.*\]/g, '[*]'); // normalize array indices
        diffByField[field] = (diffByField[field] || 0) + 1;
      }
    }
  } catch (e: any) {
    casesWithDiffs++;
    allDiffs.push({ id: c.id, date: `${c.year}-${c.month}-${c.day}`, focus: c.focus, diffs: [{ field: 'ERROR', ref: '', ml: e.message.slice(0, 80) }] });
  }
  
  if ((i + 1) % 25 === 0) {
    console.log(`  ${i+1}/${cases.length} | 差异: ${casesWithDiffs} | ${((Date.now()-start)/1000).toFixed(0)}s`);
  }
}

const elapsed = ((Date.now() - start) / 1000).toFixed(1);
const accuracy = (matchedFields / totalFields * 100).toFixed(2);

console.log(`\n${'='.repeat(60)}`);
console.log(`  深度验证 ${cases.length} 例 · 字段准确率 ${accuracy}%`);
console.log(`  有差异的案例: ${casesWithDiffs}/${cases.length}`);
console.log(`  耗时: ${elapsed}s`);
console.log(`${'='.repeat(60)}`);

if (allDiffs.length > 0) {
  console.log(`\n按字段类型的差异分布:`);
  const sorted = Object.entries(diffByField).sort((a, b) => b[1] - a[1]);
  for (const [field, count] of sorted) {
    console.log(`  ${field}: ${count}`);
  }
  
  console.log(`\n差异详情 (前20):`);
  for (const d of allDiffs.slice(0, 20)) {
    const date = `${d.id} ${d.date} [${d.focus}]`;
    console.log(`\n  📍 ${date}`);
    for (const df of d.diffs.slice(0, 5)) {
      console.log(`     ${df.field}: REF=${df.ref}  ML=${df.ml}`);
    }
    if (d.diffs.length > 5) console.log(`     ... +${d.diffs.length - 5} more`);
  }
}

// Save report
fs.mkdirSync('test/output', { recursive: true });
fs.writeFileSync('test/output/deep-validation.json', JSON.stringify({
  summary: { total_cases: cases.length, cases_with_diffs: casesWithDiffs, field_accuracy: accuracy, elapsed },
  diffByField,
  details: allDiffs,
}, null, 2));

console.log(`\n完整报告: test/output/deep-validation.json`);
process.exit(allDiffs.length > 0 ? 1 : 0);
