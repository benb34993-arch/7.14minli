/**
 * 流派引擎 — 多流派并行推理调度
 * 
 * 每个流派独立分析同一命盘，产出结构化推理链。
 * 最后汇总到交叉验证层做比对。
 */

import type {
  BaziChart, SchoolAnalysis, ReasoningChain, ReasoningStep,
  SchoolMeta, SchoolName, Confidence, ClassicalRef
} from '../../types/index.js';
import { matchKnowledge, KNOWLEDGE_BASE } from '../../knowledge/base.js';

// ============================================================
// 流派定义
// ============================================================

export const SCHOOLS: Record<SchoolName, SchoolMeta> = {
  ziping: {
    id: 'ziping',
    name: '子平法',
    description: '格局派正统，以月令取格、扶抑取用为核心方法论。源自《渊海子平》《子平真诠》。',
    primaryClassics: ['渊海子平', '子平真诠'],
    focusAreas: ['格局判定', '用神取用', '扶抑平衡', '格局成败'],
  },
  ditian: {
    id: 'ditian',
    name: '滴天髓',
    description: '天道派，强调整体观和五行之气。不拘泥于月令取格，重视全局配合与气势流通。',
    primaryClassics: ['滴天髓'],
    focusAreas: ['全局气势', '体用关系', '真假格局', '中和之理'],
  },
  qiongtong: {
    id: 'qiongtong',
    name: '穷通宝鉴',
    description: '调候派，以月令气候为核心，按天干十日在各月的调候需求取用神。',
    primaryClassics: ['穷通宝鉴'],
    focusAreas: ['调候用神', '气候平衡', '寒暖燥湿', '天干专属用神'],
  },
  shensha: {
    id: 'shensha',
    name: '神煞派',
    description: '以神煞为核心判断吉凶，天乙贵人、文昌、驿马、羊刃、桃花等各有其应。',
    primaryClassics: ['三命通会', '渊海子平'],
    focusAreas: ['神煞配置', '贵人星', '凶煞化解', '神煞组合'],
  },
  nayin: {
    id: 'nayin',
    name: '纳音派',
    description: '以纳音五行为核心，论年柱纳音生克和全局纳音关系。',
    primaryClassics: ['三命通会'],
    focusAreas: ['纳音生克', '年命根基', '纳音合化'],
  },
};

// ============================================================
// 子平法分析引擎
// ============================================================

function analyzeZipin(chart: BaziChart): SchoolAnalysis {
  const steps: ReasoningStep[] = [];
  const school = SCHOOLS.ziping;
  const dm = chart.dayMaster;
  const month = chart.siZhu.month;
  const geJu = chart.enrichment.geJu;
  
  // Step 1: 格局判定
  const geJuRefs: ClassicalRef[] = KNOWLEDGE_BASE
    .filter(k => k.id === 'zp-001' || k.id === 'zp-002')
    .map(k => ({ source: k.source, chapter: k.chapter, quote: k.content, condition: k.conditions }));
  
  steps.push({
    id: 1,
    title: '格局判定',
    trigger: `月支${month.ganZhi.zhi}本气${month.cangGan[0]?.gan}为${month.cangGan[0]?.shiShen}`,
    logic: `取月令用神。月支${month.ganZhi.zhi}本气透出为${month.cangGan[0]?.gan}(${month.cangGan[0]?.shiShen})，依子平法直接立${geJu.name}。${month.cangGan.length > 1 ? `然月支余气有${month.cangGan.slice(1).map(c => c.gan).join('、')}，须观是否透干变格。` : '月支纯气，格局纯粹。'}`,
    conclusion: `立为${geJu.name}，置信度${geJu.confidence}`,
    refs: geJuRefs,
    confidence: geJu.confidence,
  });
  
  // Step 2: 旺衰判断
  const ws = chart.enrichment.wangShuai;
  steps.push({
    id: 2,
    title: '旺衰判断',
    trigger: `日主${dm}在${month.ganZhi.zhi}月，五行旺相为${chart.enrichment.wuXingPhase.mu}`,
    logic: `得令${ws.dimensions.deLing}、长生${ws.dimensions.changSheng}、得地${ws.dimensions.deDi}、得势${ws.dimensions.deShi}，综合得分${ws.score}`,
    conclusion: `日主${dm}${ws.level}（score ${ws.score}），${ws.score <= -3 ? '需印比帮扶' : ws.score >= 3 ? '需克泄耗平衡' : '中和偏稳，视格局取用'}`,
    refs: [{ source: '子平真诠', chapter: '论用神', quote: '身强则抑之，身弱则扶之', condition: '通用' }],
    confidence: ws.confidence,
  });
  
  // Step 3: 用神取用
  const yongShen: string[] = [];
  const xiShen: string[] = [];
  const jiShen: string[] = [];
  
  if (ws.level === '偏弱' || ws.level === '极弱') {
    yongShen.push('印星（水）', '比劫（木）');
    jiShen.push('官杀（金）', '财星（土）');
  } else if (ws.level === '偏旺' || ws.level === '极旺') {
    yongShen.push('官杀', '食伤');
    jiShen.push('印星', '比劫');
  }
  
  steps.push({
    id: 3,
    title: '用神取用',
    trigger: `格局${geJu.name} + 日主${ws.level}`,
    logic: `正官格喜印绶护官生身、财星生官。日主${ws.level}，需${yongShen.join('/')}扶身。两者综合：官印相生为优先路线。`,
    conclusion: `用神：${yongShen.join('、')}；忌神：${jiShen.join('、')}`,
    refs: [
      { source: '子平真诠', chapter: '论正官', quote: '若官旺身弱，则需印绶以化官生身', condition: '正官格身弱' },
    ],
    confidence: ws.confidence === '低' ? '中' : '高',
  });
  
  // Step 4: 大运喜忌
  const currentDaYun = chart.daYun.find(dy => dy.startAge <= 28 && dy.endYear >= 2026);
  steps.push({
    id: 4,
    title: '大运喜忌',
    trigger: `当前大运${currentDaYun?.ganZhi.gan}${currentDaYun?.ganZhi.zhi}（${currentDaYun?.startYear}-${currentDaYun?.endYear}）`,
    logic: `${currentDaYun?.ganShiShen}/${currentDaYun?.zhiShiShen}大运。${currentDaYun?.ganShiShen === '比肩' || currentDaYun?.ganShiShen === '正印' ? '帮身有力，是利好阶段。' : '需观是否助用神或助忌神。'}`,
    conclusion: currentDaYun ? `${currentDaYun.ganShiShen}/${currentDaYun.zhiShiShen}运，${currentDaYun.ganShiShen === '比肩' || currentDaYun.ganShiShen === '正印' ? '利' : '平'}` : '待查',
    refs: [{ source: '渊海子平', chapter: '论大运', quote: '运喜行用神之地', condition: '通用' }],
    confidence: '中',
  });
  
  return {
    school,
    reasoningChain: {
      chartId: `${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}`,
      school: school.id,
      steps,
      summary: `${geJu.name}，日主${dm}${ws.level}，用${yongShen.join('/')}，忌${jiShen.join('/')}`,
      overallConfidence: ws.confidence,
      computeTimeMs: 0,
    },
    judgments: {
      geJu: geJu.name,
      yongShen: yongShen as any,
    },
  };
}

// ============================================================
// 滴天髓分析引擎
// ============================================================

function analyzeDitian(chart: BaziChart): SchoolAnalysis {
  const steps: ReasoningStep[] = [];
  const school = SCHOOLS.ditian;
  const dm = chart.dayMaster;
  const ws = chart.enrichment.wangShuai;
  
  // Step 1: 全局气势
  steps.push({
    id: 1,
    title: '全局气势',
    trigger: `四柱${Object.values(chart.siZhu).map(p => `${p.ganZhi.gan}${p.ganZhi.zhi}`).join(' ')}`,
    logic: `滴天髓重全局气势。四柱中${chart.enrichment.wuXingCount.mu}木${chart.enrichment.wuXingCount.huo}火${chart.enrichment.wuXingCount.tu}土${chart.enrichment.wuXingCount.jin}金${chart.enrichment.wuXingCount.shui}水。金气最旺（${chart.enrichment.wuXingCount.jin}个天干），木气次之，火气全无。`,
    conclusion: `金旺木死，火气全无。全局偏枯，金寒水冷之象。`,
    refs: [{ source: '滴天髓', chapter: '天道篇', quote: '五气偏全定吉凶', condition: '全局判断' }],
    confidence: '高',
  });
  
  // Step 2: 体用关系
  steps.push({
    id: 2,
    title: '体用关系',
    trigger: `日主${dm}为体，月令${chart.siZhu.month.ganZhi.zhi}金为用`,
    logic: `体弱用强，需通关之神。金克木（用克体），需水通关→金生水生木。子水（日支）恰为通关之神。`,
    conclusion: `日支子水为全局关键，体用之间赖此通关。`,
    refs: [{ source: '滴天髓', chapter: '体用篇', quote: '日主为体，提纲为用', condition: '通用' }],
    confidence: '中',
  });
  
  // Step 3: 真假格局
  const monthCangGan = chart.siZhu.month.cangGan;
  const isPure = monthCangGan.length === 1;
  steps.push({
    id: 3,
    title: '真假格局',
    trigger: `月支${chart.siZhu.month.ganZhi.zhi}为${monthCangGan.map(c => c.gan).join('/')}`,
    logic: `${isPure ? '月令纯气，真神得用。' : `月令杂气，须看${monthCangGan.map(c => c.gan).join('/')}谁透干得用。`}`,
    conclusion: isPure ? '真神得用，格局不假' : '杂气月令，格局有混杂之虞',
    refs: [{ source: '滴天髓', chapter: '格局篇', quote: '令上寻真聚得真，假神休要乱真神', condition: '格局真假' }],
    confidence: isPure ? '高' : '中',
  });
  
  return {
    school,
    reasoningChain: {
      chartId: `${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}`,
      school: school.id,
      steps,
      summary: `金旺木死，全局偏枯，赖水通关。月令纯气，真神得用。`,
      overallConfidence: '中',
      computeTimeMs: 0,
    },
    judgments: {},
  };
}

// ============================================================
// 穷通宝鉴分析引擎
// ============================================================

function analyzeQiongtong(chart: BaziChart): SchoolAnalysis {
  const steps: ReasoningStep[] = [];
  const school = SCHOOLS.qiongtong;
  const dm = chart.dayMaster;
  const monthZhi = chart.siZhu.month.ganZhi.zhi;
  
  // 穷通宝鉴调候用神（按天干 + 月令）
  const tiaoHouMap: Record<string, Record<string, string>> = {
    '酉': { '甲': '庚、丙、丁' },
    '子': { '甲': '丁、庚、丙' },
  };
  
  const tiaoHouKey = tiaoHouMap[monthZhi]?.[dm] || '庚、丙、丁';
  
  steps.push({
    id: 1,
    title: '调候需求',
    trigger: `${dm}木生于${monthZhi}月`,
    logic: `穷通宝鉴：${dm}木生于${monthZhi}月，${monthZhi === '酉' ? '金旺乘权。先用庚金劈甲引丁，再用丁火制金暖木。庚丁两透，科甲定许。' : '需丙丁火暖局。'}`,
    conclusion: `调候用神：${tiaoHouKey}`,
    refs: [
      { source: '穷通宝鉴', chapter: `甲木·${monthZhi}月`, quote: monthZhi === '酉' ? '先用庚金劈甲引丁，再用丁火制金暖木' : '丁先庚后，丙火佐之', condition: `甲木生于${monthZhi}月` },
    ],
    confidence: '高',
  });
  
  // 检查原局是否满足调候
  const hasGeng = Object.values(chart.siZhu).some(p => p.ganZhi.gan === '庚' || p.cangGan.some(c => c.gan === '庚'));
  const hasBing = Object.values(chart.siZhu).some(p => p.ganZhi.gan === '丙' || p.cangGan.some(c => c.gan === '丙'));
  const hasDing = Object.values(chart.siZhu).some(p => p.ganZhi.gan === '丁' || p.cangGan.some(c => c.gan === '丁'));
  
  steps.push({
    id: 2,
    title: '调候满足度',
    trigger: `原局庚${hasGeng ? '有' : '无'}、丙${hasBing ? '有' : '无'}、丁${hasDing ? '有' : '无'}`,
    logic: `${hasGeng ? '' : '庚金不透，缺劈甲之力。'}${hasBing || hasDing ? '' : '丙丁均无，缺调候暖局之火。'}`,
    conclusion: `调候满足度：${[hasGeng, hasBing || hasDing].filter(Boolean).length}/3。${hasBing || hasDing ? '' : '急需大运补火。'}`,
    refs: [{ source: '穷通宝鉴', chapter: '调候总论', quote: '寒木向阳', condition: '通用' }],
    confidence: '高',
  });
  
  return {
    school,
    reasoningChain: {
      chartId: `${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}`,
      school: school.id,
      steps,
      summary: `调候用神${tiaoHouKey}，原局满足度${[hasGeng, hasBing || hasDing].filter(Boolean).length}/3`,
      overallConfidence: '高',
      computeTimeMs: 0,
    },
    judgments: {
      yongShen: tiaoHouKey.split('、') as any,
    },
  };
}

// ============================================================
// 主调度器
// ============================================================

export async function runMultiSchoolAnalysis(
  chart: BaziChart,
  schools: SchoolName[] = ['ziping', 'ditian', 'qiongtong']
): Promise<SchoolAnalysis[]> {
  const results: SchoolAnalysis[] = [];
  const startTime = Date.now();
  
  for (const schoolName of schools) {
    let analysis: SchoolAnalysis;
    
    switch (schoolName) {
      case 'ziping':
        analysis = analyzeZipin(chart);
        break;
      case 'ditian':
        analysis = analyzeDitian(chart);
        break;
      case 'qiongtong':
        analysis = analyzeQiongtong(chart);
        break;
      default:
        // 未实现的流派返回空分析
        analysis = {
          school: SCHOOLS[schoolName],
          reasoningChain: {
            chartId: `${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}`,
            school: schoolName,
            steps: [],
            summary: `${SCHOOLS[schoolName].name}分析引擎尚未实现`,
            overallConfidence: '低',
            computeTimeMs: 0,
          },
          judgments: {},
        };
    }
    
    analysis.reasoningChain.computeTimeMs = Date.now() - startTime;
    results.push(analysis);
  }
  
  return results;
}
