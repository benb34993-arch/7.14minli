/**
 * mingliresearch-agent — 核心类型定义
 * 
 * 设计原则：
 * 1. 每个分析结论必须可追溯到干支组合 + 古典出处
 * 2. 多流派并行推理，冲突必须显式标注
 * 3. 置信度强制自评，边界情况标"低"
 * 4. 严格禁止巴纳姆式空泛描述
 */

// ============================================================
// 基础干支类型
// ============================================================

/** 十天干 */
export type TianGan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';

/** 十二地支 */
export type DiZhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

/** 干支组合 */
export interface GanZhi {
  gan: TianGan;
  zhi: DiZhi;
}

/** 性别 */
export type Gender = 'male' | 'female';

/** 出生信息 */
export interface BirthInfo {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: Gender;
  isLunar: boolean;
  timeZone: number;
  /** 出生地（仅记录） */
  location?: string;
  /** 是否使用真太阳时（默认false，使用钟表时间） */
  useTrueSolarTime?: boolean;
  /** 出生地经度（真太阳时计算必需），东经为正，如昆明=102.7 */
  longitude?: number;
}

// ============================================================
// 四柱与大运
// ============================================================

/** 十神 */
export type ShiShen =
  | '比肩' | '劫财'
  | '食神' | '伤官'
  | '正财' | '偏财'
  | '正官' | '七杀'
  | '正印' | '偏印';

/** 星运（长生十二宫） */
export type ZhangSheng =
  | '长生' | '沐浴' | '冠带' | '临官' | '帝旺'
  | '衰' | '病' | '死' | '墓' | '绝' | '胎' | '养';

/** 纳音 */
export type NaYin = string;

/** 藏干项 */
export interface CangGan {
  gan: TianGan;
  shiShen: ShiShen;
}

/** 单柱详情 */
export interface Pillar {
  ganZhi: GanZhi;
  shiShen: ShiShen;
  cangGan: CangGan[];
  zhangSheng: ZhangSheng;
  ziZuo: ZhangSheng;     // 自坐
  naYin: NaYin;
}

/** 四柱索引 */
export type PillarKey = 'year' | 'month' | 'day' | 'hour';

/** 大运项 */
export interface DaYun {
  ganZhi: GanZhi;
  ganShiShen: ShiShen;
  zhiShiShen: ShiShen;
  startAge: number;
  startYear: number;
  endYear: number;
  liuNian: LiuNian[];
}

/** 流年 */
export interface LiuNian {
  year: number;
  age: number;
  ganZhi: GanZhi;
}

// ============================================================
// 算法补层（格局/旺衰/关系）
// ============================================================

/** 格局判定结果 */
export interface GeJu {
  name: string;              // 格局名称，如"正官格"
  confidence: Confidence;
  basis: string;             // 判定依据，如"月支酉本气辛(正官)—纯气月支直接立格"
}

/** 旺衰评估 */
export interface WangShuai {
  level: '极旺' | '偏旺' | '中和' | '偏弱' | '极弱';
  score: number;
  confidence: Confidence;
  dimensions: {
    deLing: number;    // 得令
    changSheng: number; // 长生
    deDi: number;      // 得地
    deShi: number;     // 得势
  };
}

/** 调候用神 */
export interface TiaoHou {
  yongShen: TianGan[];
  explanation: string;
}

/** 五行旺相 */
export interface WuXingPhase {
  mu: '旺' | '相' | '休' | '囚' | '死';
  huo: '旺' | '相' | '休' | '囚' | '死';
  tu: '旺' | '相' | '休' | '囚' | '死';
  jin: '旺' | '相' | '休' | '囚' | '死';
  shui: '旺' | '相' | '休' | '囚' | '死';
}

/** 五行统计 */
export interface WuXingCount {
  mu: number;
  huo: number;
  tu: number;
  jin: number;
  shui: number;
}

/** 天干关系 */
export interface GanRelation {
  type: '相合' | '相克' | '相冲';
  ganPair: [TianGan, TianGan];
  pillars: [PillarKey, PillarKey];
  detail?: string;
}

/** 地支关系 */
export interface ZhiRelation {
  type: '六合' | '三合' | '六冲' | '六害' | '三刑' | '暗合' | '半合' | '三会';
  zhiPair?: [DiZhi, DiZhi];
  zhiGroup?: DiZhi[];
  pillars: [PillarKey, ...PillarKey[]];
  detail?: string;
}

/** 整柱判定 */
export type PillarJudgment = '截脚' | '盖头' | '天地同气' | '天生地' | '地支生天干';

// ============================================================
// 完整八字命盘
// ============================================================

export interface BaziChart {
  birthInfo: BirthInfo;
  siZhu: Record<PillarKey, Pillar>;
  dayMaster: TianGan;
  daYunStart: number;        // 起运岁数
  daYun: DaYun[];
  enrichment: {
    geJu: GeJu;
    wangShuai: WangShuai;
    tiaoHou: TiaoHou;
    wuXingPhase: WuXingPhase;
    wuXingCount: WuXingCount;
    wuXingCountWithCangGan: WuXingCount;
    ganRelations: GanRelation[];
    zhiRelations: ZhiRelation[];
    pillarJudgments: Record<PillarKey, PillarJudgment>;
  };
  /** 元数据：算法版本、计算时间等 */
  meta: {
    engine: string;
    version: string;
    computedAt: string;
  };
}

// ============================================================
// 置信度体系
// ============================================================

/**
 * 置信度分级（强制标注）
 * 
 * 高: 干支组合明确、古典有据、多派一致
 * 中: 有依据但存在边界模糊或多解性
 * 低: 交界状态、古籍分歧、仅限参考
 */
export type Confidence = '高' | '中' | '低';

// ============================================================
// 古典出处（可追溯引用）
// ============================================================

export interface ClassicalRef {
  /** 典籍名称 */
  source: '渊海子平' | '子平真诠' | '滴天髓' | '三命通会' | '穷通宝鉴' | '其他';
  /** 章节/卷 */
  chapter?: string;
  /** 原文摘要或核心论断 */
  quote: string;
  /** 适用条件 */
  condition: string;
}

// ============================================================
// 推理链：核心数据结构
// ============================================================

/** 推理步骤 — 推理链的基本单元 */
export interface ReasoningStep {
  /** 步骤序号 */
  id: number;
  /** 步骤标题 */
  title: string;
  /** 触发此步骤的干支事实（不写这个 = 巴纳姆） */
  trigger: string;
  /** 推理逻辑 */
  logic: string;
  /** 结论 */
  conclusion: string;
  /** 古典出处列表 */
  refs: ClassicalRef[];
  /** 该步骤置信度 */
  confidence: Confidence;
  /** 子步骤（可选，递归） */
  children?: ReasoningStep[];
}

/** 推理链 — 完整的可追溯推理过程 */
export interface ReasoningChain {
  /** 命盘标识 */
  chartId: string;
  /** 流派 */
  school: SchoolName;
  /** 推理步骤列表 */
  steps: ReasoningStep[];
  /** 最终结论摘要 */
  summary: string;
  /** 整体置信度 */
  overallConfidence: Confidence;
  /** 计算耗时（ms） */
  computeTimeMs: number;
}

// ============================================================
// 流派定义
// ============================================================

/** 支持的命理流派 */
export type SchoolName = 
  | 'ziping'       // 子平法（格局派）
  | 'ditian'       // 滴天髓（天道派）
  | 'qiongtong'    // 穷通宝鉴（调候派）
  | 'shensha'      // 神煞派
  | 'nayin';       // 纳音派

/** 流派元信息 */
export interface SchoolMeta {
  id: SchoolName;
  name: string;
  description: string;
  primaryClassics: string[];
  focusAreas: string[];
}

// ============================================================
// 流派分析结果
// ============================================================

export interface SchoolAnalysis {
  school: SchoolMeta;
  reasoningChain: ReasoningChain;
  /** 核心判断摘要 */
  judgments: {
    geJu?: string;
    yongShen?: TianGan[];
    xiShen?: TianGan[];
    jiShen?: TianGan[];
    liuNianHighlight?: string;
  };
}

// ============================================================
// 交叉验证
// ============================================================

/** 两个流派在某个维度上的对比 */
export interface CrossComparison {
  dimension: string;          // 对比维度，如"格局判定""用神选择"
  agreements: string[];       // 一致点
  disagreements: string[];    // 分歧点
  resolution?: string;        // 调和/判定结论
  resolverConfidence: Confidence;
}

/** 交叉验证报告 */
export interface CrossValidation {
  comparisons: CrossComparison[];
  agreementScore: number;     // 一致度打分 (0-1)
  summary: string;
  /** 冲突处理规则说明 */
  resolutionRules: string[];
}

// ============================================================
// 最终分析报告
// ============================================================

export interface AnalysisReport {
  /** 报告 ID */
  id: string;
  /** 原始命盘 */
  chart: BaziChart;
  /** 各流派独立分析 */
  schoolAnalyses: SchoolAnalysis[];
  /** 交叉验证 */
  crossValidation: CrossValidation;
  /** 综合结论 */
  synthesis: {
    summary: string;
    keyFindings: string[];
    risks: string[];
    strengths: string[];
    confidence: Confidence;
  };
  /** 生成元数据 */
  meta: {
    generatedAt: string;
    engineVersion: string;
    schoolsUsed: SchoolName[];
    computeTimeMs: number;
  };
}

// ============================================================
// 知识库类型
// ============================================================

/** 知识条目类别 */
export type KnowledgeCategory =
  | '格局' | '用神' | '大运' | '十神' | '五行'
  | '神煞' | '纳音' | '刑冲合害' | '调候' | '其他';

/** 知识库条目 */
export interface KnowledgeEntry {
  id: string;
  source: ClassicalRef['source'];
  category: KnowledgeCategory;
  chapter?: string;
  /** 关键词（用于匹配触发条件） */
  keywords: string[];
  /** 适用条件（干支组合条件） */
  conditions: string;
  /** 知识内容 */
  content: string;
  /** 置信度（该古典论断在实践中的可靠性） */
  reliability: Confidence;
}

// ============================================================
// CLI 相关
// ============================================================

export interface AnalyzeOptions {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: Gender;
  schools?: SchoolName[];
  output?: 'json' | 'markdown' | 'text';
  verbose?: boolean;
}

export interface BatchOptions {
  inputFile: string;
  schools?: SchoolName[];
  outputDir: string;
  parallel?: number;
}
