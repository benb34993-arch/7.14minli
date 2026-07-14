/**
 * 高性能批量验证 — 单进程直接调用两个引擎
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const BAZI_ZIWEI_CALC = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

// 运行 bazi-ziwei 参考引擎
function runReference(c: {year:number,month:number,day:number,hour:number,minute:number,gender:string}) {
  const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
  try {
    const out = execSync(cmd, { cwd: BAZI_ZIWEI_CALC, timeout: 15000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const text = out.toString().trim();
    if (!text.startsWith('{')) throw new Error('Non-JSON output: ' + text.slice(0, 100));
    return JSON.parse(text);
  } catch (e: any) {
    return { error: e.message };
  }
}

// 运行 mingli 引擎
function runMingli(c: {year:number,month:number,day:number,hour:number,minute:number,gender:string}) {
  try {
    return computeBaziChart({
      year: c.year, month: c.month, day: c.day,
      hour: c.hour, minute: c.minute,
      gender: c.gender as 'male'|'female', isLunar: false, timeZone: 8
    });
  } catch (e: any) {
    return { error: e.message };
  }
}

// 比对
function compare(ref: any, ml: any, c: any): string[] {
  const diffs: string[] = [];
  if (ref.error) { diffs.push('REF_ERROR:' + ref.error.slice(0,60)); return diffs; }
  if ((ml as any).error) { diffs.push('ML_ERROR:' + (ml as any).error.slice(0,60)); return diffs; }
  
  const rb = ref.bazi;
  if (!rb) { diffs.push('REF_NO_BAZI'); return diffs; }
  
  for (const k of ['year','month','day','hour'] as const) {
    const rg = rb.siZhu[k];
    const mg = ml.siZhu[k].ganZhi;
    if (rg.gan !== mg.gan || rg.zhi !== mg.zhi) {
      diffs.push(`${k}:${rg.gan}${rg.zhi}≠${mg.gan}${mg.zhi}`);
    }
  }
  
  if (rb.dayMaster !== ml.dayMaster) diffs.push(`日主:${rb.dayMaster}≠${ml.dayMaster}`);
  if (rb.dayunStart !== ml.daYunStart) diffs.push(`起运:${rb.dayunStart}≠${ml.daYunStart}`);
  
  // 十神比對
  if (rb.shiShen) {
    for (const k of ['year','month','day','hour'] as const) {
      if (rb.shiShen[k] !== ml.siZhu[k].shiShen) {
        diffs.push(`十神.${k}:${rb.shiShen[k]}≠${ml.siZhu[k].shiShen}`);
      }
    }
  }
  
  // 格局比對
  if (ref.bazi?.enrichment?.格局?.primary) {
    const rg = ref.bazi.enrichment.格局.primary + '格';
    if (rg !== ml.enrichment.geJu.name) diffs.push(`格局:${rg}≠${ml.enrichment.geJu.name}`);
  }
  
  return diffs;
}

// 生成测试
function gen(): Array<{id:string,year:number,month:number,day:number,hour:number,minute:number,gender:string}> {
  const cs: any[] = [];
  
  // 系统性: 2000年 × 每月3天 × 4时 × 男女
  for (let m=1; m<=12; m++) {
    for (const d of [1,10,20]) {
      for (const h of [0,6,12,18]) {
        for (const g of ['male','female']) {
          cs.push({id:`s${cs.length+1}`,year:2000,month:m,day:d,hour:h,minute:0,gender:g});
        }
      }
    }
  }
  
  // 年份跨越: 1920-2080每10年
  for (let y=1920; y<=2080; y+=10) {
    for (const m of [1,4,7,10]) {
      cs.push({id:`y${cs.length+1}`,year:y,month:m,day:15,hour:12,minute:0,gender:y%2===0?'male':'female'});
    }
  }
  
  // 名人
  const celebs: any[] = [
    [1893,12,26,8,0,'male','毛泽东'],[1898,3,5,8,0,'male','周恩来'],
    [1904,8,22,10,0,'male','邓小平'],[1887,10,31,12,0,'male','蒋介石'],
    [1866,11,12,4,0,'male','孙中山'],[1811,11,26,2,0,'male','曾国藩'],
    [1711,9,25,4,0,'male','乾隆'],[1955,10,28,22,0,'male','比尔盖茨'],
    [1955,2,24,19,0,'male','乔布斯'],[1964,9,10,8,0,'male','马云'],
    [1971,6,28,8,0,'male','马斯克'],[624,2,17,8,0,'female','武则天'],
    [1835,11,29,10,0,'female','慈禧'],[1998,9,14,14,40,'male','用户'],
  ];
  for (const [y,m,d,h,min,g,name] of celebs) {
    cs.push({id:`名人-${name}`,year:y,month:m,day:d,hour:h,minute:min,gender:g});
  }
  
  // 节气边界
  const bds = [[2000,2,3],[2000,2,5],[2000,5,4],[2000,5,6],[2000,8,6],[2000,8,8],[2000,11,6],[2000,11,8]];
  for (const [y,m,d] of bds) {
    for (const g of ['male','female']) {
      cs.push({id:`节气${m}/${d}`,year:y,month:m,day:d,hour:12,minute:0,gender:g});
    }
  }
  
  // 随机补齐到560
  const need = Math.max(0, 560 - cs.length);
  for (let i=0; i<need; i++) {
    cs.push({id:`r${i}`,year:1930+Math.floor(Math.random()*150),month:1+Math.floor(Math.random()*12),
              day:1+Math.floor(Math.random()*27),hour:Math.floor(Math.random()*24),minute:0,
              gender:Math.random()>0.5?'male':'female'});
  }
  
  return cs;
}

// 主流程
console.log(`生成测试用例...`);
const cases = gen();
console.log(`共 ${cases.length} 个用例\n`);

const results: any = {total:cases.length,passed:0,failed:0,errors:[],byType:{} as any};
const start = Date.now();

for (let i=0; i<cases.length; i++) {
  const c = cases[i];
  try {
    const ref = runReference(c);
    const ml = runMingli(c);
    const diffs = compare(ref, ml, c);
    
    if (diffs.length === 0) {
      results.passed++;
    } else {
      results.failed++;
      const dt = diffs[0]?.split(':')[0] || 'other';
      if (!results.byType[dt]) results.byType[dt] = [];
      results.byType[dt].push({id:c.id, date:`${c.year}-${c.month}-${c.day} ${c.hour}:${c.minute}`, diffs});
      results.errors.push(`${c.id} ${diffs.join(' | ')}`);
    }
  } catch(e:any) {
    results.failed++;
    results.errors.push(`${c.id}: EXCEPTION ${e.message}`);
  }
  
  if ((i+1)%100===0) {
    const t = ((Date.now()-start)/1000).toFixed(1);
    console.log(`  ${i+1}/${cases.length} (${t}s) ✓${results.passed} ✗${results.failed}`);
  }
}

const t = ((Date.now()-start)/1000).toFixed(1);
console.log(`\n${'='.repeat(60)}`);
console.log(`  总计 ${cases.length} | ✓ ${results.passed} (${(results.passed/cases.length*100).toFixed(1)}%) | ✗ ${results.failed} | ${t}s`);
console.log(`${'='.repeat(60)}`);

if (results.failed > 0) {
  console.log(`\n按错误类型:`);
  for (const [type, items] of Object.entries(results.byType) as [string,any[]][]) {
    console.log(`  ${type}: ${items.length} 个`);
    // 显示前3个示例
    for (const item of items.slice(0,3)) {
      const short = item.diffs.filter((d:string)=>!d.includes('REF_ERROR')&&!d.includes('ML_ERROR')).join(', ');
      if (short) console.log(`    - ${item.id} | ${item.date} → ${short}`);
    }
  }
  
  console.log(`\n前20条失败:`);
  for (const e of results.errors.slice(0,20)) console.log(`  ❌ ${e}`);
  
  fs.writeFileSync('test/output/validation-results.json', JSON.stringify(results, null, 2));
  console.log(`\n完整报告: test/output/validation-results.json`);
}

process.exit(results.failed > 0 ? 1 : 0);
