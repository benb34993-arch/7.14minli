/**
 * 编排者引擎 (Orchestrator)
 * 
 * 四层架构：
 *   Layer 1: 输入验证 → 信息完整性检查
 *   Layer 2: 编排规划 → 决定哪些流派参与、调度顺序
 *   Layer 3: 流派并行 → 各流派独立分析
 *   Layer 4: 裁判定调 → 冲突裁决 + 综合定论
 * 
 * 核心原则：
 *   - 不编造命盘事实（所有事实来自算法层）
 *   - 冲突必须明说（不和稀泥）
 *   - 每个判断可追溯到干支+古典
 */

import type {
  BaziChart, SchoolAnalysis, SchoolName, AnalysisReport,
  Confidence, ReasoningChain, CrossValidation
} from '../types/index.js';
import { runMultiSchoolAnalysis, SCHOOLS } from './schools/index.js';
import { crossValidate } from './cross-validator.js';

// ============================================================
// 输入包（统一输入协议）
// ============================================================

export interface UnifiedInput {
  /** 姓名（可选） */
  name?: string;
  /** 性别 */
  gender: 'male' | 'female';
  /** 公历出生日期 */
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** 历法类型 */
  calendarType: 'solar' | 'lunar';
  /** 出生地（仅记录） */
  birthplace?: string;
  /** 时区 */
  timezone: number;
  /** 是否使用真太阳时（默认false） */
  useTrueSolarTime?: boolean;
  /** 经度（东经为正，如昆明=102.7） */
  longitude?: number;
  /** 关心的问题 */
  questions?: string[];
  /** 输出风格 */
  styleMode?: 'concise' | 'detailed' | 'academic';
  /** 年份窗口（默认当前年±5） */
  yearWindow?: { anchorYear: number; past: number; future: number };
}

// ============================================================
// 编排计划
// ============================================================

export interface DispatchPlan {
  /** 需要参与的流派 */
  schools: SchoolName[];
  /** 每个流派的调度理由 */
  reasons: Record<SchoolName, string>;
  /** 按问题类型调整流派优先级 */
  priorities: SchoolName[];
  /** 并行组（同组内可并行） */
  parallelGroups: SchoolName[][];
}

// ============================================================
// 裁判裁决
// ============================================================

export interface Judgment {
  /** 裁决维度 */
  dimension: string;
  /** 各流派主张 */
  claims: { school: string; claim: string; confidence: Confidence }[];
  /** 裁决结论 */
  verdict: string;
  /** 裁决依据 */
  rationale: string;
  /** 裁决置信度 */
  confidence: Confidence;
  /** 相关古典引用 */
  refs: string[];
}

export interface OrchestratorReport {
  /** 输入摘要 */
  input: {
    chartId: string;
    bazi: string;
    dayMaster: string;
    daYunStart: number;
  };
  /** 编排计划 */
  plan: DispatchPlan;
  /** 各流派分析摘要 */
  schoolSummaries: { school: string; summary: string; confidence: Confidence }[];
  /** 交叉验证摘要 */
  crossValidationSummary: string;
  /** 裁决列表 */
  judgments: Judgment[];
  /** 综合定论 */
  finalVerdict: {
    summary: string;
    strengths: string[];
    risks: string[];
    keyTimeWindows: string[];
    overallConfidence: Confidence;
  };
  /** 元数据 */
  meta: {
    generatedAt: string;
    engineVersion: string;
    computeTimeMs: number;
  };
}

// ============================================================
// 编排者
// ============================================================

export class Orchestrator {
  /**
   * Layer 1: 输入验证
   */
  validateInput(input: UnifiedInput): { valid: boolean; issues: string[] } {
    const issues: string[] = [];
    
    if (!input.gender) issues.push('缺少性别');
    if (!input.year || !input.month || !input.day) issues.push('缺少出生日期');
    if (input.hour === undefined || input.hour === null) issues.push('缺少出生时辰（时辰对日柱和命宫影响极大）');
    if (input.year < 100 || input.year > 2100) issues.push('年份超出支持范围（100-2100）');
    if (input.month < 1 || input.month > 12) issues.push('月份无效');
    if (input.day < 1 || input.day > 31) issues.push('日期无效');
    if (input.hour < 0 || input.hour > 23) issues.push('时辰无效');
    
    return { valid: issues.length === 0, issues };
  }

  /**
   * Layer 2: 编排规划
   */
  plan(input: UnifiedInput): DispatchPlan {
    const schools: SchoolName[] = [];
    const reasons: Record<SchoolName, string> = {} as any;
    
    // 必选流派
    schools.push('ziping');
    reasons.ziping = '子平法为格局正统，所有命盘必须分析';
    
    // 按问题类型选流派
    const qs = input.questions || [];
    const hasCareer = qs.some(q => q.includes('事业') || q.includes('工作') || q.includes('财运'));
    const hasHealth = qs.some(q => q.includes('健康') || q.includes('身体'));
    const hasRelationship = qs.some(q => q.includes('感情') || q.includes('婚姻'));
    
    if (hasCareer || hasHealth) {
      schools.push('ditian');
      reasons.ditian = '滴天髓重全局气势，对事业/健康走势有独到判断';
    }
    
    if (hasCareer || hasRelationship) {
      schools.push('qiongtong');
      reasons.qiongtong = '穷通宝鉴调候法对财运/感情的时机把握更精准';
    }
    
    // 如果没有特殊问题，默认三派全上
    if (schools.length < 2) {
      if (!schools.includes('ditian')) { schools.push('ditian'); reasons.ditian = '滴天髓提供全局观补充'; }
      if (!schools.includes('qiongtong')) { schools.push('qiongtong'); reasons.qiongtong = '穷通宝鉴提供调候视角'; }
    }
    
    // 优先级：子平法永远第一，其余按问题类型
    const priorities: SchoolName[] = ['ziping'];
    if (hasCareer) priorities.push('qiongtong', 'ditian');
    else priorities.push('ditian', 'qiongtong');
    
    // 并行组：各流派独立分析，可以全并行
    const parallelGroups = [schools];
    
    return { schools, reasons, priorities, parallelGroups };
  }

  /**
   * Layer 3: 执行流派分析
   */
  async execute(chart: BaziChart, plan: DispatchPlan): Promise<SchoolAnalysis[]> {
    return runMultiSchoolAnalysis(chart, plan.schools);
  }

  /**
   * Layer 4: 裁判定调
   */
  adjudicate(analyses: SchoolAnalysis[], crossVal: CrossValidation, chart: BaziChart): OrchestratorReport {
    const judgments: Judgment[] = [];
    
    // === 裁决1: 格局定性 ===
    const geJuSchools = analyses
      .filter(a => a.judgments.geJu)
      .map(a => ({ school: a.school.name, claim: a.judgments.geJu || '', confidence: a.reasoningChain.overallConfidence }));
    
    const geJuAgreed = new Set(geJuSchools.map(s => s.claim)).size === 1;
    judgments.push({
      dimension: '格局定性',
      claims: geJuSchools,
      verdict: geJuAgreed
        ? `各派一致认定为${geJuSchools[0]!.claim}`
        : `各派对立格有分歧：${geJuSchools.map(s => `${s.school}=${s.claim}`).join('，')}`,
      rationale: geJuAgreed
        ? '多派独立验证一致，格局可信度高'
        : '不同流派对月令取格逻辑不同（本气vs透干），以子平法为准',
      confidence: geJuAgreed ? '高' : '中',
      refs: ['子平真诠·论用神', '滴天髓·格局篇'],
    });
    
    // === 裁决2: 旺衰判断 ===
    const ws = chart.enrichment.wangShuai;
    judgments.push({
      dimension: '旺衰判断',
      claims: [{ school: '算法层', claim: `日主${chart.dayMaster}${ws.level}（score ${ws.score}）`, confidence: ws.confidence }],
      verdict: `日主${chart.dayMaster}${ws.level}，${ws.score < -3 ? '需印比帮扶' : ws.score > 3 ? '需克泄耗平衡' : '中和偏稳'}`,
      rationale: `得令${ws.dimensions.deLing} 长生${ws.dimensions.changSheng} 得地${ws.dimensions.deDi} 得势${ws.dimensions.deShi}`,
      confidence: ws.confidence,
      refs: ['子平真诠·论用神', '滴天髓·体用篇'],
    });
    
    // === 裁决3: 用神选择 ===
    const yongShenClaims = analyses
      .filter(a => a.judgments.yongShen?.length)
      .map(a => ({ school: a.school.name, claim: a.judgments.yongShen!.join('、'), confidence: a.reasoningChain.overallConfidence }));
    
    const allYongShen = new Set(yongShenClaims.flatMap(c => c.claim.split('、')));
    judgments.push({
      dimension: '用神选择',
      claims: yongShenClaims,
      verdict: `综合用神方向：${[...allYongShen].join('、')}`,
      rationale: '子平法重扶抑，穷通宝鉴重调候，两者侧重点不同但可互补。调候优先、扶抑为辅。',
      confidence: allYongShen.size <= 3 ? '高' : '中',
      refs: ['子平真诠·论用神', '穷通宝鉴·调候总论'],
    });
    
    // === 裁决4: 当前大运吉凶 ===
    const currentYear = new Date().getFullYear();
    const currentDaYun = chart.daYun.find(dy => dy.startYear <= currentYear && dy.endYear >= currentYear);
    if (currentDaYun) {
      const ziPingAnalysis = analyses.find(a => a.school.id === 'ziping');
      const daYunStep = ziPingAnalysis?.reasoningChain.steps.find(s => s.title === '大运喜忌');
      judgments.push({
        dimension: '当前大运吉凶',
        claims: [
          { school: '算法层', claim: `当前${currentDaYun.ganZhi.gan}${currentDaYun.ganZhi.zhi}运（${currentDaYun.startYear}-${currentDaYun.endYear}）${currentDaYun.ganShiShen}/${currentDaYun.zhiShiShen}`, confidence: '高' },
        ],
        verdict: daYunStep?.conclusion || `当前行${currentDaYun.ganShiShen}/${currentDaYun.zhiShiShen}运`,
        rationale: '大运干支由算法层确定，吉凶需配合原局用神判断',
        confidence: '中',
        refs: ['渊海子平·论大运'],
      });
    }
    
    // === 裁决5: 核心风险 ===
    const zhiRelations = chart.enrichment.zhiRelations;
    const risks: string[] = [];
    if (zhiRelations.some(r => r.type === '六害')) risks.push('地支有六害，注意人际关系隐性冲突');
    if (zhiRelations.some(r => r.type === '六冲')) risks.push('地支有六冲，人生阶段转换期波动较大');
    if (chart.enrichment.wangShuai.level === '极弱' || chart.enrichment.wangShuai.level === '极旺') {
      risks.push('日主极端偏枯，大运转换时健康需特别关注');
    }
    
    judgments.push({
      dimension: '核心风险',
      claims: [{ school: '算法层', claim: risks.join('；'), confidence: risks.length > 0 ? '中' : '低' }],
      verdict: risks.length > 0 ? risks.join('；') : '原局无明显凶险信号',
      rationale: '基于地支关系+旺衰程度综合判断',
      confidence: risks.length > 0 ? '中' : '低',
      refs: ['三命通会·论刑冲合害'],
    });
    
    // === 最终定论 ===
    const overallConf = ws.confidence === '高' && geJuAgreed ? '高' : '中';
    
    return {
      input: {
        chartId: `${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}`,
        bazi: `${chart.siZhu.year.ganZhi.gan}${chart.siZhu.year.ganZhi.zhi} ${chart.siZhu.month.ganZhi.gan}${chart.siZhu.month.ganZhi.zhi} ${chart.siZhu.day.ganZhi.gan}${chart.siZhu.day.ganZhi.zhi} ${chart.siZhu.hour.ganZhi.gan}${chart.siZhu.hour.ganZhi.zhi}`,
        dayMaster: chart.dayMaster,
        daYunStart: chart.daYunStart,
      },
      plan: {
        schools: analyses.map(a => a.school.id),
        reasons: Object.fromEntries(analyses.map(a => [a.school.id, a.school.description])) as any,
        priorities: analyses.map(a => a.school.id),
        parallelGroups: [analyses.map(a => a.school.id)],
      },
      schoolSummaries: analyses.map(a => ({
        school: a.school.name,
        summary: a.reasoningChain.summary,
        confidence: a.reasoningChain.overallConfidence,
      })),
      crossValidationSummary: crossVal.summary,
      judgments,
      finalVerdict: {
        summary: `${chart.enrichment.geJu.name}，日主${chart.dayMaster}${ws.level}。${judgments.map(j => `${j.dimension}:${j.verdict}`).join('。').slice(0, 200)}`,
        strengths: [
          `格局${chart.enrichment.geJu.name}纯粹（置信度${chart.enrichment.geJu.confidence}）`,
          ...(ws.level === '偏旺' ? ['日主有气，能任财官'] : ['日主虽弱但有印比生扶之机']),
        ],
        risks,
        keyTimeWindows: currentDaYun ? [`当前${currentDaYun.startYear}-${currentDaYun.endYear}为关键十年`] : [],
        overallConfidence: overallConf,
      },
      meta: {
        generatedAt: new Date().toISOString(),
        engineVersion: '0.2.0',
        computeTimeMs: 0,
      },
    };
  }

  /**
   * 完整流程：验证→规划→执行→裁决
   */
  async analyze(chart: BaziChart, input: UnifiedInput): Promise<OrchestratorReport> {
    const start = Date.now();
    
    // Layer 1: 验证
    const validation = this.validateInput(input);
    if (!validation.valid) {
      throw new Error(`输入不完整: ${validation.issues.join('、')}`);
    }
    
    // Layer 2: 规划
    const plan = this.plan(input);
    
    // Layer 3: 执行
    const analyses = await this.execute(chart, plan);
    
    // Layer 4: 裁判
    const crossVal = crossValidate(analyses);
    const report = this.adjudicate(analyses, crossVal, chart);
    
    report.meta.computeTimeMs = Date.now() - start;
    return report;
  }
}

/** 单例 */
export const orchestrator = new Orchestrator();
