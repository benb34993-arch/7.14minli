// quick debug
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';

const c = {year:1998,month:9,day:14,hour:14,minute:40,gender:'male'};

const ml = computeBaziChart({...c, isLunar:false, timeZone:8});

const refOut = execSync(
  `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`,
  { cwd: 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator', timeout: 5000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
);
const ref = JSON.parse(refOut.toString().trim());

console.log('=== MINGLI ===');
console.log('四柱:', ['year','month','day','hour'].map(k => ml.siZhu[k].ganZhi.gan+ml.siZhu[k].ganZhi.zhi).join(' '));
console.log('日主:', ml.dayMaster);
console.log('格局:', ml.enrichment.geJu.name);
console.log('起运:', ml.daYunStart);
console.log('十神:', ['year','month','day','hour'].map(k => ml.siZhu[k].shiShen).join(' '));

console.log('\n=== REFERENCE ===');
const rb = ref.bazi;
console.log('四柱:', ['year','month','day','hour'].map(k => rb.siZhu[k].gan+rb.siZhu[k].zhi).join(' '));
console.log('日主:', rb.dayMaster);
console.log('格局:', rb.enrichment?.格局?.primary + '格');
console.log('起运:', rb.dayunStart);
console.log('十神:', ['year','month','day','hour'].map(k => rb.shiShen[k]).join(' '));

// Manual comparison
console.log('\n=== DIFF ===');
for (const k of ['year','month','day','hour']) {
  const rg = rb.siZhu[k];
  const mg = ml.siZhu[k].ganZhi;
  if (rg.gan !== mg.gan || rg.zhi !== mg.zhi) console.log(`${k}: REF=${rg.gan}${rg.zhi} ML=${mg.gan}${mg.zhi} ❌`);
  else console.log(`${k}: ${rg.gan}${rg.zhi} ✅`);
}
console.log('日主:', rb.dayMaster === ml.dayMaster ? '✅' : `❌ REF=${rb.dayMaster} ML=${ml.dayMaster}`);
console.log('起运:', rb.dayunStart === ml.daYunStart ? '✅' : `❌ REF=${rb.dayunStart} ML=${ml.daYunStart}`);

// Check if ref has shiShen
console.log('\nref.shiShen keys:', Object.keys(rb.shiShen||{}));
console.log('ref.shiShen:', rb.shiShen);
