/**
 * 小批量快速验证 — 50 用例
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

function refCalc(c: any) {
  const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
  const out = execSync(cmd, { cwd: REF, timeout: 15000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
  return JSON.parse(out.toString().trim()).bazi;
}

// 50 diverse cases
const cases: any[] = [
  // 系统覆盖
  {year:2000,month:1,day:15,hour:0,minute:0,gender:'male'},
  {year:2000,month:3,day:15,hour:6,minute:0,gender:'female'},
  {year:2000,month:6,day:15,hour:12,minute:0,gender:'male'},
  {year:2000,month:9,day:15,hour:18,minute:0,gender:'female'},
  {year:2000,month:12,day:15,hour:0,minute:0,gender:'male'},
  // 名人
  {year:1998,month:9,day:14,hour:14,minute:40,gender:'male'},
  {year:1955,month:10,day:28,hour:22,minute:0,gender:'male'},
  {year:1893,month:12,day:26,hour:8,minute:0,gender:'male'},
  {year:624,month:2,day:17,hour:8,minute:0,gender:'female'},
  // 年代跨越
  {year:1920,month:1,day:15,hour:12,minute:0,gender:'male'},
  {year:1940,month:4,day:15,hour:12,minute:0,gender:'female'},
  {year:1960,month:7,day:15,hour:12,minute:0,gender:'male'},
  {year:1980,month:10,day:15,hour:12,minute:0,gender:'female'},
  {year:2020,month:1,day:15,hour:12,minute:0,gender:'male'},
  {year:2080,month:12,day:15,hour:12,minute:0,gender:'female'},
  // 节气边界
  {year:2000,month:2,day:3,hour:12,minute:0,gender:'male'},
  {year:2000,month:2,day:5,hour:12,minute:0,gender:'male'},
  {year:2000,month:8,day:7,hour:12,minute:0,gender:'male'},
  {year:2000,month:8,day:9,hour:12,minute:0,gender:'male'},
  // 更多月份
  {year:2000,month:2,day:28,hour:8,minute:0,gender:'male'},
  {year:2000,month:4,day:1,hour:10,minute:0,gender:'female'},
  {year:2000,month:5,day:20,hour:14,minute:0,gender:'male'},
  {year:2000,month:7,day:10,hour:16,minute:0,gender:'female'},
  {year:2000,month:10,day:25,hour:20,minute:0,gender:'male'},
  {year:2000,month:11,day:5,hour:22,minute:0,gender:'female'},
  // 随机
  {year:1986,month:6,day:15,hour:8,minute:0,gender:'male'},
  {year:1975,month:3,day:22,hour:6,minute:0,gender:'female'},
  {year:1950,month:12,day:1,hour:0,minute:0,gender:'male'},
  {year:1935,month:8,day:14,hour:18,minute:0,gender:'female'},
  // 更多
  {year:1990,month:1,day:1,hour:0,minute:0,gender:'male'},
  {year:1995,month:5,day:10,hour:6,minute:0,gender:'female'},
  {year:2005,month:8,day:20,hour:12,minute:0,gender:'male'},
  {year:2010,month:11,day:30,hour:18,minute:0,gender:'female'},
  {year:2015,month:3,day:8,hour:8,minute:0,gender:'male'},
  {year:2025,month:6,day:18,hour:14,minute:0,gender:'female'},
  {year:2030,month:9,day:28,hour:20,minute:0,gender:'male'},
  {year:2040,month:12,day:31,hour:23,minute:0,gender:'female'},
  {year:1900,month:1,day:1,hour:12,minute:0,gender:'male'},
  {year:2099,month:12,day:31,hour:12,minute:0,gender:'female'},
  {year:2000,month:2,day:29,hour:12,minute:0,gender:'male'},
  {year:2004,month:2,day:29,hour:12,minute:0,gender:'female'},
];

let passed = 0, failed = 0;
const diffs: string[] = [];

for (const c of cases) {
  try {
    const ref = refCalc(c);
    const ml = computeBaziChart({...c, isLunar:false, timeZone:8});
    
    const issues: string[] = [];
    for (const k of ['year','month','day','hour'] as const) {
      if (ref.siZhu[k].gan !== ml.siZhu[k].ganZhi.gan || ref.siZhu[k].zhi !== ml.siZhu[k].ganZhi.zhi) {
        issues.push(`${k}:${ref.siZhu[k].gan}${ref.siZhu[k].zhi}≠${ml.siZhu[k].ganZhi.gan}${ml.siZhu[k].ganZhi.zhi}`);
      }
    }
    if (ref.dayMaster !== ml.dayMaster) issues.push(`日主:${ref.dayMaster}≠${ml.dayMaster}`);
    if (ref.dayunStart !== ml.daYunStart) issues.push(`起运:${ref.dayunStart}≠${ml.daYunStart}`);
    
    if (issues.length === 0) {
      passed++;
    } else {
      failed++;
      diffs.push(`${c.year}-${c.month}-${c.day} ${c.hour}:${c.minute} ${c.gender}: ${issues.join('; ')}`);
    }
  } catch(e:any) {
    failed++;
    diffs.push(`${c.year}-${c.month}-${c.day}: ERROR ${e.message}`);
  }
}

console.log(`✅ ${passed} 通过 | ❌ ${failed} 失败`);
if (diffs.length > 0) {
  console.log('\n失败详情:');
  for (const d of diffs.slice(0, 10)) console.log(`  ${d}`);
  if (diffs.length > 10) console.log(`  ... +${diffs.length-10} more`);
}
