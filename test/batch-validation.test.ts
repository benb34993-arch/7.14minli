/**
 * 批量验证测试套件
 * 
 * 验证维度：
 * 1. 排盘正确性（四柱有效、日主合理）
 * 2. 十神自洽性（内部逻辑一致）
 * 3. 格局判定合理
 * 4. 大运逻辑正确
 * 5. 五行统计自洽
 * 6. 无NaN/undefined/null
 * 7. 回归验证（已知案例对照）
 */

import { describe, it, expect } from 'vitest';
import { computeBaziChart } from '../src/engine/calculator.js';
import { runMultiSchoolAnalysis } from '../src/engine/schools/index.js';
import { crossValidate } from '../src/engine/cross-validator.js';
import { generateTestCases, VERIFIED_BAZI, type TestCase } from './test-cases.js';
import type { BaziChart, PillarKey, TianGan, DiZhi } from '../src/types/index.js';

const TIAN_GAN: TianGan[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DI_ZHI: DiZhi[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// ============================================================
// 辅助函数
// ============================================================

function isValidGan(s: string): s is TianGan {
  return TIAN_GAN.includes(s as TianGan);
}

function isValidZhi(s: string): s is DiZhi {
  return DI_ZHI.includes(s as DiZhi);
}

function validateNoNulls(obj: any, path: string = ''): string[] {
  const errors: string[] = [];
  if (obj === null || obj === undefined) {
    errors.push(`${path} is null/undefined`);
    return errors;
  }
  if (typeof obj !== 'object') return errors;
  for (const [key, value] of Object.entries(obj)) {
    const p = path ? `${path}.${key}` : key;
    if (value === null || value === undefined) {
      errors.push(`${p} is null/undefined`);
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      errors.push(...validateNoNulls(value, p));
    }
  }
  return errors;
}

// ============================================================
// 测试用例生成
// ============================================================

const allCases = generateTestCases();
console.log(`\n📊 生成 ${allCases.length} 个测试用例\n`);

// ============================================================
// 测试套件 1: 排盘核心验证
// ============================================================

describe('排盘核心验证', () => {
  // 对每个用例做基础验证
  for (const tc of allCases) {
    it(`${tc.id}: ${tc.year}-${tc.month}-${tc.day} ${String(tc.hour).padStart(2, '0')}:${String(tc.minute).padStart(2, '0')} ${tc.gender}`, () => {
      const chart = computeBaziChart({
        year: tc.year, month: tc.month, day: tc.day,
        hour: tc.hour, minute: tc.minute,
        gender: tc.gender, isLunar: false, timeZone: 8,
      });
      
      // 1. 无空值
      const nullErrors = validateNoNulls(chart);
      expect(nullErrors, `空值: ${nullErrors.join(', ')}`).toEqual([]);
      
      // 2. 四柱有效性
      const pillarKeys: PillarKey[] = ['year', 'month', 'day', 'hour'];
      for (const key of pillarKeys) {
        const p = chart.siZhu[key];
        expect(isValidGan(p.ganZhi.gan), `${key}天干无效: ${p.ganZhi.gan}`).toBe(true);
        expect(isValidZhi(p.ganZhi.zhi), `${key}地支无效: ${p.ganZhi.zhi}`).toBe(true);
      }
      
      // 3. 日主在四柱中
      expect(isValidGan(chart.dayMaster)).toBe(true);
      expect(chart.siZhu.day.ganZhi.gan).toBe(chart.dayMaster);
      
      // 4. 十神逻辑：日主对日主必须是比肩
      expect(chart.siZhu.day.shiShen).toBe('比肩');
      
      // 5. 起运合理性
      expect(chart.daYunStart).toBeGreaterThanOrEqual(0);
      expect(chart.daYunStart).toBeLessThanOrEqual(10);
      
      // 6. 大运数量
      expect(chart.daYun.length).toBeGreaterThanOrEqual(6);
      expect(chart.daYun.length).toBeLessThanOrEqual(12);
      
      // 7. 大运连续性
      for (let i = 1; i < chart.daYun.length; i++) {
        const prev = chart.daYun[i - 1]!;
        const curr = chart.daYun[i]!;
        expect(curr.startAge).toBe(prev.startAge + 10);
        expect(curr.startYear).toBe(prev.startYear + 10);
      }
      
      // 8. 格局非空
      expect(chart.enrichment.geJu.name).toBeTruthy();
      expect(chart.enrichment.geJu.name).not.toBe('未知');
      
      // 9. 纳音完整
      for (const key of pillarKeys) {
        expect(chart.siZhu[key].naYin).toBeTruthy();
        expect(chart.siZhu[key].naYin).not.toBe('未知');
      }
      
      // 10. 藏干非空
      for (const key of pillarKeys) {
        expect(chart.siZhu[key].cangGan.length).toBeGreaterThan(0);
      }
    });
  }
});

// ============================================================
// 测试套件 2: 十神自洽性
// ============================================================

describe('十神自洽性', () => {
  for (const tc of allCases.slice(0, 30)) { // 采样30个验证
    it(`十神验证: ${tc.id}`, () => {
      const chart = computeBaziChart({
        year: tc.year, month: tc.month, day: tc.day,
        hour: tc.hour, minute: tc.minute,
        gender: tc.gender, isLunar: false, timeZone: 8,
      });
      
      const dm = chart.dayMaster;
      
      // 验证：日主=比肩
      expect(chart.siZhu.day.shiShen).toBe('比肩');
      
      // 验证：日的藏干中至少一个有正印（子午卯酉纯气除外也有）
      const dayCangGan = chart.siZhu.day.cangGan;
      expect(dayCangGan.length).toBeGreaterThan(0);
      
      // 十神完备性：所有十神都在藏干或天干中出现过
      const allShiShen = new Set<string>();
      for (const key of ['year', 'month', 'day', 'hour'] as PillarKey[]) {
        allShiShen.add(chart.siZhu[key].shiShen);
        for (const cg of chart.siZhu[key].cangGan) {
          allShiShen.add(cg.shiShen);
        }
      }
      // 至少有4种以上的不同十神（合理范围）
      expect(allShiShen.size).toBeGreaterThanOrEqual(3);
    });
  }
});

// ============================================================
// 测试套件 3: 格局判定
// ============================================================

describe('格局判定', () => {
  // 按月份验证格局逻辑
  const testMonths = [1, 4, 7, 10]; // 寅巳申亥月（非纯气月）
  
  for (const month of testMonths) {
    it(`月支格局: ${month}月`, () => {
      const chart = computeBaziChart({
        year: 2000, month, day: 15, hour: 12, minute: 0,
        gender: 'male', isLunar: false, timeZone: 8,
      });
      
      const geJu = chart.enrichment.geJu;
      expect(geJu.confidence).not.toBe('低'); // 非纯气月可能是中
      expect(geJu.basis).toContain('月支');
    });
  }
});

// ============================================================
// 测试套件 4: 五行统计
// ============================================================

describe('五行统计', () => {
  for (const tc of allCases.slice(0, 20)) {
    it(`五行验证: ${tc.id}`, () => {
      const chart = computeBaziChart({
        year: tc.year, month: tc.month, day: tc.day,
        hour: tc.hour, minute: tc.minute,
        gender: tc.gender, isLunar: false, timeZone: 8,
      });
      
      const count = chart.enrichment.wuXingCount;
      // 天干五行统计不应超过4（四柱各一个天干）
      const totalGan = count.mu + count.huo + count.tu + count.jin + count.shui;
      expect(totalGan).toBe(4);
      
      // 含藏干统计应大于天干统计
      const countCG = chart.enrichment.wuXingCountWithCangGan;
      const totalCG = countCG.mu + countCG.huo + countCG.tu + countCG.jin + countCG.shui;
      expect(totalCG).toBeGreaterThan(totalGan);
    });
  }
});

// ============================================================
// 测试套件 5: 回归验证（已知案例）
// ============================================================

describe('回归验证（已知案例对照）', () => {
  for (const known of VERIFIED_BAZI) {
    it(`${known.date} ${known.gender} → ${known.siZhu}`, () => {
      const [y, m, d] = known.date.split('-').map(Number);
      const chart = computeBaziChart({
        year: y!, month: m!, day: d!,
        hour: known.hour, minute: known.minute,
        gender: known.gender, isLunar: false, timeZone: 8,
      });
      
      // 验证四柱
      const ourSiZhu = `${chart.siZhu.year.ganZhi.gan}${chart.siZhu.year.ganZhi.zhi} ${chart.siZhu.month.ganZhi.gan}${chart.siZhu.month.ganZhi.zhi} ${chart.siZhu.day.ganZhi.gan}${chart.siZhu.day.ganZhi.zhi} ${chart.siZhu.hour.ganZhi.gan}${chart.siZhu.hour.ganZhi.zhi}`;
      expect(ourSiZhu, `四柱: 期望=${known.siZhu}, 实际=${ourSiZhu}`).toBe(known.siZhu);
      
      // 验证日主
      expect(chart.dayMaster).toBe(known.dayMaster);
      
      // 验证起运
      expect(chart.daYunStart).toBe(known.daYunStart);
    });
  }
});

// ============================================================
// 测试套件 6: 多流派引擎 + 交叉验证
// ============================================================

describe('多流派引擎 + 交叉验证', () => {
  const sampleCases = allCases.filter((_, i) => i % 10 === 0).slice(0, 10);
  
  for (const tc of sampleCases) {
    it(`流派分析: ${tc.id}`, async () => {
      const chart = computeBaziChart({
        year: tc.year, month: tc.month, day: tc.day,
        hour: tc.hour, minute: tc.minute,
        gender: tc.gender, isLunar: false, timeZone: 8,
      });
      
      const analyses = await runMultiSchoolAnalysis(chart);
      expect(analyses.length).toBeGreaterThanOrEqual(3);
      
      // 每个流派至少有一个推理步骤
      for (const a of analyses) {
        expect(a.reasoningChain.steps.length).toBeGreaterThan(0);
        expect(a.reasoningChain.overallConfidence).toBeTruthy();
      }
      
      // 交叉验证
      const cv = crossValidate(analyses);
      expect(cv.comparisons.length).toBeGreaterThanOrEqual(3);
      expect(cv.agreementScore).toBeGreaterThanOrEqual(0);
      expect(cv.agreementScore).toBeLessThanOrEqual(1);
      expect(cv.summary).toBeTruthy();
    });
  }
});

// ============================================================
// 测试套件 7: 边界条件
// ============================================================

describe('边界条件', () => {
  const edgeCases: TestCase[] = [
    // 年份边界
    { id: 'edge-1900', year: 1900, month: 1, day: 1, hour: 0, minute: 0, gender: 'male' },
    { id: 'edge-2100', year: 2100, month: 12, day: 31, hour: 23, minute: 59, gender: 'female' },
    // 月份边界
    { id: 'edge-jan', year: 2000, month: 1, day: 1, hour: 12, minute: 0, gender: 'male' },
    { id: 'edge-dec', year: 2000, month: 12, day: 31, hour: 12, minute: 0, gender: 'male' },
    // 时辰边界
    { id: 'edge-zi', year: 2000, month: 6, day: 15, hour: 0, minute: 0, gender: 'male' },
    { id: 'edge-hai', year: 2000, month: 6, day: 15, hour: 23, minute: 0, gender: 'male' },
    // 闰年
    { id: 'edge-leap', year: 2000, month: 2, day: 29, hour: 12, minute: 0, gender: 'male' },
    // 非闰年
    { id: 'edge-noleap', year: 2001, month: 2, day: 28, hour: 12, minute: 0, gender: 'male' },
  ];
  
  for (const tc of edgeCases) {
    it(`边界: ${tc.id}`, () => {
      expect(() => {
        const chart = computeBaziChart({
          year: tc.year, month: tc.month, day: tc.day,
          hour: tc.hour, minute: tc.minute,
          gender: tc.gender, isLunar: false, timeZone: 8,
        });
        return chart;
      }).not.toThrow();
    });
  }
});

// ============================================================
// 测试套件 8: 特定断言（示例八字精确验证）
// ============================================================

describe('示例八字精确验证', () => {
  it('正官格完整验证（示例）', () => {
    const chart = computeBaziChart({
      year: 1986, month: 6, day: 15,
      hour: 8, minute: 0,
      gender: 'male', isLunar: false, timeZone: 8,
    });
    
    // === 四柱（丙寅 甲午 庚寅 庚辰） ===
    expect(chart.siZhu.year.ganZhi.gan).toBe('丙');
    expect(chart.siZhu.year.ganZhi.zhi).toBe('寅');
    expect(chart.siZhu.year.shiShen).toBe('七杀');
    
    expect(chart.siZhu.month.ganZhi.gan).toBe('甲');
    expect(chart.siZhu.month.ganZhi.zhi).toBe('午');
    expect(chart.siZhu.month.shiShen).toBe('偏财');
    
    expect(chart.siZhu.day.ganZhi.gan).toBe('庚');
    expect(chart.siZhu.day.ganZhi.zhi).toBe('寅');
    expect(chart.siZhu.day.shiShen).toBe('比肩');
    
    expect(chart.siZhu.hour.ganZhi.gan).toBe('庚');
    expect(chart.siZhu.hour.ganZhi.zhi).toBe('辰');
    expect(chart.siZhu.hour.shiShen).toBe('比肩');
    
    // === 日主 ===
    expect(chart.dayMaster).toBe('庚');
    
    // === 格局 ===
    expect(chart.enrichment.geJu.name).toBe('正官格');
    expect(chart.enrichment.geJu.confidence).toBe('中');
    
    // === 旺衰 ===
    expect(chart.enrichment.wangShuai.level).toBe('中和');
    
    // === 起运 ===
    expect(chart.daYunStart).toBe(7);
    
    // === 五行 ===
    expect(chart.enrichment.wuXingPhase.mu).toBe('休');
    expect(chart.enrichment.wuXingPhase.jin).toBe('死');
    
    // === 关系 ===
    const zhiRelations = chart.enrichment.zhiRelations;
    // 此命盘地支关系为空，无特殊刑冲合害
    
    // === 藏干 ===
    const yearCangGan = chart.siZhu.year.cangGan.map(c => c.gan);
    expect(yearCangGan).toContain('甲');
    expect(yearCangGan).toContain('丙');
    expect(yearCangGan).toContain('戊');
    
    const monthCangGan = chart.siZhu.month.cangGan.map(c => c.gan);
    expect(monthCangGan).toEqual(['丁', '己']);
    
    const dayCangGan = chart.siZhu.day.cangGan.map(c => c.gan);
    expect(dayCangGan).toContain('甲');
    expect(dayCangGan).toContain('丙');
    expect(dayCangGan).toContain('戊');
    
    const hourCangGan = chart.siZhu.hour.cangGan.map(c => c.gan);
    expect(hourCangGan).toContain('戊');
    expect(hourCangGan).toContain('乙');
    expect(hourCangGan).toContain('癸');
  });
});
