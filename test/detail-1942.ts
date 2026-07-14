import { computeBaziChart } from '../src/engine/calculator.js';

const c = { year: 1942, month: 8, day: 14, hour: 12, minute: 0, gender: 'male' as const, isLunar: false, timeZone: 8, useTrueSolarTime: true, longitude: 109.5 };
const ml = computeBaziChart(c);
const sz = ml.siZhu;
const en = ml.enrichment;

console.log(`\n${'═'.repeat(72)}`);
console.log(`  公历 1942-08-14 12:00 · 陕西延安 (109.5°E) · 真太阳时校正 · 乾造`);
console.log(`${'═'.repeat(72)}`);

console.log(`\n  📅 八字四柱：${sz.year.ganZhi.gan}${sz.year.ganZhi.zhi} ${sz.month.ganZhi.gan}${sz.month.ganZhi.zhi} ${sz.day.ganZhi.gan}${sz.day.ganZhi.zhi} ${sz.hour.ganZhi.gan}${sz.hour.ganZhi.zhi}`);
console.log(`  日主：${ml.dayMaster}（${({甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'} as any)[ml.dayMaster]}）`);
console.log(`  格局：${en.geJu.name}（${en.geJu.confidence}）`);
console.log(`  旺衰：${en.wangShuai.level}（score ${en.wangShuai.score}）`);
console.log(`  起运：${ml.daYunStart} 岁`);

// 四柱详情
console.log(`\n  ┌─────────┬────────┬────────┬──────────┬──────────┬────────────────────────┐`);
console.log(`  │  宫位   │  干支   │  十神  │   纳音   │   星运   │  藏干及其十神          │`);
console.log(`  ├─────────┼────────┼────────┼──────────┼──────────┼────────────────────────┤`);
const keys = ['year','month','day','hour'] as const;
const names = ['年柱','月柱','日柱','时柱'];
for (let i=0; i<keys.length; i++) {
  const p = sz[keys[i]];
  const gz = `${p.ganZhi.gan}${p.ganZhi.zhi}`;
  const cg = p.cangGan.map(c => `${c.gan}(${c.shiShen})`).join(' ');
  console.log(`  │  ${names[i]}  │ ${gz.padEnd(6)} │ ${p.shiShen.padEnd(4)} │ ${p.naYin.padEnd(8)} │ ${p.zhangSheng.padEnd(8)} │ ${cg.padEnd(22)} │`);
}
console.log(`  └─────────┴────────┴────────┴──────────┴──────────┴────────────────────────┘`);

// 真太阳时详情
const daysInMonth = [0,31,28,31,30,31,30,31,31,30,31,30,31];
let doy = 14;
for (let m=1; m<8; m++) doy += daysInMonth[m]!;
const B = (doy - 81) * 2 * Math.PI / 365;
const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
const lonCorr = (109.5 - 120) * 4;
const totalCorr = lonCorr + eot;
console.log(`\n  ☀️ 真太阳时校正：`);
console.log(`     钟表时间 12:00`);
console.log(`     经度修正: (109.5°-120°)×4 = ${lonCorr.toFixed(0)} 分钟`);
console.log(`     均时差: ${eot.toFixed(1)} 分钟`);
console.log(`     真太阳时 ≈ ${String(Math.floor((12*60+totalCorr)/60)).padStart(2,'0')}:${String(Math.round((12*60+totalCorr)%60)).padStart(2,'0')}`);

// 大运
console.log(`\n  🌊 大运（${ml.daYunStart}岁起运）：`);
for (let i=0; i<Math.min(10, ml.daYun.length); i++) {
  const dy = ml.daYun[i];
  const isCurrent = dy.startYear <= 2026 && dy.endYear >= 2026;
  const marker = isCurrent ? ' ← 当前' : '';
  console.log(`     ${isCurrent ? '▶' : ' '} ${dy.startYear}-${dy.endYear}  ${dy.ganZhi.gan}${dy.ganZhi.zhi}  (${dy.ganShiShen}/${dy.zhiShiShen})  ${dy.startAge}-${dy.startAge+9}岁${marker}`);
}

// 五行
const wx = en.wuXingPhase;
const wc = en.wuXingCount;
const wcc = en.wuXingCountWithCangGan;
console.log(`\n  🌿 五行旺相：木${wx.mu}(${wc.mu}/${wcc.mu.toFixed(1)}) · 火${wx.huo}(${wc.huo}/${wcc.huo.toFixed(1)}) · 土${wx.tu}(${wc.tu}/${wcc.tu.toFixed(1)}) · 金${wx.jin}(${wc.jin}/${wcc.jin.toFixed(1)}) · 水${wx.shui}(${wc.shui}/${wcc.shui.toFixed(1)})`);
console.log(`     （天干数/含藏干数）`);

// 旺衰四维
const ws = en.wangShuai;
console.log(`\n  ⚖️ 旺衰四维：得令${ws.dimensions.deLing} · 长生${ws.dimensions.changSheng} · 得地${ws.dimensions.deDi} · 得势${ws.dimensions.deShi}`);

// 格局
console.log(`\n  🎯 格局分析：`);
console.log(`     ${en.geJu.name}（置信度：${en.geJu.confidence}）`);
console.log(`     依据：${en.geJu.basis}`);

// 调候
console.log(`\n  🔥 调候用神：${en.tiaoHou.yongShen.join('、')}`);
console.log(`     ${en.tiaoHou.explanation}`);

// 天干关系
console.log(`\n  ⛓️ 天干关系：`);
for (const r of en.ganRelations) {
  console.log(`     ${r.type}：${r.ganPair.join('↔')}（${r.pillars.join('-')}柱）`);
}
if (en.ganRelations.length === 0) console.log(`     无特殊关系`);

// 地支关系
console.log(`\n  ⛓️ 地支关系：`);
for (const r of en.zhiRelations) {
  const desc = r.zhiPair ? r.zhiPair.join('') : (r.zhiGroup || []).join('');
  console.log(`     ${r.type}：${desc}（${r.pillars.join('-')}柱）${r.detail ? ' — ' + r.detail : ''}`);
}
if (en.zhiRelations.length === 0) console.log(`     无特殊关系`);

// 整柱判定
const pj = en.pillarJudgments;
console.log(`\n  📐 整柱判定：`);
console.log(`     年柱：${pj.year} · 月柱：${pj.month} · 日柱：${pj.day} · 时柱：${pj.hour}`);

// 流年（当前±3）
console.log(`\n  📅 近六年流年：`);
for (let y=2024; y<=2029; y++) {
  const age = y - 1942;
  // Find the liunian
  let found = false;
  for (const dy of ml.daYun) {
    for (const ln of dy.liuNian) {
      if (ln.year === y) {
        console.log(`     ${y}年（${age}岁）· ${ln.ganZhi.gan}${ln.ganZhi.zhi}年 · 大运${dy.ganZhi.gan}${dy.ganZhi.zhi}`);
        found = true;
        break;
      }
    }
    if (found) break;
  }
  if (!found) console.log(`     ${y}年（${age}岁）· 数据缺失`);
}

console.log(`\n${'─'.repeat(72)}`);
console.log(`  ⚠️ 基于 mingliresearch-agent v0.2.0 · 真太阳时已启用 · 仅供文化研究参考`);
console.log(`${'─'.repeat(72)}\n`);
