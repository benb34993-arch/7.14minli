/**
 * 补充30+知名人物命例 + 验证引擎修复
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';
import fs from 'fs';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

// 30+ 知名历史人物（来源：公开命理研究资料）
const celebs: {name:string,year:number,month:number,day:number,hour:number,minute:number,gender:'male'|'female'}[] = [
  {name:'康熙', year:1654, month:5, day:4, hour:10, minute:0, gender:'male'},
  {name:'雍正', year:1678, month:12, day:13, hour:4, minute:0, gender:'male'},
  {name:'乾隆', year:1711, month:9, day:25, hour:4, minute:0, gender:'male'},
  {name:'嘉庆', year:1760, month:11, day:13, hour:8, minute:0, gender:'male'},
  {name:'道光', year:1782, month:9, day:16, hour:6, minute:0, gender:'male'},
  {name:'咸丰', year:1831, month:7, day:17, hour:10, minute:0, gender:'male'},
  {name:'同治', year:1856, month:4, day:27, hour:8, minute:0, gender:'male'},
  {name:'光绪', year:1871, month:8, day:14, hour:10, minute:0, gender:'male'},
  {name:'溥仪', year:1906, month:2, day:7, hour:14, minute:0, gender:'male'},
  {name:'李白', year:701, month:5, day:19, hour:8, minute:0, gender:'male'},
  {name:'杜甫', year:712, month:2, day:12, hour:6, minute:0, gender:'male'},
  {name:'苏轼', year:1037, month:1, day:8, hour:8, minute:0, gender:'male'},
  {name:'王安石', year:1021, month:12, day:18, hour:8, minute:0, gender:'male'},
  {name:'岳飞', year:1103, month:3, day:24, hour:8, minute:0, gender:'male'},
  {name:'王阳明', year:1472, month:10, day:31, hour:8, minute:0, gender:'male'},
  {name:'纪晓岚', year:1724, month:8, day:3, hour:8, minute:0, gender:'male'},
  {name:'林则徐', year:1785, month:8, day:30, hour:8, minute:0, gender:'male'},
  {name:'左宗棠', year:1812, month:11, day:10, hour:8, minute:0, gender:'male'},
  {name:'李鸿章', year:1823, month:2, day:15, hour:8, minute:0, gender:'male'},
  {name:'袁世凯', year:1859, month:9, day:16, hour:8, minute:0, gender:'male'},
  {name:'鲁迅', year:1881, month:9, day:25, hour:6, minute:0, gender:'male'},
  {name:'胡适', year:1891, month:12, day:17, hour:8, minute:0, gender:'male'},
  {name:'老舍', year:1899, month:2, day:3, hour:8, minute:0, gender:'male'},
  {name:'钱学森', year:1911, month:12, day:11, hour:8, minute:0, gender:'male'},
  {name:'邓稼先', year:1924, month:6, day:25, hour:8, minute:0, gender:'male'},
  {name:'袁隆平', year:1930, month:9, day:7, hour:8, minute:0, gender:'male'},
  {name:'武则天', year:624, month:2, day:17, hour:8, minute:0, gender:'female'},
  {name:'慈禧', year:1835, month:11, day:29, hour:10, minute:0, gender:'female'},
  {name:'宋庆龄', year:1893, month:1, day:27, hour:6, minute:0, gender:'female'},
  {name:'邓丽君', year:1953, month:1, day:29, hour:6, minute:0, gender:'female'},
  {name:'林徽因', year:1904, month:6, day:10, hour:8, minute:0, gender:'female'},
  {name:'张爱玲', year:1920, month:9, day:30, hour:8, minute:0, gender:'female'},
  // 节气测试: 精确的节气前后日期
  ...Array.from({length:24}, (_,i)=>{
    const m = Math.floor(i/2)+1;
    const d = i%2===0 ? 3 : 7; // 3号或7号（靠近节气日）
    return {name:`节气${m}/${d}`, year:2000, month:m, day:d, hour:12, minute:0, gender:'male' as const};
  }),
];

console.log(`共 ${celebs.length} 名人+节气验证用例\n`);

let passed = 0, failed = 0;
const failures: string[] = [];

for (const c of celebs) {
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
    
    if (issues.length === 0) { passed++; }
    else {
      failed++;
      failures.push(`${c.name} ${c.year}-${c.month}-${c.day}: ${issues.join('; ')}`);
    }
  } catch(e:any) {
    failed++;
    failures.push(`${c.name}: ERROR ${e.message.slice(0,60)}`);
  }
}

const total = celebs.length;
console.log(`✅ ${passed}/${total} 通过 (${(passed/total*100).toFixed(1)}%)`);
console.log(`❌ ${failed} 失败`);
if (failures.length > 0) {
  console.log('\n失败详情:');
  for (const f of failures) console.log(`  ${f}`);
}

// 保存结果
fs.mkdirSync('test/output',{recursive:true});
fs.writeFileSync('test/output/celebrity-validation.json', JSON.stringify({total, passed, failed, failures}, null, 2));
