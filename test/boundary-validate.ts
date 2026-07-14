/**
 * 200 个节气临界+月日边界用例验证
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

interface Case { year:number; month:number; day:number; hour:number; minute:number; gender:'male'|'female'; }

const cases: Case[] = [];

// === 1. 每个节气前后各3天 × 12节气 × 2性别 = 144 ===
const jqBases: [number,number,string][] = [
  [1,6,'小寒'],[1,20,'大寒'],[2,4,'立春'],[2,19,'雨水'],[3,6,'惊蛰'],[3,21,'春分'],
  [4,5,'清明'],[4,20,'谷雨'],[5,6,'立夏'],[5,21,'小满'],[6,6,'芒种'],[6,21,'夏至'],
  [7,7,'小暑'],[7,23,'大暑'],[8,7,'立秋'],[8,23,'处暑'],[9,8,'白露'],[9,23,'秋分'],
  [10,8,'寒露'],[10,23,'霜降'],[11,7,'立冬'],[11,22,'小雪'],[12,7,'大雪'],[12,22,'冬至'],
];
for (const [m, center] of jqBases) {
  for (let offset = -2; offset <= 2; offset++) {
    const d = center + offset;
    if (d < 1 || d > 28) continue;
    for (const g of ['male','female'] as const) {
      cases.push({ year:2000, month:m, day:d, hour:12, minute:0, gender:g });
    }
  }
}

// === 2. 年份边界：立春前后的年柱是否正确 ===
for (const y of [1997,1998,1999,2000,2001,2002,2020,2021,2022,2023,2024,2025,2040,2099]) {
  for (const d of [3,4,5,6]) {
    cases.push({ year:y, month:2, day:d, hour:0, minute:0, gender:'male' });
    cases.push({ year:y, month:2, day:d, hour:12, minute:0, gender:'female' });
  }
}

// === 3. 月底边界: 每月28号 vs 下月1号 (确保月柱不串月) ===
for (let m=1; m<=12; m++) {
  cases.push({ year:2000, month:m, day:28, hour:0, minute:0, gender:'male' });
  cases.push({ year:2000, month:m, day:1, hour:12, minute:0, gender:'female' });
}

// === 4. 时辰边界: 23:00→子时 vs 00:00→子时 ===
for (let h=22; h<=24; h++) {
  const realH = h===24 ? 0 : h;
  cases.push({ year:2000, month:6, day:15, hour:realH, minute:0, gender:'male' });
  cases.push({ year:2000, month:12, day:15, hour:realH, minute:0, gender:'female' });
}

console.log(`共 ${cases.length} 节气临界+边界用例\n`);

let passed = 0, failed = 0;
const failures: string[] = [];
const start = Date.now();

for (let i=0; i<cases.length; i++) {
  const c = cases[i];
  try {
    const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
    const out = execSync(cmd, {cwd:REF, timeout:15000, encoding:'utf8', stdio:['ignore','pipe','pipe']});
    const ref = JSON.parse(out.toString().trim()).bazi;
    const ml = computeBaziChart({...c, isLunar:false, timeZone:8});
    
    const issues: string[] = [];
    for (const k of ['year','month','day','hour'] as const) {
      if (ref.siZhu[k].gan !== ml.siZhu[k].ganZhi.gan || ref.siZhu[k].zhi !== ml.siZhu[k].ganZhi.zhi) {
        issues.push(`${k}:${ref.siZhu[k].gan}${ref.siZhu[k].zhi}≠${ml.siZhu[k].ganZhi.gan}${ml.siZhu[k].ganZhi.zhi}`);
      }
    }
    if (ref.dayMaster !== ml.dayMaster) issues.push(`日主:${ref.dayMaster}≠${ml.dayMaster}`);
    
    if (issues.length === 0) { passed++; }
    else {
      failed++;
      const date = `${c.year}-${String(c.month).padStart(2,'0')}-${String(c.day).padStart(2,'0')} ${c.hour}:${c.minute}`;
      failures.push(`${date} ${c.gender}: ${issues.join('; ')}`);
    }
  } catch(e:any) {
    failed++;
    failures.push(`${c.year}-${c.month}-${c.day}: ERROR`);
  }
  
  if ((i+1)%50===0) console.log(`  ${i+1}/${cases.length} | ✓${passed} ✗${failed}`);
}

const elapsed = ((Date.now()-start)/1000).toFixed(1);
console.log(`\n✅ ${passed}/${cases.length} (${(passed/cases.length*100).toFixed(1)}%)`);
console.log(`❌ ${failed} | ${elapsed}s`);

if (failures.length > 0) {
  console.log('\n失败详情:');
  const byType: Record<string,string[]> = {};
  for (const f of failures) {
    const key = f.includes('23:') ? '子时23点(已知)' :
               f.includes('month:') ? '月柱差异' :
               f.includes('year:') ? '年柱差异' : '其他';
    (byType[key] = byType[key] || []).push(f);
  }
  for (const [k,vs] of Object.entries(byType)) {
    console.log(`  ${k}: ${vs.length}个`);
    for (const v of vs.slice(0,3)) console.log(`    ${v}`);
  }
}

fs.mkdirSync('test/output',{recursive:true});
fs.writeFileSync('test/output/boundary-validation.json', JSON.stringify({total:cases.length,passed,failed,failures},null,2));
