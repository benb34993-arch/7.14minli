/**
 * 交叉验证引擎 — 多流派分析结果比对
 * 
 * 职责：
 * 1. 对多个流派的分析结果进行逐维度比对
 * 2. 标注一致点和分歧点
 * 3. 应用冲突处理规则给出调和结论
 * 4. 绝不可以和稀泥——冲突必须显式标注
 */

import type {
  SchoolAnalysis, CrossValidation, CrossComparison, Confidence
} from '../types/index.js';

// ============================================================
// 冲突处理规则
// ============================================================

const RESOLUTION_RULES: string[] = [
  '规则1：格局判定以子平法为主，滴天髓为辅（子平为格局正统）',
  '规则2：用神选择优先满足调候需求（穷通宝鉴），其次满足扶抑需求（子平法）',
  '规则3：两派一致→置信度高；一派有依据一派无→取有依据；两派均有依据但相左→标为"待验证"，置信度降为低',
  '规则4：任何流派的分析若无古典出处支撑→标记为"推断"，不纳入交叉印证',
];

// ============================================================
// 主比对逻辑
// ============================================================

export function crossValidate(analyses: SchoolAnalysis[]): CrossValidation {
  if (analyses.length < 2) {
    return {
      comparisons: [],
      agreementScore: 0,
      summary: '需要至少两个流派的分析才能进行交叉验证',
      resolutionRules: RESOLUTION_RULES,
    };
  }
  
  const comparisons: CrossComparison[] = [];
  
  // === 维度1: 格局判定 ===
  addGeJuComparison(analyses, comparisons);
  
  // === 维度2: 用神选择 ===
  addYongShenComparison(analyses, comparisons);
  
  // === 维度3: 旺衰判断 ===
  addWangShuaiComparison(analyses, comparisons);
  
  // === 维度4: 调候需求 ===
  addTiaoHouComparison(analyses, comparisons);
  
  // 计算一致度
  const totalDimensions = comparisons.length;
  const agreedDimensions = comparisons.filter(c => c.disagreements.length === 0).length;
  const agreementScore = totalDimensions > 0 ? agreedDimensions / totalDimensions : 0;
  
  // 汇总
  const summary = buildSummary(comparisons, agreementScore, analyses);
  
  return {
    comparisons,
    agreementScore: Math.round(agreementScore * 100) / 100,
    summary,
    resolutionRules: RESOLUTION_RULES,
  };
}

function addGeJuComparison(analyses: SchoolAnalysis[], comparisons: CrossComparison[]): void {
  const ziping = analyses.find(a => a.school.id === 'ziping');
  const ditian = analyses.find(a => a.school.id === 'ditian');
  
  if (!ziping && !ditian) return;
  
  const agreements: string[] = [];
  const disagreements: string[] = [];
  
  const zpGeJu = ziping?.judgments.geJu;
  const dtGeJu = ditian?.reasoningChain.steps.find(s => s.title.includes('格局'))?.conclusion;
  
  if (zpGeJu && dtGeJu) {
    if (dtGeJu.includes('真神得用') || dtGeJu.includes('不假')) {
      agreements.push(`子平法立${zpGeJu}，滴天髓判定真神得用→两派一致肯定格局纯粹性`);
    } else {
      disagreements.push(`子平法立${zpGeJu}，滴天髓指出${dtGeJu}→需进一步分析`);
    }
  } else if (zpGeJu) {
    agreements.push(`子平法立${zpGeJu}（主判断），滴天髓未提供独立格局判断`);
  }
  
  comparisons.push({
    dimension: '格局判定',
    agreements,
    disagreements,
    resolution: disagreements.length === 0 ? '两派一致' : '以子平法为准，滴天髓补充参考',
    resolverConfidence: disagreements.length === 0 ? '高' : '中',
  });
}

function addYongShenComparison(analyses: SchoolAnalysis[], comparisons: CrossComparison[]): void {
  const ziping = analyses.find(a => a.school.id === 'ziping');
  const qiongtong = analyses.find(a => a.school.id === 'qiongtong');
  
  if (!ziping || !qiongtong) return;
  
  const zpYong = ziping.judgments.yongShen || [];
  const qtYong = qiongtong.judgments.yongShen || [];
  
  const agreements: string[] = [];
  const disagreements: string[] = [];
  
  // 检查是否一致
  const zpSet = new Set(zpYong);
  const qtSet = new Set(qtYong.map(s => s.replace(/[（(].*[)）]/g, '')));
  
  // 子平法一般说"印星（水）"这种格式，穷通宝鉴说"庚、丙、丁"这种
  // 这里做简化比对：如果穷通宝鉴的用神在子平法的用神范围里，算一致
  const qtMatch = qtYong.some(qt => zpYong.some(zp => zp.includes(qt) || qt.includes(zp)));
  
  if (qtMatch) {
    agreements.push(`子平法用神${zpYong.join('、')}，穷通宝鉴调候用神${qtYong.join('、')}→方向一致`);
  } else {
    disagreements.push(`子平法用神${zpYong.join('、')}，穷通宝鉴调候用神${qtYong.join('、')}→侧重点不同`);
  }
  
  comparisons.push({
    dimension: '用神选择',
    agreements,
    disagreements,
    resolution: disagreements.length === 0
      ? '两派用神一致，可用度高'
      : '穷通宝鉴调候优先，子平法扶抑为辅（见规则2）',
    resolverConfidence: disagreements.length === 0 ? '高' : '中',
  });
}

function addWangShuaiComparison(analyses: SchoolAnalysis[], comparisons: CrossComparison[]): void {
  const ziping = analyses.find(a => a.school.id === 'ziping');
  const ditian = analyses.find(a => a.school.id === 'ditian');
  
  if (!ziping) return;
  
  const wsStep = ziping.reasoningChain.steps.find(s => s.title === '旺衰判断');
  if (!wsStep) return;
  
  comparisons.push({
    dimension: '旺衰判断',
    agreements: [wsStep.conclusion],
    disagreements: ditian
      ? ['旺衰判断主要由子平法承担，滴天髓重气势不重量化→此为方法论差异，非实质性冲突']
      : [],
    resolution: '以子平法旺衰量化为主',
    resolverConfidence: '中',
  });
}

function addTiaoHouComparison(analyses: SchoolAnalysis[], comparisons: CrossComparison[]): void {
  const qiongtong = analyses.find(a => a.school.id === 'qiongtong');
  
  if (!qiongtong) return;
  
  const steps = qiongtong.reasoningChain.steps;
  const need = steps.find(s => s.title === '调候需求')?.conclusion || '';
  const satisfy = steps.find(s => s.title === '调候满足度')?.conclusion || '';
  
  comparisons.push({
    dimension: '调候需求',
    agreements: [need, satisfy],
    disagreements: [],
    resolution: '穷通宝鉴为调候权威，其他流派一般不做独立调候分析',
    resolverConfidence: '高',
  });
}

function buildSummary(comparisons: CrossComparison[], score: number, analyses: SchoolAnalysis[]): string {
  const agreed = comparisons.filter(c => c.disagreements.length === 0);
  const disagreed = comparisons.filter(c => c.disagreements.length > 0);
  
  let summary = `交叉验证完成：${analyses.length}流派，${comparisons.length}维度比对，一致度 ${(score * 100).toFixed(0)}%。\n\n`;
  
  if (agreed.length > 0) {
    summary += `✅ 一致维度（${agreed.length}）：${agreed.map(a => a.dimension).join('、')}\n`;
  }
  
  if (disagreed.length > 0) {
    summary += `⚠️ 有分歧维度（${disagreed.length}）：${disagreed.map(d => d.dimension).join('、')}\n`;
    for (const d of disagreed) {
      summary += `  - ${d.dimension}: ${d.disagreements.join('; ')}\n`;
      if (d.resolution) summary += `    → ${d.resolution}\n`;
    }
  }
  
  if (score >= 0.8) {
    summary += '\n综合判定：多流派高度一致，分析结论可信度高。';
  } else if (score >= 0.5) {
    summary += '\n综合判定：部分维度存在分歧，需结合具体背景判断。分歧维度以规则指引为准。';
  } else {
    summary += '\n综合判定：流派间分歧较大，建议手动介入审查。所有结论置信度降级。';
  }
  
  return summary;
}
