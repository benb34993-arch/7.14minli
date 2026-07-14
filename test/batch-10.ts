/**
 * 10 个历史命例排盘
 */
import { computeBaziChart } from '../src/engine/calculator.js';
import { execSync } from 'child_process';

const REF = 'C:/Users/ssm/AppData/Local/hermes/skills/bazi-ziwei/calculator';

const cases = [
  { id: '#1 朱元璋', year: 1328, month: 10, day: 21, hour: 14, minute: 0, gender: 'male' as const, place: '安徽凤阳' },
  { id: '#2 朱熹',   year: 1130, month: 10, day: 18, hour: 12, minute: 0, gender: 'male' as const, place: '福建尤溪' },
  { id: '#3 竺可桢', year: 1890, month: 3,  day: 7,  hour: 4,  minute: 0, gender: 'male' as const, place: '浙江绍兴' },
  { id: '#4 ?',      year: 1936, month: 10, day: 20, hour: 8,  minute: 0, gender: 'male' as const, place: '南京' },
  { id: '#5 郑成功', year: 1624, month: 8,  day: 27, hour: 8,  minute: 0, gender: 'male' as const, place: '日本平户' },
  { id: '#6 郑板桥', year: 1693, month: 11, day: 22, hour: 0,  minute: 0, gender: 'male' as const, place: '江苏兴化' },
  { id: '#7 ?',      year: 1915, month: 6,  day: 27, hour: 12, minute: 0, gender: 'male' as const, place: '江苏扬州' },
  { id: '#8 张之洞', year: 1837, month: 9,  day: 2,  hour: 12, minute: 0, gender: 'male' as const, place: '贵州兴义府' },
  { id: '#9 ?',      year: 1981, month: 10, day: 5,  hour: 12, minute: 0, gender: 'male' as const, place: '北京' },
  { id: '#10 ?',     year: 1983, month: 4,  day: 1,  hour: 16, minute: 0, gender: 'male' as const, place: '福建龙岩' },
];

for (const c of cases) {
  console.log(`\n${'═'.repeat(70)}`);
  console.log(`  ${c.id} · ${c.place}`);
  console.log(`  公历 ${c.year}-${String(c.month).padStart(2,'0')}-${String(c.day).padStart(2,'0')} ${String(c.hour).padStart(2,'0')}:${String(c.minute).padStart(2,'0')} · 乾造`);
  console.log(`${'═'.repeat(70)}`);
  
  try {
    const ml = computeBaziChart({ ...c, isLunar: false, timeZone: 8 });
    
    // 节气四柱
    const sz = ml.siZhu;
    const bazi = `${sz.year.ganZhi.gan}${sz.year.ganZhi.zhi} ${sz.month.ganZhi.gan}${sz.month.ganZhi.zhi} ${sz.day.ganZhi.gan}${sz.day.ganZhi.zhi} ${sz.hour.ganZhi.gan}${sz.hour.ganZhi.zhi}`;
    
    console.log(`\n  📅 八字四柱：${bazi}`);
    console.log(`  日主：${ml.dayMaster}木 · ${ml.enrichment.geJu.name} · ${ml.enrichment.wangShuai.level}（score ${ml.enrichment.wangShuai.score}）`);
    console.log(`  起运：${ml.daYunStart} 岁`);
    
    // 四柱详情
    console.log(`\n  ┌─────────┬────────┬────────┬──────────┬──────────┬──────────────┐`);
    console.log(`  │  宫位   │  干支   │  十神  │   纳音   │   星运   │  藏干(十神)  │`);
    console.log(`  ├─────────┼────────┼────────┼──────────┼──────────┼──────────────┤`);
    const keys = ['year','month','day','hour'] as const;
    const names = ['年柱','月柱','日柱','时柱'];
    for (let i=0; i<keys.length; i++) {
      const p = sz[keys[i]];
      const gz = `${p.ganZhi.gan}${p.ganZhi.zhi}`;
      const cg = p.cangGan.map(c => `${c.gan}(${c.shiShen})`).join(' ');
      console.log(`  │  ${names[i]}  │ ${gz.padEnd(6)} │ ${p.shiShen.padEnd(4)} │ ${p.naYin.padEnd(8)} │ ${p.zhangSheng.padEnd(8)} │ ${cg.padEnd(12)} │`);
    }
    console.log(`  └─────────┴────────┴────────┴──────────┴──────────┴──────────────┘`);
    
    // 大运
    console.log(`\n  🌊 大运`);
    const daYun = ml.daYun;
    for (let i=0; i<Math.min(8, daYun.length); i++) {
      const dy = daYun[i];
      const isCurrent = dy.startYear <= 2026 && dy.endYear >= 2026;
      const marker = isCurrent ? ' ← 当前' : '';
      console.log(`     ${isCurrent ? '▶' : ' '} ${dy.startYear}-${dy.endYear}  ${dy.ganZhi.gan}${dy.ganZhi.zhi}  (${dy.ganShiShen}/${dy.zhiShiShen})  ${dy.startAge}-${dy.startAge+9}岁${marker}`);
    }
    
    // 五行 & 关系
    const en = ml.enrichment;
    console.log(`\n  🎯 格局：${en.geJu.name}（${en.geJu.confidence}）→ ${en.geJu.basis}`);
    console.log(`  ⚖️ 旺衰：${en.wangShuai.level}（得令${en.wangShuai.dimensions.deLing} 长生${en.wangShuai.dimensions.changSheng} 得地${en.wangShuai.dimensions.deDi} 得势${en.wangShuai.dimensions.deShi}）`);
    console.log(`  🔥 调候：${en.tiaoHou.yongShen.join('、')} — ${en.tiaoHou.explanation}`);
    
    const wx = en.wuXingPhase;
    const wc = en.wuXingCount;
    console.log(`  🌿 五行：木${wx.mu}(${wc.mu}) 火${wx.huo}(${wc.huo}) 土${wx.tu}(${wc.tu}) 金${wx.jin}(${wc.jin}) 水${wx.shui}(${wc.shui})`);
    
    // 地支关系
    const zr = en.zhiRelations;
    if (zr.length > 0) {
      const rels = zr.map(r => `${r.type}(${r.zhiPair?.join('')||r.zhiGroup?.join('')||''})`).join(' · ');
      console.log(`  ⛓️ 地支：${rels}`);
    }
    
    // 整柱
    const pj = en.pillarJudgments;
    console.log(`  📐 整柱：年${pj.year} · 月${pj.month} · 日${pj.day} · 时${pj.hour}`);
    
  } catch (e: any) {
    console.log(`  ❌ 排盘失败：${e.message}`);
  }
}

console.log(`\n${'═'.repeat(70)}`);
console.log(`  ⚠️ 以上排盘基于 mingliresearch-agent v0.1.0 算法引擎`);
console.log(`  仅供文化研究与娱乐参考`);
console.log(`${'═'.repeat(70)}\n`);
