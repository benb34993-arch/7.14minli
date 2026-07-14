// Quick debug: daYun comparison for 2000-02-04 male
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';
const c = { year: 2000, month: 2, day: 4, hour: 0, minute: 0, gender: 'male' as const };

const out = execSync(
  `node dist/run-chart.js --year=${c.year} --month=${c.month} --day=${c.day} --hour=${c.hour} --minute=${c.minute} --gender=${c.gender}`,
  { cwd: REF, timeout: 10000, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }
);
const ref = JSON.parse(out.toString().trim());
const ml = computeBaziChart({ ...c, isLunar: false, timeZone: 8 });

console.log('=== DA YUN START ===');
console.log('REF dayunStart:', ref.bazi.dayunStart);
console.log('ML  daYunStart:', ml.daYunStart);

console.log('\n=== REF DA YUN (first 3) ===');
const rd = ref.bazi.dayun || [];
for (let i=0; i<Math.min(3,rd.length); i++) {
  const d = rd[i];
  console.log(`[${i}] ganZhi: ${d.ganZhi?.gan||'?'}${d.ganZhi?.zhi||'?'}  startAge: ${d.startAge}  startYear: ${d.startYear}`);
}

console.log('\n=== ML DA YUN (first 3) ===');
for (let i=0; i<Math.min(3,ml.daYun.length); i++) {
  const d = ml.daYun[i];
  console.log(`[${i}] ganZhi: ${d.ganZhi.gan}${d.ganZhi.zhi}  startAge: ${d.startAge}  startYear: ${d.startYear}`);
}

console.log('\n=== ML DA YUN RAW (unfiltered) ===');
const { Lunar, Solar } = require('lunar-typescript');
const solar2 = Solar.fromYmdHms(c.year, c.month, c.day, c.hour, c.minute, 0);
const lunar2 = solar2.getLunar();
const ec2 = lunar2.getEightChar();
const yun2 = ec2.getYun(1); // male
console.log('yun.getStartYear():', yun2.getStartYear());
const arr = yun2.getDaYun();
console.log('daYun count:', arr.length);
for (let i=0; i<Math.min(3,arr.length); i++) {
  const dy2 = arr[i];
  console.log(`[${i}] getGanZhi: "${dy2.getGanZhi()}"  getStartAge: ${dy2.getStartAge()}`);
}
