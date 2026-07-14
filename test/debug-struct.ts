/**
 * Quick debug: 10 cases with full field-level comparison
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

const testCases = [
  { year: 1986, month: 6, day: 15, hour: 14, minute: 40, gender: 'male' as const },
  { year: 2000, month: 1, day: 15, hour: 12, minute: 0, gender: 'male' as const },
  { year: 2000, month: 6, day: 15, hour: 0, minute: 0, gender: 'female' as const },
  { year: 1960, month: 3, day: 1, hour: 8, minute: 0, gender: 'male' as const },
  { year: 1986, month: 6, day: 15, hour: 8, minute: 0, gender: 'male' as const },
];

for (const c of testCases) {
  console.log(`\n=== ${c.year}-${c.month}-${c.day} ${c.hour}:${c.minute} ${c.gender} ===`);
  
  // Reference
  const cmd = `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`;
  const out = execSync(cmd, { cwd: REF, timeout: 10000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
  const ref = JSON.parse(out.toString().trim());
  const rb = ref.bazi;
  
  // Mingli
  const ml = computeBaziChart({ ...c, isLunar: false, timeZone: 8 });
  
  // Print ref structure for year pillar
  console.log('REF year keys:', Object.keys(rb.siZhu.year));
  console.log('REF year cangGan:', JSON.stringify(rb.siZhu.year.cangGan || rb.siZhu.year.藏干));
  console.log('REF year zhangSheng:', rb.siZhu.year.zhangSheng);
  console.log('REF year naYin:', rb.siZhu.year.naYin);
  console.log('REF year ziZuo:', rb.siZhu.year.ziZuo);
  console.log('REF shiShen:', rb.shiShen);
  
  console.log('ML year cangGan:', ml.siZhu.year.cangGan.map(c => `${c.gan}(${c.shiShen})`).join(' '));
  console.log('ML year zhangSheng:', ml.siZhu.year.zhangSheng);
  console.log('ML year naYin:', ml.siZhu.year.naYin);
  console.log('ML year ziZuo:', ml.siZhu.year.ziZuo);
  console.log('ML year shiShen:', ml.siZhu.year.shiShen);
  
  // Check 藏干
  const rCangGan = rb.siZhu.year.cangGan || rb.siZhu.year.藏干 || [];
  const mCangGan = ml.siZhu.year.cangGan;
  console.log(`\n藏干比较:`);
  console.log(`  REF count=${rCangGan.length}, ML count=${mCangGan.length}`);
  if (rCangGan.length > 0) {
    console.log(`  REF[0]:`, JSON.stringify(rCangGan[0]));
    console.log(`  ML[0]:  gan=${mCangGan[0]?.gan} shiShen=${mCangGan[0]?.shiShen}`);
  }
  
  // 格局
  console.log(`\nREF enrichment keys:`, Object.keys(rb.enrichment || {}));
  if (rb.enrichment?.格局) {
    console.log(`REF 格局:`, JSON.stringify(rb.enrichment.格局));
  }
  console.log(`ML geJu:`, ml.enrichment.geJu.name);
}
