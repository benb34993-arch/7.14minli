/**
 * 知识库 — 四部经典结构化命理知识
 * 
 * 设计原则：
 * 1. 每条知识有出处、有适用条件
 * 2. 按类别索引，支持条件匹配
 * 3. 标注可靠性（防止盲目引用争议内容）
 */

import type { KnowledgeEntry, Confidence } from '../types/index.js';

// ============================================================
// 子平法核心知识（渊海子平 + 子平真诠）
// ============================================================

const ZIPING_KNOWLEDGE: KnowledgeEntry[] = [
  // === 格局 ===
  {
    id: 'zp-001',
    source: '子平真诠',
    category: '格局',
    chapter: '论用神',
    keywords: ['格局', '月令', '用神', '取格'],
    conditions: '月支本气确定后立格',
    content: '八字用神，专求月令。以日干配月令地支，而生克不同，格局分焉。财官印食，此用神之善而顺用之者也；杀伤劫刃，此用神之不善而逆用之者也。',
    reliability: '高',
  },
  {
    id: 'zp-002',
    source: '子平真诠',
    category: '格局',
    chapter: '论正官',
    keywords: ['正官', '正官格', '官星'],
    conditions: '月支本气为正官',
    content: '官以克身，虽与七杀有别，终受彼制。何以反云顺用？盖官星乃贵气之物，若得印绶护卫、财星生扶，则官星有气，日主自旺。官旺身旺，贵不可言。',
    reliability: '高',
  },
  {
    id: 'zp-003',
    source: '子平真诠',
    category: '格局',
    chapter: '论正官',
    keywords: ['正官', '身弱', '官旺', '印绶'],
    conditions: '正官格身弱',
    content: '若官旺身弱，则需印绶以化官生身，此谓"官印相生"。官生印，印生身，转克为生，反凶为吉。若官旺身弱无印，则官变为鬼，克身太过。',
    reliability: '高',
  },
  {
    id: 'zp-004',
    source: '渊海子平',
    category: '格局',
    chapter: '正官格',
    keywords: ['正官', '伤官', '破格'],
    conditions: '正官格见伤官',
    content: '正官格最忌伤官，伤官见官，为祸百端。官星被伤，贵气受损。若有印绶制伤官而护官，则反为贵格。',
    reliability: '高',
  },
  {
    id: 'zp-005',
    source: '子平真诠',
    category: '格局',
    chapter: '论财格',
    keywords: ['正财', '偏财', '财格'],
    conditions: '月支本气为正财或偏财',
    content: '财为我克，使用之物也。财格以日主有力为先，日主强方能任财。财旺身弱，则为富屋贫人，反为财所累。财格喜食伤生财，忌比劫夺财。',
    reliability: '高',
  },
  {
    id: 'zp-006',
    source: '子平真诠',
    category: '格局',
    chapter: '论印绶',
    keywords: ['正印', '偏印', '印格'],
    conditions: '月支本气为正印或偏印',
    content: '印绶者，生我者也。印格以官杀为源，官印相生为上格。印旺身强，何劳印生？此时需财星破印，否则印多身旺，反为庸碌。',
    reliability: '高',
  },
  {
    id: 'zp-007',
    source: '子平真诠',
    category: '格局',
    chapter: '论食神',
    keywords: ['食神', '食神格'],
    conditions: '月支本气为食神',
    content: '食神为我生之物，能泄秀气、生财星、制七杀。食神格喜身旺、喜财星，忌偏印（枭神夺食）。食神制杀，不使杀攻身，格成英雄。',
    reliability: '高',
  },
  {
    id: 'zp-008',
    source: '子平真诠',
    category: '格局',
    chapter: '论七杀',
    keywords: ['七杀', '七杀格', '偏官'],
    conditions: '月支本气为七杀',
    content: '七杀攻身，乃不善之用神，须逆用。制杀之道有三：食神制杀为上，印绶化杀次之，身强敌杀为下。身杀两停，亦为贵格。',
    reliability: '高',
  },

  // === 用神 ===
  {
    id: 'zp-101',
    source: '子平真诠',
    category: '用神',
    chapter: '论用神',
    keywords: ['用神', '取用', '扶抑', '病药'],
    conditions: '通用取用原则',
    content: '用神者，八字所用之神也。取用之道，首看月令，次观日主强弱。身强则抑之（官杀克、食伤泄、财星耗），身弱则扶之（印绶生、比劫助）。此扶抑之法也。',
    reliability: '高',
  },
  {
    id: 'zp-102',
    source: '子平真诠',
    category: '用神',
    chapter: '论用神变化',
    keywords: ['用神', '变化', '兼格'],
    conditions: '月支有余气透干',
    content: '月令用神，有正用，有变用。如寅月甲木当令为正用，若戊土或丙火透干，则变为偏财格或食神格。用神变化，贵在通透。',
    reliability: '中',
  },
  {
    id: 'zp-103',
    source: '渊海子平',
    category: '用神',
    chapter: '论用神',
    keywords: ['用神', '有情', '无情'],
    conditions: '用神有力与无力之辨',
    content: '用神得地得时，谓之有情；用神失时失地，谓之无情。有用神而无扶助，如同宝剑在匣；有用神而逢生旺，如虎添翼。',
    reliability: '高',
  },

  // === 大运 ===
  {
    id: 'zp-201',
    source: '渊海子平',
    category: '大运',
    chapter: '论大运',
    keywords: ['大运', '行运', '顺逆'],
    conditions: '通用大运判断',
    content: '大运者，人生之阶段也。十年一运，干支各管五年。运喜行用神之地，忌入忌神之乡。运行用神则吉，行忌神则凶。然亦须看原局根基。',
    reliability: '高',
  },
  {
    id: 'zp-202',
    source: '子平真诠',
    category: '大运',
    chapter: '论行运',
    keywords: ['大运', '格局', '行运变化'],
    conditions: '行运与格局的关系',
    content: '运行之地，须与格局配合。正官格喜行印运（官印相生）或财运（财生官），忌行伤官运（伤官见官）。财格喜行食伤运（食伤生财），忌行比劫运（比劫夺财）。',
    reliability: '高',
  },

  // === 十神 ===
  {
    id: 'zp-301',
    source: '渊海子平',
    category: '十神',
    chapter: '十神总论',
    keywords: ['正官', '官星'],
    conditions: '正官的性质',
    content: '正官者，克我之异性也。为官为禄，代表法规、纪律、上级、丈夫（女命）。官星宜纯不宜杂，宜透不宜藏，宜有财印相辅。',
    reliability: '高',
  },
  {
    id: 'zp-302',
    source: '渊海子平',
    category: '十神',
    chapter: '十神总论',
    keywords: ['七杀', '偏官'],
    conditions: '七杀的性质',
    content: '七杀者，克我之同性也。其性刚暴，若无制化，攻身无情。然杀刃双显、食神制杀，亦为大将之才。杀无制则贱，杀有制则为偏官。',
    reliability: '高',
  },
  {
    id: 'zp-303',
    source: '渊海子平',
    category: '十神',
    chapter: '十神总论',
    keywords: ['正印', '印星'],
    conditions: '正印的性质',
    content: '正印者，生我之异性也。代表母亲、学业、文书、庇荫。印为护身之本，身弱见印如鱼得水。印多则依赖性强，反受其累。',
    reliability: '高',
  },
];

// ============================================================
// 滴天髓核心知识
// ============================================================

const DITIAN_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'dt-001',
    source: '滴天髓',
    category: '格局',
    chapter: '天道篇',
    keywords: ['天道', '全局', '整体观'],
    conditions: '滴天髓核心思想',
    content: '欲识三元万法宗，先观帝载与神功。坤元合德机缄通，五气偏全定吉凶。',
    reliability: '高',
  },
  {
    id: 'dt-002',
    source: '滴天髓',
    category: '格局',
    chapter: '体用篇',
    keywords: ['体用', '日主', '全局'],
    conditions: '体用论',
    content: '道有体用，不可一端论也。日主为体，提纲为用。体用须配合得宜，不可偏废。日主强则提纲为用，提纲强则日主为体。',
    reliability: '中', // 滴天髓抽象，需结合其他经典
  },
  {
    id: 'dt-003',
    source: '滴天髓',
    category: '格局',
    chapter: '格局篇',
    keywords: ['格局', '真假'],
    conditions: '格局真假之辨',
    content: '令上寻真聚得真，假神休要乱真神。真神得用平生贵，用假终为碌碌人。',
    reliability: '高',
  },
  {
    id: 'dt-004',
    source: '滴天髓',
    category: '用神',
    chapter: '中和篇',
    keywords: ['中和', '平衡', '太过', '不及'],
    conditions: '全局平衡判断',
    content: '既识中和之正理，而于五行之妙，有全能焉。太过者损之斯成，不及者益之则利。',
    reliability: '高',
  },
  {
    id: 'dt-005',
    source: '滴天髓',
    category: '刑冲合害',
    chapter: '刑冲篇',
    keywords: ['刑', '冲', '合', '害'],
    conditions: '刑冲合害的作用',
    content: '支神只以冲为重，刑与穿兮动不动。暗冲暗会尤为喜，彼冲我兮皆冲起。',
    reliability: '中',
  },
  {
    id: 'dt-006',
    source: '滴天髓',
    category: '大运',
    chapter: '岁运篇',
    keywords: ['大运', '流年', '太岁'],
    conditions: '大运流年的关系',
    content: '休囚系乎运，尤系乎岁。战冲视其孰降，和好视其孰切。何为战？何为冲？何为和？何为好？',
    reliability: '高',
  },
];

// ============================================================
// 穷通宝鉴核心知识（调候派）
// ============================================================

const QIONGTONG_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'qt-001',
    source: '穷通宝鉴',
    category: '调候',
    chapter: '甲木总论',
    keywords: ['甲木', '调候', '用神'],
    conditions: '日主为甲木，生于各月',
    content: '甲木参天，脱胎要火。春不容金，秋不容土。火炽乘龙，水荡骑虎。地润天和，植立千古。',
    reliability: '高',
  },
  {
    id: 'qt-002',
    source: '穷通宝鉴',
    category: '调候',
    chapter: '甲木·酉月',
    keywords: ['甲木', '酉月', '庚金', '丙丁'],
    conditions: '甲木生于酉月（白露后至寒露前）',
    content: '八月甲木，金旺乘权。先用庚金劈甲引丁，再用丁火制金暖木。无庚则甲木不能成才，无丁则金寒水冷。庚丁两透，科甲定许。',
    reliability: '高',
  },
  {
    id: 'qt-003',
    source: '穷通宝鉴',
    category: '调候',
    chapter: '甲木·子月',
    keywords: ['甲木', '子月', '印绶', '火'],
    conditions: '甲木生于子月（大雪后至小寒前）',
    content: '十一月甲木，木性生寒。丁先庚后，丙火佐之。水多以戊土制之，寒木向阳，方有生机。',
    reliability: '高',
  },
  {
    id: 'qt-004',
    source: '穷通宝鉴',
    category: '调候',
    chapter: '甲木·辰月',
    keywords: ['甲木', '辰月', '庚金', '壬水'],
    conditions: '甲木生于辰月（清明后至立夏前）',
    content: '三月甲木，木气将衰。先用庚金，次用壬水。庚金劈甲，壬水润木，方成栋梁。',
    reliability: '中',
  },
  {
    id: 'qt-005',
    source: '穷通宝鉴',
    category: '调候',
    chapter: '调候总论',
    keywords: ['调候', '寒暖', '燥湿'],
    conditions: '通用调候原则',
    content: '寒木向阳，金水润下。寒暖燥湿，四者平衡。过于寒者需火暖局，过于燥者需水润泽。',
    reliability: '高',
  },
];

// ============================================================
// 五行关系
// ============================================================

const WUXING_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'wx-001',
    source: '三命通会',
    category: '五行',
    chapter: '五行生克',
    keywords: ['五行', '生克', '金克木', '木弱金旺'],
    conditions: '金旺木弱',
    content: '金能克木，木多金缺；木弱逢金，必为砍折。金旺木死，需水通关，以成金生水、水生木之局。若无水通关，则金直接伤木，为祸不浅。',
    reliability: '高',
  },
  {
    id: 'wx-002',
    source: '三命通会',
    category: '五行',
    chapter: '五行反侮',
    keywords: ['五行', '反侮', '木坚金缺'],
    conditions: '木旺金弱',
    content: '木能克土，土重木折；火能克金，金多火熄。五行之克，强者胜弱，理之常也。然旺者反受其制，此为反侮。',
    reliability: '高',
  },
  {
    id: 'wx-003',
    source: '三命通会',
    category: '五行',
    chapter: '五行中和',
    keywords: ['五行', '中和', '平衡'],
    conditions: '通用',
    content: '五行贵在中和，偏枯者多凶。然有病方为贵，无伤不是奇。格局高低，不全在中和，而在配合得宜。',
    reliability: '高',
  },
];

// ============================================================
// 十神深化（渊海子平 + 三命通会）
// ============================================================

const SHISHEN_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'ss-001',
    source: '渊海子平',
    category: '十神',
    chapter: '论正财',
    keywords: ['正财', '偏财', '财星'],
    conditions: '财星的性质',
    content: '正财者，我克之异性也。为妻为财，代表财富、资产、物质享受。财宜藏不宜露，露则易被劫夺。财星喜食伤生之，忌比劫夺之。',
    reliability: '高',
  },
  {
    id: 'ss-002',
    source: '渊海子平',
    category: '十神',
    chapter: '论偏财',
    keywords: ['偏财', '横财', '意外之财'],
    conditions: '偏财的性质',
    content: '偏财者，我克之同性也。为父为妾，代表意外之财、投机之利。偏财格之人慷慨大方，但不善积蓄。财旺身弱则为富屋贫人。',
    reliability: '高',
  },
  {
    id: 'ss-003',
    source: '渊海子平',
    category: '十神',
    chapter: '论食神',
    keywords: ['食神', '福星', '寿星'],
    conditions: '食神的性质',
    content: '食神者，我生之同性也。为子为福，代表口福、艺术、表达能力、享乐。食神制杀，格成英雄。食神生财，富贵自来。',
    reliability: '高',
  },
  {
    id: 'ss-004',
    source: '渊海子平',
    category: '十神',
    chapter: '论伤官',
    keywords: ['伤官', '才华', '傲气'],
    conditions: '伤官的性质',
    content: '伤官者，我生之异性也。才华横溢，聪明傲物。伤官见官，为祸百端。然伤官生财，亦可成富格。伤官配印，以印制伤，反为贵格。',
    reliability: '高',
  },
  {
    id: 'ss-005',
    source: '渊海子平',
    category: '十神',
    chapter: '论偏印',
    keywords: ['偏印', '枭神', '倒食'],
    conditions: '偏印的性质',
    content: '偏印者，生我之同性也。又名枭神。偏印夺食，则福受损。然身弱印绶为用，偏印亦能生身。偏印格须看配合，不可一概而论。',
    reliability: '中',
  },
  {
    id: 'ss-006',
    source: '渊海子平',
    category: '十神',
    chapter: '论比劫',
    keywords: ['比肩', '劫财', '比劫'],
    conditions: '比劫的性质',
    content: '比肩者，同我之同性也。劫财者，同我之异性也。比劫帮身，身弱得之为吉。比劫夺财，财弱见之为凶。比劫多则兄弟多，亦主竞争。',
    reliability: '高',
  },
];

// ============================================================
// 穷通宝鉴 — 十天干十二月调候大全
// ============================================================

const QIONGTONG_FULL: KnowledgeEntry[] = [
  // 乙木
  {
    id: 'qt-b1', source: '穷通宝鉴', category: '调候', chapter: '乙木·寅月',
    keywords: ['乙木', '寅月', '丙火', '癸水'], conditions: '乙木生于寅月',
    content: '正月乙木，犹有余寒。专用丙火暖局，癸水润木。丙癸两透，科甲富贵。',
    reliability: '高',
  },
  {
    id: 'qt-b2', source: '穷通宝鉴', category: '调候', chapter: '乙木·午月',
    keywords: ['乙木', '午月', '癸水'], conditions: '乙木生于午月',
    content: '五月乙木，火炎土燥。专用癸水润泽，癸水透干，富贵可期。',
    reliability: '高',
  },
  {
    id: 'qt-b3', source: '穷通宝鉴', category: '调候', chapter: '乙木·申月',
    keywords: ['乙木', '申月', '丙火', '癸水', '己土'], conditions: '乙木生于申月',
    content: '七月乙木，庚金乘令。先用丙火制金，次用癸水润木。己土亦可培木之根。',
    reliability: '高',
  },
  // 丙火
  {
    id: 'qt-c1', source: '穷通宝鉴', category: '调候', chapter: '丙火·子月',
    keywords: ['丙火', '子月', '壬水', '戊土'], conditions: '丙火生于子月',
    content: '十一月丙火，水旺火衰。专用壬水映照，戊土制水护火。壬戊两透，贵格。',
    reliability: '高',
  },
  {
    id: 'qt-c2', source: '穷通宝鉴', category: '调候', chapter: '丙火·午月',
    keywords: ['丙火', '午月', '壬水'], conditions: '丙火生于午月',
    content: '五月丙火，炎威莫当。专用壬水解炎，庚金发源。壬庚两透，富贵双全。',
    reliability: '高',
  },
  // 丁火
  {
    id: 'qt-d1', source: '穷通宝鉴', category: '调候', chapter: '丁火·子月',
    keywords: ['丁火', '子月', '甲木', '庚金'], conditions: '丁火生于子月',
    content: '十一月丁火，火值衰微。专用甲木生火，庚金劈甲引丁。甲庚两透，贵格。',
    reliability: '高',
  },
  {
    id: 'qt-d2', source: '穷通宝鉴', category: '调候', chapter: '丁火·酉月',
    keywords: ['丁火', '酉月', '甲木', '庚金'], conditions: '丁火生于酉月',
    content: '八月丁火，金旺火衰。先用甲木生火，庚金劈甲。甲庚并用，方成贵格。',
    reliability: '高',
  },
  // 戊土
  {
    id: 'qt-e1', source: '穷通宝鉴', category: '调候', chapter: '戊土·寅月',
    keywords: ['戊土', '寅月', '丙火', '甲木', '癸水'], conditions: '戊土生于寅月',
    content: '正月戊土，寒气未除。专用丙火暖土，甲木疏土，癸水润土。',
    reliability: '高',
  },
  {
    id: 'qt-e2', source: '穷通宝鉴', category: '调候', chapter: '戊土·午月',
    keywords: ['戊土', '午月', '壬水', '甲木'], conditions: '戊土生于午月',
    content: '五月戊土，火炎土燥。先用壬水解炎，次用甲木疏土。壬甲两透，富贵。',
    reliability: '高',
  },
  // 己土
  {
    id: 'qt-f1', source: '穷通宝鉴', category: '调候', chapter: '己土·子月',
    keywords: ['己土', '子月', '丙火', '甲木'], conditions: '己土生于子月',
    content: '十一月己土，水冷土寒。专用丙火暖土，甲木疏土。丙甲两透，贵格。',
    reliability: '高',
  },
  // 庚金
  {
    id: 'qt-g1', source: '穷通宝鉴', category: '调候', chapter: '庚金·寅月',
    keywords: ['庚金', '寅月', '丙火', '戊土', '丁火'], conditions: '庚金生于寅月',
    content: '正月庚金，余寒未尽。专用丙火暖金，戊土生金，丁火炼金。',
    reliability: '高',
  },
  {
    id: 'qt-g2', source: '穷通宝鉴', category: '调候', chapter: '庚金·午月',
    keywords: ['庚金', '午月', '壬水', '癸水'], conditions: '庚金生于午月',
    content: '五月庚金，火旺金熔。专用壬水解炎护金，癸水次之。',
    reliability: '高',
  },
  // 辛金
  {
    id: 'qt-h1', source: '穷通宝鉴', category: '调候', chapter: '辛金·子月',
    keywords: ['辛金', '子月', '丙火', '壬水'], conditions: '辛金生于子月',
    content: '十一月辛金，水冷金寒。专用丙火暖局，壬水淘洗。丙壬两透，金白水清。',
    reliability: '高',
  },
  // 壬水
  {
    id: 'qt-i1', source: '穷通宝鉴', category: '调候', chapter: '壬水·午月',
    keywords: ['壬水', '午月', '癸水', '庚金', '辛金'], conditions: '壬水生于午月',
    content: '五月壬水，火旺水涸。专用癸水助水，庚辛生水之源。',
    reliability: '高',
  },
  // 癸水
  {
    id: 'qt-j1', source: '穷通宝鉴', category: '调候', chapter: '癸水·子月',
    keywords: ['癸水', '子月', '丙火', '辛金'], conditions: '癸水生于子月',
    content: '十一月癸水，水旺当令。专用丙火暖局解冻，辛金生水。丙辛两透，金温水暖。',
    reliability: '高',
  },
];

// ============================================================
// 刑冲合害详解
// ============================================================

const XINGCHONG_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'xc-001',
    source: '三命通会',
    category: '刑冲合害',
    chapter: '论六合',
    keywords: ['六合', '地支合'],
    conditions: '地支六合',
    content: '子丑合土，寅亥合木，卯戌合火，辰酉合金，巳申合水，午未合日月。六合主亲合、合作，合化则五行改变，需看化神是否有力。',
    reliability: '高',
  },
  {
    id: 'xc-002',
    source: '三命通会',
    category: '刑冲合害',
    chapter: '论六冲',
    keywords: ['六冲', '地支冲'],
    conditions: '地支六冲',
    content: '子午冲、丑未冲、寅申冲、卯酉冲、辰戌冲、巳亥冲。冲主变动、冲突、分离。冲则有变，变则有吉凶。忌神被冲则吉，用神被冲则凶。',
    reliability: '高',
  },
  {
    id: 'xc-003',
    source: '三命通会',
    category: '刑冲合害',
    chapter: '论六害',
    keywords: ['六害', '穿害'],
    conditions: '地支六害',
    content: '子未害、丑午害、寅巳害、卯辰害、申亥害、酉戌害。害主暗中损害、不睦。害入夫妻宫则婚姻不顺，入子女宫则亲子不和。',
    reliability: '高',
  },
  {
    id: 'xc-004',
    source: '三命通会',
    category: '刑冲合害',
    chapter: '论三刑',
    keywords: ['三刑', '无礼之刑', '恃势之刑', '无恩之刑'],
    conditions: '地支三刑',
    content: '寅巳申为无恩之刑，丑戌未为恃势之刑，子卯为无礼之刑，辰午酉亥为自刑。刑主动摇、伤害、官非。但有刑方为贵，不刑不发。',
    reliability: '中',
  },
  {
    id: 'xc-005',
    source: '渊海子平',
    category: '刑冲合害',
    chapter: '论暗合',
    keywords: ['暗合', '地支暗合'],
    conditions: '地支暗合',
    content: '寅丑暗合、卯申暗合、午亥暗合。暗合主隐密之事、暗中的合作或感情。暗合入夫妻宫，主婚外情或隐婚。',
    reliability: '中',
  },
  {
    id: 'xc-006',
    source: '子平真诠',
    category: '刑冲合害',
    chapter: '论合冲先后',
    keywords: ['合冲', '先后', '贪合忘冲'],
    conditions: '合冲并见',
    content: '合冲并见，以先见者为主。合能解冲，冲能解合。贪合忘冲，贪冲忘合。合冲先后，吉凶悬殊。',
    reliability: '中',
  },
];

// ============================================================
// 大运流年细化
// ============================================================

const DAYUN_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'dy-001',
    source: '渊海子平',
    category: '大运',
    chapter: '论起运',
    keywords: ['起运', '顺排', '逆排'],
    conditions: '起运规则',
    content: '阳男阴女顺行，阴男阳女逆行。顺行者从月柱顺排大运，逆行者从月柱逆排大运。起运岁数以节气日数为准，三日为一岁。',
    reliability: '高',
  },
  {
    id: 'dy-002',
    source: '三命通会',
    category: '大运',
    chapter: '论行运吉凶',
    keywords: ['行运', '喜忌', '用神运', '忌神运'],
    conditions: '大运吉凶判断',
    content: '运行用神之地则吉，行忌神之地则凶。然须看原局根基：原局用神有力，虽行忌运不为大害；原局忌神肆虐，虽行好运难有大成。',
    reliability: '高',
  },
  {
    id: 'dy-003',
    source: '滴天髓',
    category: '大运',
    chapter: '岁运篇',
    keywords: ['流年', '太岁', '岁运'],
    conditions: '流年判断',
    content: '太岁为一年之主，大运为十年之君。流年如客，大运如主。客来伤主，其年多凶；主来迎客，其年多吉。',
    reliability: '中',
  },
  {
    id: 'dy-004',
    source: '子平真诠',
    category: '大运',
    chapter: '论行运成格变格',
    keywords: ['行运', '成格', '变格'],
    conditions: '大运改变格局',
    content: '原局不成格，运中成格则有阶段性成就。原格被运中破坏，则该运期间原格局失效。成格之运如昙花一现，过运则散。',
    reliability: '中',
  },
];

// ============================================================
// 三命通会综合
// ============================================================

const SANMING_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'sm-001',
    source: '三命通会',
    category: '格局',
    chapter: '论日主',
    keywords: ['日主', '十天干', '特性'],
    conditions: '十天干日主特性',
    content: '甲木参天，脱胎要火。乙木虽柔，刲羊解牛。丙火猛烈，欺霜侮雪。丁火柔中，内性昭融。戊土固重，既中且正。己土卑湿，中正蓄藏。庚金带煞，刚健为最。辛金软弱，温润而清。壬水通河，能泄金气。癸水至弱，达于天津。',
    reliability: '高',
  },
  {
    id: 'sm-002',
    source: '三命通会',
    category: '其他',
    chapter: '论疾病',
    keywords: ['疾病', '健康', '五行'],
    conditions: '五行与疾病',
    content: '木主肝胆，火主心小肠，土主脾胃，金主肺大肠，水主肾膀胱。五行偏枯则相应脏腑受损。木弱金旺，肝胆易病。',
    reliability: '中',
  },
  {
    id: 'sm-003',
    source: '三命通会',
    category: '其他',
    chapter: '论六亲',
    keywords: ['六亲', '父母', '兄弟', '夫妻', '子女'],
    conditions: '十神与六亲',
    content: '印为母，财为父，比劫为兄弟，官杀为子女（男命以官杀为子女），食伤为子女（女命以食伤为子女）。看六亲以宫位为主，十神为辅。',
    reliability: '高',
  },
];

// ============================================================
// 神煞类
// ============================================================

const SHENSHA_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'sha-001', source: '三命通会', category: '神煞', chapter: '论天乙贵人',
    keywords: ['天乙贵人', '贵人'], conditions: '天乙贵人查法',
    content: '甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸兔蛇藏，六辛逢虎马，此是贵人方。天乙贵人为诸贵之首，逢之主聪明、遇难有救。',
    reliability: '高',
  },
  {
    id: 'sha-002', source: '三命通会', category: '神煞', chapter: '论文昌',
    keywords: ['文昌', '文昌星', '学业'], conditions: '文昌星查法',
    content: '文昌星主学业、文书、科甲。甲乙巳午报君知，丙戊申宫丁己鸡，庚猪辛鼠壬逢虎，癸人见兔入云梯。',
    reliability: '中',
  },
  {
    id: 'sha-003', source: '三命通会', category: '神煞', chapter: '论驿马',
    keywords: ['驿马', '迁移', '奔波'], conditions: '驿马查法',
    content: '寅午戌马在申，申子辰马在寅，巳酉丑马在亥，亥卯未马在巳。驿马主动，逢冲则动，逢合则止。马星带财则因动得财，带官则因动升迁。',
    reliability: '高',
  },
  {
    id: 'sha-004', source: '三命通会', category: '神煞', chapter: '论桃花',
    keywords: ['桃花', '咸池', '异性缘'], conditions: '桃花查法',
    content: '寅午戌兔从茅里出，申子辰鸡叫乱人伦，亥卯未鼠子当头忌，巳酉丑跃马南方走。桃花主情欲、人缘、艺术。墙外桃花为忌，墙内桃花为喜。',
    reliability: '高',
  },
  {
    id: 'sha-005', source: '三命通会', category: '神煞', chapter: '论羊刃',
    keywords: ['羊刃', '阳刃', '刚强'], conditions: '羊刃查法',
    content: '甲刃在卯，乙刃在寅，丙戊刃在午，丁己刃在巳，庚刃在酉，辛刃在申，壬刃在子，癸刃在亥。羊刃主刚强果断，然羊刃驾杀方为贵，刃无杀则凶。',
    reliability: '高',
  },
  {
    id: 'sha-006', source: '三命通会', category: '神煞', chapter: '论华盖',
    keywords: ['华盖', '孤独', '艺术', '哲学'], conditions: '华盖查法',
    content: '寅午戌见戌，巳酉丑见丑，申子辰见辰，亥卯未见未。华盖主孤独、清高、哲学、艺术、宗教倾向。华盖逢空，多为僧道之命。',
    reliability: '中',
  },
  {
    id: 'sha-007', source: '三命通会', category: '神煞', chapter: '论天德月德',
    keywords: ['天德', '月德', '贵人'], conditions: '天月二德查法',
    content: '天德月德为解救之神，主逢凶化吉。天德贵人更胜月德。二德入命，心地善良，灾祸不侵。',
    reliability: '高',
  },
  {
    id: 'sha-008', source: '三命通会', category: '神煞', chapter: '论将星',
    keywords: ['将星', '领导力', '权威'], conditions: '将星查法',
    content: '寅午戌见午，巳酉丑见酉，申子辰见子，亥卯未见卯。将星主权柄、领导力、组织才能。将星得地，有统兵率众之能。',
    reliability: '中',
  },
  {
    id: 'sha-009', source: '三命通会', category: '神煞', chapter: '论空亡',
    keywords: ['空亡', '旬空', '虚无'], conditions: '空亡查法',
    content: '空亡者，日柱旬中所缺之支也。空亡主虚而不实，有始无终。吉神空亡则减力，凶神空亡则减凶。空亡逢冲则实，实则可期。',
    reliability: '高',
  },
  {
    id: 'sha-010', source: '渊海子平', category: '神煞', chapter: '论禄神',
    keywords: ['禄神', '临官', '建禄'], conditions: '禄神查法',
    content: '甲禄在寅，乙禄在卯，丙戊禄在巳，丁己禄在午，庚禄在申，辛禄在酉，壬禄在亥，癸禄在子。禄者，爵禄也。禄神为日主临官之地，主稳定收入、社会地位。',
    reliability: '高',
  },
];

// ============================================================
// 日柱专项（甲子、庚申等特殊日柱）
// ============================================================

const RIZHU_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'rz-001', source: '三命通会', category: '其他', chapter: '论甲子日',
    keywords: ['甲子', '甲子日'], conditions: '日柱为甲子',
    content: '甲子日，天德贵人日。甲坐子水正印，坐下有印，聪明仁厚。子为甲木沐浴之地，亦有桃花之象。甲子日生人，大多品性端正，有学习天赋。',
    reliability: '中',
  },
  {
    id: 'rz-002', source: '三命通会', category: '其他', chapter: '论庚申日',
    keywords: ['庚申', '庚申日'], conditions: '日柱为庚申',
    content: '庚申日，干支一气，刚金之极。坐禄归禄，身强体健。庚申日生人，性格刚毅，不轻易认输。若配火炼之，可成大器。',
    reliability: '中',
  },
  {
    id: 'rz-003', source: '三命通会', category: '其他', chapter: '论戊子日',
    keywords: ['戊子', '戊子日'], conditions: '日柱为戊子',
    content: '戊子日，土坐水位。子中癸水为戊土正财，坐下财星，一生与财有缘。然土虚水旺，需火土帮扶，否则富屋贫人。',
    reliability: '中',
  },
  {
    id: 'rz-004', source: '三命通会', category: '其他', chapter: '论丙午日',
    keywords: ['丙午', '丙午日'], conditions: '日柱为丙午',
    content: '丙午日，火炎之极。干支纯阳，坐帝旺之地，个性刚烈火暴。午中己土伤官，才华外露但易与人冲突。需水调候方成贵格。',
    reliability: '中',
  },
];

// ============================================================
// 穷通宝鉴 — 补全更多月份和天干组合
// ============================================================

const QIONGTONG_EXTRA: KnowledgeEntry[] = [
  // 甲木更多月份
  {
    id: 'qt-a2', source: '穷通宝鉴', category: '调候', chapter: '甲木·寅月',
    keywords: ['甲木', '寅月', '丙火', '癸水'], conditions: '甲木生于寅月',
    content: '正月甲木，初春尚有余寒。专用丙火暖局，癸水润木。丙癸两透，富贵双全。',
    reliability: '高',
  },
  {
    id: 'qt-a3', source: '穷通宝鉴', category: '调候', chapter: '甲木·午月',
    keywords: ['甲木', '午月', '癸水', '丁火'], conditions: '甲木生于午月',
    content: '五月甲木，火旺木焚。先用癸水解炎润木，次用庚金劈甲引丁。癸庚两透为上。',
    reliability: '高',
  },
  {
    id: 'qt-a4', source: '穷通宝鉴', category: '调候', chapter: '甲木·子月',
    keywords: ['甲木', '子月', '丁火', '丙火', '庚金'], conditions: '甲木生于子月',
    content: '十一月甲木，木性生寒。丁先庚后，丙火佐之。水多以戊土制之，寒木向阳。',
    reliability: '高',
  },
  // 乙木更多
  {
    id: 'qt-b4', source: '穷通宝鉴', category: '调候', chapter: '乙木·酉月',
    keywords: ['乙木', '酉月', '癸水', '丙火'], conditions: '乙木生于酉月',
    content: '八月乙木，金旺木凋。先用癸水润木，次用丙火暖局制金。癸丙两透，科甲之贵。',
    reliability: '高',
  },
  // 丙火更多
  {
    id: 'qt-c3', source: '穷通宝鉴', category: '调候', chapter: '丙火·寅月',
    keywords: ['丙火', '寅月', '壬水', '庚金'], conditions: '丙火生于寅月',
    content: '正月丙火，木旺火相。专用壬水为用，庚金为佐。壬庚两透，科甲富贵。',
    reliability: '高',
  },
  // 丁火更多
  {
    id: 'qt-d3', source: '穷通宝鉴', category: '调候', chapter: '丁火·午月',
    keywords: ['丁火', '午月', '壬水', '庚金', '癸水'], conditions: '丁火生于午月',
    content: '五月丁火，火炎土燥。专用壬水解炎，庚金发水之源。无水则火炎土焦，贫夭之命。',
    reliability: '高',
  },
  // 戊土更多
  {
    id: 'qt-e3', source: '穷通宝鉴', category: '调候', chapter: '戊土·酉月',
    keywords: ['戊土', '酉月', '丙火', '癸水'], conditions: '戊土生于酉月',
    content: '八月戊土，金泄土气。先用丙火生土，次用癸水润土。丙癸两透，富贵双全。',
    reliability: '高',
  },
  // 己土更多
  {
    id: 'qt-f2', source: '穷通宝鉴', category: '调候', chapter: '己土·午月',
    keywords: ['己土', '午月', '癸水', '丙火'], conditions: '己土生于午月',
    content: '五月己土，火炎土燥。先用癸水解炎润土，次用丙火。癸丙两透，富贵可期。',
    reliability: '高',
  },
  // 庚金更多
  {
    id: 'qt-g3', source: '穷通宝鉴', category: '调候', chapter: '庚金·酉月',
    keywords: ['庚金', '酉月', '丁火', '丙火'], conditions: '庚金生于酉月',
    content: '八月庚金，刚金当令。专用丁火炼金，丙火次之。丁火透干，功名可就。',
    reliability: '高',
  },
  // 辛金更多
  {
    id: 'qt-h2', source: '穷通宝鉴', category: '调候', chapter: '辛金·酉月',
    keywords: ['辛金', '酉月', '壬水', '甲木'], conditions: '辛金生于酉月',
    content: '八月辛金，当令之金。专用壬水淘洗，甲木为佐。壬甲两透，金白水清。',
    reliability: '高',
  },
  // 壬水更多
  {
    id: 'qt-i2', source: '穷通宝鉴', category: '调候', chapter: '壬水·子月',
    keywords: ['壬水', '子月', '戊土', '丙火'], conditions: '壬水生于子月',
    content: '十一月壬水，水旺当令。专用戊土制水，丙火佐之。戊丙两透，贵格。',
    reliability: '高',
  },
  {
    id: 'qt-i3', source: '穷通宝鉴', category: '调候', chapter: '壬水·申月',
    keywords: ['壬水', '申月', '戊土', '丁火'], conditions: '壬水生于申月',
    content: '七月壬水，金生水旺。专用戊土制水，丁火佐之。戊丁两透，功名可取。',
    reliability: '高',
  },
  // 癸水更多
  {
    id: 'qt-j2', source: '穷通宝鉴', category: '调候', chapter: '癸水·午月',
    keywords: ['癸水', '午月', '庚金', '辛金', '壬水'], conditions: '癸水生于午月',
    content: '五月癸水，火旺水弱。专用庚辛生水之源，壬水助水。无金则水源枯竭。',
    reliability: '高',
  },
  {
    id: 'qt-j3', source: '穷通宝鉴', category: '调候', chapter: '癸水·酉月',
    keywords: ['癸水', '酉月', '辛金', '丙火'], conditions: '癸水生于酉月',
    content: '八月癸水，金生水相。专用辛金生水，丙火暖局。辛丙两透，金温水暖。',
    reliability: '高',
  },
];

// ============================================================
// 子平法补充（建禄、阳刃、从格等）
// ============================================================

const ZIPING_EXTRA: KnowledgeEntry[] = [
  {
    id: 'zpe-001', source: '子平真诠', category: '格局', chapter: '论建禄月劫',
    keywords: ['建禄', '月劫', '禄格'],
    conditions: '月支为日主之禄',
    content: '建禄格者，月令为日主临官之地也。禄格不以普通格局论，需看财官配合。禄格喜财官透干，忌比劫夺财。',
    reliability: '高',
  },
  {
    id: 'zpe-002', source: '子平真诠', category: '格局', chapter: '论阳刃',
    keywords: ['阳刃', '羊刃格'],
    conditions: '月支为日主之阳刃',
    content: '阳刃格者，月令为日主帝旺之地也。阳刃驾杀，格成大贵。刃无杀制，则刚暴招灾。阳刃喜官杀制之，忌财星生杀攻身。',
    reliability: '高',
  },
  {
    id: 'zpe-003', source: '渊海子平', category: '格局', chapter: '论从格',
    keywords: ['从格', '从强', '从弱', '从旺'],
    conditions: '全局一边倒无法扶抑',
    content: '日主极弱无根，全局克泄耗，则弃命从之。从财则富，从杀则贵，从儿则秀。从格真假在根气有无：有根不从，无根方从。',
    reliability: '中',
  },
  {
    id: 'zpe-004', source: '渊海子平', category: '格局', chapter: '论化格',
    keywords: ['化格', '化气', '合化'],
    conditions: '日主与月干或时干合化',
    content: '化气格者，日主与他干合化也。甲己合土，乙庚合金，丙辛合水，丁壬合木，戊癸合火。化气须得月令化神支持，方为真化。',
    reliability: '中',
  },
  {
    id: 'zpe-005', source: '子平真诠', category: '格局', chapter: '论杂气',
    keywords: ['杂气', '辰戌丑未', '杂气月'],
    conditions: '月支为辰戌丑未',
    content: '辰戌丑未为杂气月，各藏三物。杂气取格以透干为用：谁透干取谁为格。若都不透，则以本气取格。杂气格需透出方为有力。',
    reliability: '高',
  },
  {
    id: 'zpe-006', source: '子平真诠', category: '用神', chapter: '论用神纯杂',
    keywords: ['用神', '纯杂', '清浊'],
    conditions: '用神纯杂判断',
    content: '用神以纯为贵，以杂为贱。正官格杂七杀，谓之官杀混杂；正印格杂偏印，谓之印枭混杂。格局纯一，则富贵层次高；格局混杂，则人生多波折。',
    reliability: '高',
  },
  {
    id: 'zpe-007', source: '子平真诠', category: '用神', chapter: '论用神有情无情',
    keywords: ['用神', '有情', '无情', '有力', '无力'],
    conditions: '用神力量判断',
    content: '用神有情有力则格局高。用神当令、得地、透干为有力；用神不当令、无根、藏支为无力。用神有力则如虎添翼，无力则如龙困浅滩。',
    reliability: '高',
  },
  {
    id: 'zpe-008', source: '子平真诠', category: '用神', chapter: '论相神',
    keywords: ['相神', '辅佐', '喜神'],
    conditions: '辅佐用神之神',
    content: '相神者，辅佐用神之神也。正官格以印绶为相神（官印相生），财格以食伤为相神（食伤生财）。有相神格高，无相神格低。',
    reliability: '中',
  },
];

/** 全部知识条目 */
export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  ...ZIPING_KNOWLEDGE,
  ...ZIPING_EXTRA,
  ...DITIAN_KNOWLEDGE,
  ...QIONGTONG_KNOWLEDGE,
  ...QIONGTONG_FULL,
  ...QIONGTONG_EXTRA,
  ...WUXING_KNOWLEDGE,
  ...SHISHEN_KNOWLEDGE,
  ...XINGCHONG_KNOWLEDGE,
  ...DAYUN_KNOWLEDGE,
  ...SANMING_KNOWLEDGE,
  ...SHENSHA_KNOWLEDGE,
  ...RIZHU_KNOWLEDGE,
];

/** 按类别索引 */
export function getKnowledgeByCategory(category: KnowledgeEntry['category']): KnowledgeEntry[] {
  return KNOWLEDGE_BASE.filter(k => k.category === category);
}

/** 按关键词搜索 */
export function searchKnowledge(keywords: string[]): KnowledgeEntry[] {
  const lower = keywords.map(k => k.toLowerCase());
  return KNOWLEDGE_BASE.filter(k =>
    k.keywords.some(kw => lower.some(l => kw.toLowerCase().includes(l) || l.includes(kw.toLowerCase())))
  );
}

/** 按条件匹配（基于干支组合） */
export function matchKnowledge(conditions: string[]): KnowledgeEntry[] {
  return KNOWLEDGE_BASE.filter(k =>
    conditions.some(c => k.conditions.includes(c))
  );
}
