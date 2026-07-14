/**
 * 完整 500+ 批量验证
 * 输出: test/output/full-validation.json
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';
const OUT = 'test/output/full-validation.json';

// Generate 520 diverse cases
function genCases() {
  const cs: any[] = [];
  let n = 0;
  
  // 系统覆盖: 每年12月×每月2天×3时辰×男女 = 12*2*3*2=144
  for (let m=1; m<=12; m++) {
    for (const d of [1, 15]) {
      for (const h of [0, 8, 16]) {
        for (const g of ['male','female']) {
          cs.push({id:`S${++n}`, year:2000, month:m, day:d, hour:h, minute:0, gender:g});
        }
      }
    }
  }
  
  // 年代跨越: 1900-2100, 每5年×四季
  for (let y=1900; y<=2100; y+=5) {
    for (const m of [1,4,7,10]) {
      cs.push({id:`Y${++n}`, year:y, month:m, day:15, hour:12, minute:0, gender:y%2===0?'male':'female'});
    }
  }
  
  // 节气边界
  const bds = [[2000,2,3],[2000,2,5],[2000,5,4],[2000,5,6],[2000,8,6],[2000,8,8],[2000,11,6],[2000,11,8],[2000,1,5],[2000,1,7]];
  for (const [y,m,d] of bds) {
    for (const g of ['male','female']) {
      for (const h of [0,12]) {
        cs.push({id:`B${++n}`, year:y, month:m, day:d, hour:h, minute:0, gender:g});
      }
    }
  }
  
  // 名人
  const celebs = [
    [1893,12,26,8,'male'],[1898,3,5,8,'male'],[1904,8,22,10,'male'],
    [1887,10,31,12,'male'],[1711,9,25,4,'male'],[1811,11,26,2,'male'],
    [1955,10,28,22,'male'],[1955,2,24,19,'male'],[1964,9,10,8,'male'],
    [1971,6,28,8,'male'],[1930,8,30,12,'male'],[1881,9,25,6,'male'],
    [1924,3,10,8,'male'],[624,2,17,8,'female'],[1835,11,29,10,'female'],
    [1893,1,27,6,'female'],[1953,1,29,6,'female'],[1998,9,14,14,'male'],
    [1986,6,15,8,'male'],
  ];
  for (const [y,m,d,h,g] of celebs) {
    cs.push({id:`C${++n}`, year:y, month:m, day:d, hour:h, minute:0, gender:g});
  }
  
  // 随机补齐
  while (cs.length < 520) {
    const y = 1920 + Math.floor(Math.random()*160);
    cs.push({id:`R${++n}`, year:y, month:1+Math.floor(Math.random()*12),
      day:1+Math.floor(Math.random()*27), hour:Math.floor(Math.random()*24), minute:0,
      gender:Math.random()>0.5?'male':'female'});
  }
  
  return cs;
}

// ============================================================
const cases = genCases();
console.log(`共 ${cases.length} 测试用例\n`);

let passed = 0, failed = 0, errors = 0;
const failures: any[] = [];
const start = Date.now();

for (let i=0; i<cases.length; i++) {
  const c = cases[i];
  try {
    const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
    const out = execSync(cmd, { cwd: REF, timeout: 15000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
    const ref = JSON.parse(out.toString().trim()).bazi;
    const ml = computeBaziChart({...c, isLunar:false, timeZone:8});
    
    const issues: string[] = [];
    for (const k of ['year','month','day','hour'] as const) {
      if (ref.siZhu[k].gan !== ml.siZhu[k].ganZhi.gan || ref.siZhu[k].zhi !== ml.siZhu[k].ganZhi.zhi) {
        issues.push(`${k}:${ref.siZhu[k].gan}${ref.siZhu[k].zhi}≠${ml.siZhu[k].ganZhi.gan}${ml.siZhu[k].ganZhi.zhi}`);
      }
    }
    if (ref.dayMaster !== ml.dayMaster) issues.push(`日主:${ref.dayMaster}≠${ml.dayMaster}`);
    if (ref.dayunStart !== ml.daYunStart) issues.push(`起运:${ref.dayunStart}≠${ml.daYunStart}`);
    
    if (issues.length === 0) { passed++; }
    else {
      failed++;
      failures.push({id:c.id, date:`${c.year}-${c.month}-${c.day} ${c.hour}:${c.minute}`, gender:c.gender, issues});
    }
  } catch(e:any) {
    errors++;
    failures.push({id:c.id, date:`${c.year}-${c.month}-${c.day}`, error:e.message.slice(0,100)});
  }
  
  if ((i+1)%100===0) {
    console.log(`  ${i+1}/${cases.length} | ✓${passed} ✗${failed} ⚠${errors} | ${((Date.now()-start)/1000).toFixed(0)}s`);
  }
}

const elapsed = ((Date.now()-start)/1000).toFixed(1);
const total = cases.length;
const ok = passed;
const bad = failed + errors;

console.log(`\n${'='.repeat(50)}`);
console.log(`  总计 ${total} | ✓ ${ok} (${(ok/total*100).toFixed(1)}%) | ✗ ${bad}`);
console.log(`  其中四柱差异 ${failed} | 运行错误 ${errors}`);
console.log(`  耗时 ${elapsed}s`);
console.log(`${'='.repeat(50)}`);

if (bad > 0) {
  // 按错误类型分类
  const byType: any = {};
  for (const f of failures) {
    if (f.error) { byType['exec-error'] = (byType['exec-error']||0)+1; continue; }
    for (const issue of f.issues) {
      const t = issue.split(':')[0];
      byType[t] = (byType[t]||0)+1;
    }
  }
  console.log('\n错误类型分布:');
  for (const [t, n] of Object.entries(byType).sort((a:any,b:any)=>b[1]-a[1])) {
    console.log(`  ${t}: ${n}`);
  }
  
  console.log('\n失败详情(前15):');
  for (const f of failures.slice(0,15)) {
    if (f.error) console.log(`  ❌ ${f.id} ${f.date}: ${f.error}`);
    else console.log(`  ❌ ${f.id} ${f.date} ${f.gender}: ${f.issues.join(' | ')}`);
  }
}

// 保存报告
fs.mkdirSync('test/output', {recursive:true});
fs.writeFileSync(OUT, JSON.stringify({total, passed:ok, failed:bad, failures: failures.slice(0,50), elapsed}, null, 2));
console.log(`\n完整报告: ${OUT}`);

process.exit(bad > 0 ? 1 : 0);
