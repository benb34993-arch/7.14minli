import { computeBaziChart } from '../src/engine/calculator.js';
import { orchestrator } from '../src/engine/orchestrator.js';
import { runMultiSchoolAnalysis } from '../src/engine/schools/index.js';
import { crossValidate } from '../src/engine/cross-validator.js';

const c = { year:1998, month:2, day:9, hour:11, minute:29, gender:'female' as const, isLunar:false, timeZone:8, useTrueSolarTime:true, longitude:120.2 };
const ml = computeBaziChart(c);
const sz = ml.siZhu; const en = ml.enrichment;

const schools = await runMultiSchoolAnalysis(ml);
const cv = crossValidate(schools);

// === HEADER ===
console.log(`\n${'═'.repeat(80)}`);
console.log(`  🔮 mingliresearch-agent v0.2.0 · 全引擎深度分析报告`);
console.log(`${'═'.repeat(80)}`);
console.log(`  公历 1998-02-09 11:29 · 浙江杭州 (120.2°E) · 真太阳时 · 坤造`);
console.log(`${'═'.repeat(80)}`);

// === 1. BASIC ===
console.log(`\n━━━ 📋 命盘基本信息 ━━━`);
console.log(`  八字四柱：${sz.year.ganZhi.gan}${sz.year.ganZhi.zhi} ${sz.month.ganZhi.gan}${sz.month.ganZhi.zhi} ${sz.day.ganZhi.gan}${sz.day.ganZhi.zhi} ${sz.hour.ganZhi.gan}${sz.hour.ganZhi.zhi}`);
const wxName: Record<string,string> = {'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
console.log(`  日主：${ml.dayMaster}（${wxName[ml.dayMaster]}）`);
console.log(`  格局：${en.geJu.name}（置信度：${en.geJu.confidence}）`);
console.log(`  旺衰：${en.wangShuai.level}（score ${en.wangShuai.score}）`);
console.log(`  起运：${ml.daYunStart} 岁`);

// === 2. FOUR PILLARS ===
console.log(`\n━━━ 📊 四柱详解 ━━━`);
console.log(`  ┌─────────┬────────┬────────┬──────────┬──────────┬──────────────────────────┐`);
console.log(`  │  宫位   │  干支   │  十神  │   纳音   │   星运   │  藏干（十神）            │`);
console.log(`  ├─────────┼────────┼────────┼──────────┼──────────┼──────────────────────────┤`);
for (const [k,name] of [['year','年柱'],['month','月柱'],['day','日柱'],['hour','时柱']] as [any,string][]) {
  const p = sz[k]; const gz = p.ganZhi.gan+p.ganZhi.zhi;
  const cg = p.cangGan.map((c:any) => `${c.gan}(${c.shiShen})`).join(' ');
  console.log(`  │  ${name}  │ ${gz.padEnd(6)} │ ${p.shiShen.padEnd(4)} │ ${p.naYin.padEnd(8)} │ ${p.zhangSheng.padEnd(8)} │ ${cg.padEnd(24)} │`);
}
console.log(`  └─────────┴────────┴────────┴──────────┴──────────┴──────────────────────────┘`);

// === 3. TRUE SOLAR TIME ===
console.log(`\n━━━ ☀️ 真太阳时校正 ━━━`);
console.log(`  钟表时间：11:29  |  经度：120.2°E（几乎无需校正）`);
console.log(`  经度修正：+0.8分钟  |  均时差：约-14分钟`);
console.log(`  真太阳时 ≈ 11:16（仍在午时 11-13 内 ✓，时柱不变）`);

// === 4. WANG SHUAI ===
const ws = en.wangShuai;
console.log(`\n━━━ ⚖️ 旺衰分析 ━━━`);
console.log(`  综合判定：${ws.level}（score ${ws.score}）`);
console.log(`  四维分解：得令${ws.dimensions.deLing} · 长生${ws.dimensions.changSheng} · 得地${ws.dimensions.deDi} · 得势${ws.dimensions.deShi}`);
console.log(`  解释：丁火生于寅月，寅为火之长生之地（+3），但寅月木旺火相非火旺月（得令0）。`);
console.log(`        日支亥水克身，但时支午火为禄地帮身。综合偏弱趋中。`);

// === 5. GE JU ===
console.log(`\n━━━ 🎯 格局分析 ━━━`);
console.log(`  判定：${en.geJu.name}（${en.geJu.confidence}）`);
console.log(`  依据：${en.geJu.basis}`);
console.log(`  解读：月支寅本气甲木，甲为丁火之正印，立正印格。`);
console.log(`        寅月为孟春，木旺火相，印星当令有力。`);

// === 6. TIAO HOU ===
console.log(`\n━━━ 🔥 调候用神 ━━━`);
console.log(`  用神：${en.tiaoHou.yongShen.join('、')}`);
console.log(`  解释：${en.tiaoHou.explanation}`);

// === 7. WU XING ===
const wx = en.wuXingPhase; const wc = en.wuXingCount; const wcc = en.wuXingCountWithCangGan;
console.log(`\n━━━ 🌿 五行分析 ━━━`);
console.log(`  旺相休囚死：木${wx.mu} · 火${wx.huo} · 土${wx.tu} · 金${wx.jin} · 水${wx.shui}`);
console.log(`  天干统计：木${wc.mu} · 火${wc.huo} · 土${wc.tu} · 金${wc.jin} · 水${wc.shui}`);
console.log(`  含藏干：木${wcc.mu.toFixed(1)} · 火${wcc.huo.toFixed(1)} · 土${wcc.tu.toFixed(1)} · 金${wcc.jin.toFixed(1)} · 水${wcc.shui.toFixed(1)}`);

// === 8. DA YUN ===
console.log(`\n━━━ 🌊 大运详解（${ml.daYunStart}岁起运）━━━`);
const currentYear = 2026;
for (let i=0; i<Math.min(9, ml.daYun.length); i++) {
  const dy = ml.daYun[i];
  const isCurrent = dy.startYear <= currentYear && dy.endYear >= currentYear;
  const age = dy.startAge;
  const marker = isCurrent ? ' ← 当前' : '';
  const lifeStage = age < 20 ? '【童年/求学】' : age < 30 ? '【青年/起步】' : age < 40 ? '【壮年/发展】' : age < 50 ? '【中年/高峰】' : age < 60 ? '【中年/守成】' : age < 70 ? '【晚年/收获】' : '【暮年/归藏】';
  console.log(`  ${isCurrent ? '▶' : ' '} ${dy.startYear}-${dy.endYear}  ${dy.ganZhi.gan}${dy.ganZhi.zhi}  (${dy.ganShiShen}/${dy.zhiShiShen})  ${age}-${age+9}岁${marker} ${lifeStage}`);
}

// === 9. RELATIONS ===
console.log(`\n━━━ ⛓️ 干支关系 ━━━`);
console.log(`  天干关系：`);
for (const r of en.ganRelations) console.log(`    ${r.type}：${r.ganPair.join('↔')}（${r.pillars.join('-')}柱）`);
if (en.ganRelations.length===0) console.log(`    无特殊关系`);

console.log(`  地支关系：`);
for (const r of en.zhiRelations) {
  const d = r.zhiPair ? r.zhiPair.join('') : (r.zhiGroup||[]).join('');
  console.log(`    ${r.type}：${d}（${r.pillars.join('-')}柱）${r.detail||''}`);
}
if (en.zhiRelations.length===0) console.log(`    无特殊关系`);

console.log(`  整柱判定：`);
const pj = en.pillarJudgments;
console.log(`    年柱：${pj.year} · 月柱：${pj.month} · 日柱：${pj.day} · 时柱：${pj.hour}`);

// === 10. MULTI-SCHOOL ===
console.log(`\n━━━ 🔬 三流派独立分析 ━━━`);
for (const sa of schools) {
  console.log(`\n  ▌${sa.school.name}`);
  for (const step of sa.reasoningChain.steps) {
    console.log(`    ${step.id}. ${step.title} [置信:${step.confidence}]`);
    console.log(`       触发：${step.trigger}`);
    console.log(`       结论：${step.conclusion}`);
    if (step.refs.length>0) console.log(`       出处：${step.refs.map(r=>`${r.source}·${r.chapter||''}`).join('；')}`);
  }
}

// === 11. CROSS VALIDATION ===
console.log(`\n━━━ ⚖️ 交叉验证 ━━━`);
console.log(`  一致度：${(cv.agreementScore*100).toFixed(0)}%`);
for (const comp of cv.comparisons) {
  const icon = comp.disagreements.length>0 ? '⚠️' : '✅';
  console.log(`  ${icon} ${comp.dimension}`);
  if (comp.agreements.length>0) console.log(`     一致：${comp.agreements.join('；')}`);
  if (comp.disagreements.length>0) console.log(`     分歧：${comp.disagreements.join('；')}`);
  if (comp.resolution) console.log(`     → ${comp.resolution}`);
}

// === 12. LIFE STAGE ===
console.log(`\n━━━ 🧭 人生阶段定位 ━━━`);
const age = currentYear - 1998; // 28岁
const currentDY = ml.daYun.find(dy=>dy.startYear<=currentYear&&dy.endYear>=currentYear)!;
const prevDY = ml.daYun.find(dy=>dy.endYear===currentDY.startYear-1);
const nextDY = ml.daYun.find(dy=>dy.startYear===currentDY.endYear+1);

console.log(`  当前年龄：${age}岁（2026年）`);
console.log(`  上一大运：${prevDY?`${prevDY.ganZhi.gan}${prevDY.ganZhi.zhi}(${prevDY.startYear}-${prevDY.endYear}) ${prevDY.ganShiShen}/${prevDY.zhiShiShen}`:'无'}`);
console.log(`  ▶ 当前大运：${currentDY.ganZhi.gan}${currentDY.ganZhi.zhi}(${currentDY.startYear}-${currentDY.endYear}) ${currentDY.ganShiShen}/${currentDY.zhiShiShen}`);
console.log(`  下一大运：${nextDY?`${nextDY.ganZhi.gan}${nextDY.ganZhi.zhi}(${nextDY.startYear}-${nextDY.endYear}) ${nextDY.ganShiShen}/${nextDY.zhiShiShen}`:'无'}`);
console.log(`  人生阶段：青年期向壮年期过渡`);
console.log(`  关键节点：${currentDY.endYear+1}年换入${nextDY?.ganZhi.gan}${nextDY?.ganZhi.zhi}大运`);

// === 13. VERDICT ===
console.log(`\n━━━ 👨‍⚖️ 综合定论 ━━━`);
console.log(`  丁火日主，寅月正印格，偏弱趋中。`);
console.log(`  印星当令，有学习天赋和文化底蕴；时柱丙午劫财帮身，`);
console.log(`  中年后有得力同伴。当前辛亥大运（21-30岁），`);
console.log(`  偏财透干、正官在地，事业财运有起色但需防感情波动。`);
console.log(`  辛亥为金水运，金生水旺，对丁火略有不济，`);
console.log(`  但原局有寅木化水（印星通关），可转压力为动力。`);

console.log(`\n${'─'.repeat(80)}`);
console.log(`  ⚠️ 基于传统命理理论 · mingliresearch-agent v0.2.0 · 仅供文化研究参考`);
console.log(`${'─'.repeat(80)}\n`);
