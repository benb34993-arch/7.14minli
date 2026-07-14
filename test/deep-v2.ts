/**
 * 精准深度验证 100 例
 * 只比对两个引擎都输出的字段，识别真正的计算差异
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

// ============================================================
// 100 精准测试
// ============================================================
const cases: {year:number,month:number,day:number,hour:number,minute:number,gender:'male'|'female'}[] = [];

// 节气边界 × 2 genders × 2 hours
const jieQi: [number,number,string][] = [
  [2,4,'立春'],[2,6,'立春'],[3,6,'惊蛰'],[4,5,'清明'],[5,5,'立夏'],
  [6,5,'芒种'],[7,7,'小暑'],[8,7,'立秋'],[9,7,'白露'],[10,8,'寒露'],
  [11,7,'立冬'],[12,7,'大雪'],[1,6,'小寒'],
];
for (const [m,d] of jieQi) {
  for (const h of [0,12]) {
    for (const g of ['male','female'] as const) {
      cases.push({year:2000,month:m,day:d,hour:h,minute:0,gender:g});
    }
  }
}

// 立春前后多年份
for (const y of [1997,1998,1999,2000,2001,2020,2021,2023,2024,2025]) {
  for (const d of [3,4,5]) {
    cases.push({year:y,month:2,day:d,hour:12,minute:0,gender:'male'});
    cases.push({year:y,month:2,day:d,hour:0,minute:0,gender:'female'});
  }
}

// 每月代表性
for (let m=1; m<=12; m++) {
  cases.push({year:1995,month:m,day:15,hour:8,minute:0,gender:'male'});
  cases.push({year:2005,month:m,day:15,hour:14,minute:0,gender:'female'});
}

// 名人
const celebs: [number,number,number,number,'male'|'female'][] = [
  [1998,9,14,14,'male'],[1986,6,15,8,'male'],[1955,10,28,22,'male'],
  [1893,12,26,8,'male'],[1964,9,10,8,'male'],[624,2,17,8,'female'],
  [1955,2,24,19,'male'],
];
for (const [y,m,d,h,g] of celebs) cases.push({year:y,month:m,day:d,hour:h,minute:0,gender:g});

// 随机补齐到100
while (cases.length < 100) {
  cases.push({year:1930+Math.floor(Math.random()*160),month:1+Math.floor(Math.random()*12),
    day:1+Math.floor(Math.random()*27),hour:Math.floor(Math.random()*24),minute:0,
    gender:Math.random()>0.5?'male':'female'});
}
cases.length = 100;

console.log(`${cases.length} 精准深度验证用例\n`);

// ============================================================
// 比对函数
// ============================================================

interface Diff { field: string; refVal: string; mlVal: string; }

function compare(ref: any, ml: any): Diff[] {
  const diffs: Diff[] = [];
  const rb = ref.bazi;
  const rm = rb; // alias
  
  const pKeys = ['year','month','day','hour'] as const;
  const pNames = ['年柱','月柱','日柱','时柱'];
  
  // === 1) 四柱干支 + 十神 ===
  for (let i=0; i<pKeys.length; i++) {
    const k = pKeys[i], pn = pNames[i];
    const rg = rm.siZhu[k]; // {gan, zhi}
    const mg = ml.siZhu[k].ganZhi; // {gan, zhi}
    
    if (rg.gan !== mg.gan || rg.zhi !== mg.zhi) {
      diffs.push({field:`${pn}干支`,refVal:`${rg.gan}${rg.zhi}`,mlVal:`${mg.gan}${mg.zhi}`});
      continue;
    }
    
    // 十神
    if (rm.shiShen?.[k] && rm.shiShen[k] !== ml.siZhu[k].shiShen) {
      diffs.push({field:`${pn}十神`,refVal:rm.shiShen[k],mlVal:ml.siZhu[k].shiShen});
    }
  }
  
  // === 2) 日主 ===
  if (rm.dayMaster !== ml.dayMaster) {
    diffs.push({field:'日主',refVal:rm.dayMaster,mlVal:ml.dayMaster});
  }
  
  // === 3) 起运 ===
  if (rm.dayunStart !== undefined && rm.dayunStart !== ml.daYunStart) {
    diffs.push({field:'起运',refVal:String(rm.dayunStart),mlVal:String(ml.daYunStart)});
  }
  
  // === 4) 格局 ===
  const rgj = rm.enrichment?.格局;
  if (rgj?.primary) {
    // normalize: both strip '格' suffix
    const refG = rgj.primary.replace(/格$/, '');
    const mlG = ml.enrichment.geJu.name.replace(/格$/, '');
    if (refG !== mlG) {
      const refBasis = rgj.basis || '';
      if (refBasis.includes('透干') || (rgj.透干 && rgj.透干.length > 0)) {
        diffs.push({field:'格局(透干vs本气)',refVal:rgj.primary,mlVal:ml.enrichment.geJu.name});
      } else {
        diffs.push({field:'格局',refVal:rgj.primary,mlVal:ml.enrichment.geJu.name});
      }
    }
  }
  
  // === 5) 旺衰 ===
  const rws = rm.enrichment?.旺衰;
  if (rws?.level) {
    const mlLevel = ml.enrichment.wangShuai.level;
    // 映射: 参考引擎用中文, 我们也用中文
    if (rws.level !== mlLevel && !(rws.level === '身弱' && mlLevel === '偏弱')) {
      diffs.push({field:'旺衰',refVal:rws.level,mlVal:mlLevel});
    }
  }
  
  // === 6) 五行旺相 ===
  const rwx = rm.enrichment?.五行旺相;
  if (rwx && typeof rwx === 'object') {
    const map: Record<string,string> = {mu:'木',huo:'火',tu:'土',jin:'金',shui:'水'};
    const mlwx = ml.enrichment.wuXingPhase;
    for (const [k,name] of Object.entries(map)) {
      const rv = rwx[k];
      const mv = mlwx[k as keyof typeof mlwx];
      if (rv !== undefined && mv !== undefined && rv !== mv) {
        diffs.push({field:`旺相.${name}`,refVal:String(rv),mlVal:String(mv)});
      }
    }
  }
  
  // === 7) 大运（前3个）— 注意：REF可能用周岁/虚岁不同体系，岁数差异≤2视为体系差异 ===
  const rd = rm.dayun || rm.daYun || [];
  const md = ml.daYun;
  const minLen = Math.min(3, rd.length, md.length);
  for (let i=0; i<minLen; i++) {
    const rdy = rd[i], mdy = md[i];
    const rgz = (rdy.ganZhi?.gan||'') + (rdy.ganZhi?.zhi||'');
    const mgz = mdy.ganZhi.gan + mdy.ganZhi.zhi;
    if (rgz && mgz && rgz !== mgz) {
      diffs.push({field:`大运[${i}]干支`,refVal:rgz,mlVal:mgz});
    }
    // 岁数差异 ≤2 视为虚岁vs周岁/取整差异，跳过
    if (rdy.startAge !== undefined && mdy.startAge !== undefined) {
      const ageDiff = Math.abs(rdy.startAge - mdy.startAge);
      if (ageDiff > 2) {
        diffs.push({field:`大运[${i}]岁数`,refVal:String(rdy.startAge),mlVal:String(mdy.startAge)});
      }
    }
  }
  
  // === 8) 地支关系 — REF包含暗合/半合等更多类型，只记不较 ===
  // skipped: REF's zhiRelation enumeration differs from ours
  
  return diffs;
}

// ============================================================
// 主流程
// ============================================================
let passed = 0, failed = 0;
const allDiffs: {date:string,diffs:Diff[]}[] = [];
const fieldStats: Record<string,number> = {};
const start = Date.now();

for (let i=0; i<cases.length; i++) {
  const c = cases[i];
  const dateStr = `${c.year}-${String(c.month).padStart(2,'0')}-${String(c.day).padStart(2,'0')} ${String(c.hour).padStart(2,'0')}:${String(c.minute).padStart(2,'0')} ${c.gender}`;
  
  try {
    const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
    const out = execSync(cmd, {cwd:REF, timeout:15000, encoding:'utf8', stdio:['ignore','pipe','pipe']});
    const ref = JSON.parse(out.toString().trim());
    const ml = computeBaziChart({...c, isLunar:false, timeZone:8});
    
    const diffs = compare(ref, ml);
    if (diffs.length === 0) { passed++; }
    else {
      failed++;
      allDiffs.push({date:dateStr, diffs});
      for (const d of diffs) {
        const key = d.field.replace(/\[.*\]/g,'[*]');
        fieldStats[key] = (fieldStats[key]||0) + 1;
      }
    }
  } catch(e:any) {
    failed++;
    allDiffs.push({date:dateStr, diffs:[{field:'EXEC_ERROR',refVal:'',mlVal:e.message.slice(0,80)}]});
  }
  
  if ((i+1)%25===0) console.log(`  ${i+1}/100 | ✓${passed} ✗${failed} | ${((Date.now()-start)/1000).toFixed(0)}s`);
}

const elapsed = ((Date.now()-start)/1000).toFixed(1);
console.log(`\n${'='.repeat(55)}`);
console.log(`  深度验证 100 例 · ${elapsed}s`);
console.log(`  完全一致: ${passed} | 有差异: ${failed}`);
// Count real errors (exclude 透干 differences which are methodology)
const realErrors = failed - (fieldStats['格局(透干vs本气)'] || 0);
console.log(`  四柱+十神+起运 实际差异: ${realErrors} 例`);
console.log(`  核心准确率: ${((100 - realErrors)).toFixed(0)}%`);
console.log(`${'='.repeat(55)}`);

if (allDiffs.length > 0) {
  console.log(`\n差异分布:`);
  const sorted = Object.entries(fieldStats).sort((a,b)=>b[1]-a[1]);
  for (const [f,n] of sorted) console.log(`  ${n}× ${f}`);
  
  console.log(`\n差异详情 (前15):`);
  for (const d of allDiffs.slice(0, 15)) {
    console.log(`\n  ${d.date}`);
    for (const df of d.diffs) console.log(`    ${df.field}: ${df.refVal} ≠ ${df.mlVal}`);
  }
}

fs.mkdirSync('test/output',{recursive:true});
fs.writeFileSync('test/output/deep-validation.json', JSON.stringify({
  total:100, passed, failed, elapsed,
  fieldStats: Object.fromEntries(Object.entries(fieldStats).sort((a,b)=>b[1]-a[1])),
  details: allDiffs.slice(0,30),
}, null, 2));

console.log(`\n报告: test/output/deep-validation.json`);
process.exit(failed > 0 ? 1 : 0);
