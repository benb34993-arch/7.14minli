/**
 * 算法层 — 封装 bazi-ziwei-skill 计算器
 * 
 * 职责：
 * 1. 调用 lunar-typescript 算法库精准排盘
 * 2. 输出标准化的 BaziChart 结构
 * 3. 绝不自行计算（硬约束）
 */

import { Lunar, Solar } from 'lunar-typescript';
import type {
  BaziChart, BirthInfo, Pillar, PillarKey,
  TianGan, DiZhi, ShiShen, ZhangSheng, NaYin,
  CangGan, DaYun, LiuNian,
  GeJu, WangShuai, TiaoHou, WuXingPhase, WuXingCount,
  GanRelation, ZhiRelation, PillarJudgment,
  Gender, Confidence
} from '../types/index.js';

// ============================================================
// 常量表
// ============================================================

const TIAN_GAN: TianGan[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DI_ZHI: DiZhi[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/** 天干五合 */
const GAN_HE: Record<string, TianGan> = {
  '甲': '己', '己': '甲',
  '乙': '庚', '庚': '乙',
  '丙': '辛', '辛': '丙',
  '丁': '壬', '壬': '丁',
  '戊': '癸', '癸': '戊',
};

/** 地支六合 */
const ZHI_HE: Record<string, DiZhi> = {
  '子': '丑', '丑': '子',
  '寅': '亥', '亥': '寅',
  '卯': '戌', '戌': '卯',
  '辰': '酉', '酉': '辰',
  '巳': '申', '申': '巳',
  '午': '未', '未': '午',
};

/** 地支六冲 */
const ZHI_CHONG: Record<string, DiZhi> = {
  '子': '午', '午': '子',
  '丑': '未', '未': '丑',
  '寅': '申', '申': '寅',
  '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰',
  '巳': '亥', '亥': '巳',
};

/** 地支六害 */
const ZHI_HAI: Record<string, DiZhi> = {
  '子': '未', '未': '子',
  '丑': '午', '午': '丑',
  '寅': '巳', '巳': '寅',
  '卯': '辰', '辰': '卯',
  '申': '亥', '亥': '申',
  '酉': '戌', '戌': '酉',
};

/** 纳音表 */
const NA_YIN: Record<string, NaYin> = {
  '甲子': '海中金', '乙丑': '海中金',
  '丙寅': '炉中火', '丁卯': '炉中火',
  '戊辰': '大林木', '己巳': '大林木',
  '庚午': '路旁土', '辛未': '路旁土',
  '壬申': '剑锋金', '癸酉': '剑锋金',
  '甲戌': '山头火', '乙亥': '山头火',
  '丙子': '涧下水', '丁丑': '涧下水',
  '戊寅': '城头土', '己卯': '城头土',
  '庚辰': '白蜡金', '辛巳': '白蜡金',
  '壬午': '杨柳木', '癸未': '杨柳木',
  '甲申': '泉中水', '乙酉': '泉中水',
  '丙戌': '屋上土', '丁亥': '屋上土',
  '戊子': '霹雳火', '己丑': '霹雳火',
  '庚寅': '松柏木', '辛卯': '松柏木',
  '壬辰': '长流水', '癸巳': '长流水',
  '甲午': '沙中金', '乙未': '沙中金',
  '丙申': '山下火', '丁酉': '山下火',
  '戊戌': '平地木', '己亥': '平地木',
  '庚子': '壁上土', '辛丑': '壁上土',
  '壬寅': '金箔金', '癸卯': '金箔金',
  '甲辰': '覆灯火', '乙巳': '覆灯火',
  '丙午': '天河水', '丁未': '天河水',
  '戊申': '大驿土', '己酉': '大驿土',
  '庚戌': '钗钏金', '辛亥': '钗钏金',
  '壬子': '桑柘木', '癸丑': '桑柘木',
  '甲寅': '大溪水', '乙卯': '大溪水',
  '丙辰': '沙中土', '丁巳': '沙中土',
  '戊午': '天上火', '己未': '天上火',
  '庚申': '石榴木', '辛酉': '石榴木',
  '壬戌': '大海水', '癸亥': '大海水',
};

/** 十神计算（日主 vs 天干） — 基于五行生克+阴阳 */
function computeShiShen(dayMaster: TianGan, target: TianGan): ShiShen {
  const ganIdx = TIAN_GAN.indexOf(dayMaster);
  const targetIdx = TIAN_GAN.indexOf(target);
  
  // 五行分组: 0=木(甲乙), 1=火(丙丁), 2=土(戊己), 3=金(庚辛), 4=水(壬癸)
  const ganElem = Math.floor(ganIdx / 2);
  const targetElem = Math.floor(targetIdx / 2);
  
  // 五行距离: 0=同五行, 1=我生, 2=我克, 3=克我, 4=生我
  const elemDist = (targetElem - ganElem + 5) % 5;
  
  const sameYinYang = (ganIdx % 2) === (targetIdx % 2);
  
  // 同五行 → 比劫
  if (elemDist === 0) return sameYinYang ? '比肩' : '劫财';
  // 我生 → 食伤
  if (elemDist === 1) return sameYinYang ? '食神' : '伤官';
  // 我克 → 财
  if (elemDist === 2) return sameYinYang ? '偏财' : '正财';
  // 克我 → 官杀
  if (elemDist === 3) return sameYinYang ? '七杀' : '正官';
  // 生我 → 印
  return sameYinYang ? '偏印' : '正印';
}

// ============================================================
// 真太阳时计算
// ============================================================

/** 
 * 均时差 (Equation of Time) — 精确到分钟
 * 公式: B = (dayOfYear - 81) * 2π / 365
 *       EoT = 9.87*sin(2B) - 7.53*cos(B) - 1.5*sin(B)
 * 返回: 修正分钟数（正=钟表比日晷快）
 */
function equationOfTime(year: number, month: number, day: number): number {
  // 计算一年中的第几天
  const daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  if (isLeap) daysInMonth[2] = 29;
  
  let dayOfYear = day;
  for (let m = 1; m < month; m++) dayOfYear += daysInMonth[m]!;
  
  const B = (dayOfYear - 81) * 2 * Math.PI / 365;
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

/**
 * 计算真太阳时
 * @param clockHour 钟表小时 (0-23)
 * @param clockMinute 钟表分钟
 * @param longitude 东经度数（中国标准120°E）
 * @param year, month, day 用于计算均时差
 * @returns [correctedHour, correctedMinute]
 */
function computeTrueSolarTime(
  clockHour: number, clockMinute: number,
  longitude: number,
  year: number, month: number, day: number
): [number, number] {
  // 1. 经度修正: 每度偏差4分钟，东经>120则真太阳时更快
  const lonCorrection = (longitude - 120) * 4;
  
  // 2. 均时差
  const eot = equationOfTime(year, month, day);
  
  // 3. 总修正（分钟）
  const totalCorrection = lonCorrection + eot;
  
  // 4. 应用修正
  let totalMinutes = clockHour * 60 + clockMinute + totalCorrection;
  
  // 5. 处理跨日
  if (totalMinutes < 0) totalMinutes += 24 * 60;
  if (totalMinutes >= 24 * 60) totalMinutes -= 24 * 60;
  
  const correctedHour = Math.floor(totalMinutes / 60);
  const correctedMinute = Math.round(totalMinutes % 60);
  
  return [correctedHour, correctedMinute >= 60 ? 0 : correctedMinute];
}

// ============================================================
// 排盘 — 使用 lunar-typescript 算法库
// ============================================================

function computeChartRaw(birthInfo: BirthInfo): {
  siZhu: { ganZhi: { gan: string; zhi: string }[] };
  dayMaster: string;
  daYunStart: number;
  daYunRaw: Array<{ ganZhi: { gan: string; zhi: string }; startAge: number; startYear: number; endYear: number; liuNian: Array<{ year: number; age: number; ganZhi: { gan: string; zhi: string } }> }>;
} {
  // === 真太阳时校正 ===
  let useHour = birthInfo.hour;
  let useMinute = birthInfo.minute;
  const trueSolarApplied = birthInfo.useTrueSolarTime && birthInfo.longitude !== undefined;
  
  if (trueSolarApplied) {
    const [tsHour, tsMin] = computeTrueSolarTime(
      birthInfo.hour, birthInfo.minute,
      birthInfo.longitude!,
      birthInfo.year, birthInfo.month, birthInfo.day
    );
    useHour = tsHour;
    useMinute = tsMin;
  }
  
  const solar = Solar.fromYmdHms(birthInfo.year, birthInfo.month, birthInfo.day, useHour, useMinute, 0);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  
  // 四柱
  const yearGanZhi = { gan: eightChar.getYearGan().toString(), zhi: eightChar.getYearZhi().toString() };
  const monthGanZhi = { gan: eightChar.getMonthGan().toString(), zhi: eightChar.getMonthZhi().toString() };
  const dayGanZhi = { gan: eightChar.getDayGan().toString(), zhi: eightChar.getDayZhi().toString() };
  const hourGanZhi = { gan: eightChar.getTimeGan().toString(), zhi: eightChar.getTimeZhi().toString() };
  
  // 日主
  const dayMaster = eightChar.getDayGan().toString();
  
  // 大运 — lunar-typescript 的 getStartYear() 返回起运岁数
  const yun = eightChar.getYun(birthInfo.gender === 'male' ? 1 : 0);
  const daYunStart = yun.getStartYear();
  
  const daYunArr = yun.getDaYun();
  const daYunRaw = daYunArr.map((dy, idx) => {
    const startAge = daYunStart + idx * 10;
    const startYearVal = birthInfo.year + startAge;
    const endYear = startYearVal + 9;
    
    const liuNian: Array<{ year: number; age: number; ganZhi: { gan: string; zhi: string } }> = [];
    for (let j = 0; j < 10; j++) {
      const ln = dy.getLiuNian()[j];
      if (ln) {
        liuNian.push({
          year: startYearVal + j,
          age: startAge + j,
          ganZhi: { gan: ln.getGanZhi().substring(0, 1), zhi: ln.getGanZhi().substring(1, 2) }
        });
      }
    }
    
    return {
      ganZhi: { gan: (dy.getGanZhi().substring(0, 1) || '?') as TianGan, zhi: (dy.getGanZhi().substring(1, 2) || '?') as DiZhi },
      startAge, startYear: startYearVal, endYear, liuNian
    };
  });
  // 过滤掉空干支的大运，并重新计算正确的 startAge
  const filtered = daYunRaw
    .filter(dy => dy.ganZhi.gan !== '?' && dy.ganZhi.zhi !== '?')
    .map((dy, realIdx) => ({
      ...dy,
      startAge: daYunStart + realIdx * 10,
      startYear: birthInfo.year + daYunStart + realIdx * 10,
      endYear: birthInfo.year + daYunStart + realIdx * 10 + 9,
    }));
  
  return {
    siZhu: { ganZhi: [yearGanZhi, monthGanZhi, dayGanZhi, hourGanZhi] },
    dayMaster,
    daYunStart,
    daYunRaw: filtered,
  };
}

// ============================================================
// 藏干表
// ============================================================

const CANG_GAN_MAP: Record<DiZhi, TianGan[]> = {
  '子': ['癸'],
  '丑': ['己', '癸', '辛'],
  '寅': ['甲', '丙', '戊'],
  '卯': ['乙'],
  '辰': ['戊', '乙', '癸'],
  '巳': ['丙', '庚', '戊'],
  '午': ['丁', '己'],
  '未': ['己', '丁', '乙'],
  '申': ['庚', '壬', '戊'],
  '酉': ['辛'],
  '戌': ['戊', '辛', '丁'],
  '亥': ['壬', '甲'],
};

// ============================================================
// 长生十二宫映射
// ============================================================

const ZHANG_SHENG_MAP: Record<TianGan, DiZhi[]> = {
  '甲': ['亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌'],
  '乙': ['午', '巳', '辰', '卯', '寅', '丑', '子', '亥', '戌', '酉', '申', '未'],
  '丙': ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
  '丁': ['酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑', '子', '亥', '戌'],
  '戊': ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
  '己': ['酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑', '子', '亥', '戌'],
  '庚': ['巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰'],
  '辛': ['子', '亥', '戌', '酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑'],
  '壬': ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  '癸': ['卯', '寅', '丑', '子', '亥', '戌', '酉', '申', '未', '午', '巳', '辰'],
};

const ZHANG_SHENG_NAMES: ZhangSheng[] = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];

// ============================================================
// 五行旺相（按季节）
// ============================================================

function getWuXingPhase(monthZhi: DiZhi): WuXingPhase {
  const season = DI_ZHI.indexOf(monthZhi);
  // 寅卯辰=春(木旺) 巳午未=夏(火旺) 申酉戌=秋(金旺) 亥子丑=冬(水旺)
  if (season >= 2 && season <= 4) return { mu: '旺', huo: '相', tu: '死', jin: '囚', shui: '休' };   // 春
  if (season >= 5 && season <= 7) return { mu: '休', huo: '旺', tu: '相', jin: '死', shui: '囚' };   // 夏
  if (season >= 8 && season <= 10) return { mu: '死', huo: '囚', tu: '休', jin: '旺', shui: '相' };  // 秋
  return { mu: '相', huo: '死', tu: '囚', jin: '休', shui: '旺' };                                     // 冬
}

// ============================================================
// 主入口：完整排盘
// ============================================================

export function computeBaziChart(birthInfo: BirthInfo): BaziChart {
  const raw = computeChartRaw(birthInfo);
  const dayMaster = raw.dayMaster as TianGan;
  
  // 组装四柱
  const pillarKeys: PillarKey[] = ['year', 'month', 'day', 'hour'];
  const siZhu = {} as Record<PillarKey, Pillar>;
  
  raw.siZhu.ganZhi.forEach((gz, idx) => {
    const key = pillarKeys[idx]!;
    const gan = gz.gan as TianGan;
    const zhi = gz.zhi as DiZhi;
    
    // 藏干
    const cangGanList = CANG_GAN_MAP[zhi] || [];
    const cangGan: CangGan[] = cangGanList.map(cg => ({
      gan: cg,
      shiShen: computeShiShen(dayMaster, cg),
    }));
    
    // 星运
    const zhangShengIdx = ZHANG_SHENG_MAP[dayMaster]?.indexOf(zhi) ?? -1;
    const zhangSheng: ZhangSheng = zhangShengIdx >= 0 ? ZHANG_SHENG_NAMES[zhangShengIdx]! : '胎';
    
    // 自坐
    const selfIdx = ZHANG_SHENG_MAP[gan]?.indexOf(zhi) ?? -1;
    const ziZuo: ZhangSheng = selfIdx >= 0 ? ZHANG_SHENG_NAMES[selfIdx]! : '胎';
    
    // 纳音
    const naYin: NaYin = NA_YIN[`${gan}${zhi}`] || '未知';
    
    siZhu[key] = {
      ganZhi: { gan, zhi },
      shiShen: computeShiShen(dayMaster, gan),
      cangGan,
      zhangSheng,
      ziZuo,
      naYin,
    };
  });
  
  // 大运 — 地支十神用地支本气藏干计算
  const daYun: DaYun[] = raw.daYunRaw.map(dy => {
    const zhiMainQi = CANG_GAN_MAP[dy.ganZhi.zhi as DiZhi]?.[0] as TianGan | undefined;
    return {
      ganZhi: { gan: dy.ganZhi.gan as TianGan, zhi: dy.ganZhi.zhi as DiZhi },
      ganShiShen: computeShiShen(dayMaster, dy.ganZhi.gan as TianGan),
      zhiShiShen: zhiMainQi ? computeShiShen(dayMaster, zhiMainQi) : '比肩',
      startAge: dy.startAge,
      startYear: dy.startYear,
      endYear: dy.endYear,
      liuNian: dy.liuNian.map(ln => ({
        year: ln.year,
        age: ln.age,
        ganZhi: { gan: ln.ganZhi.gan as TianGan, zhi: ln.ganZhi.zhi as DiZhi },
      })),
    };
  });
  
  // === 格局判定 ===
  const monthZhi = siZhu.month.ganZhi.zhi;
  const monthCangGan = CANG_GAN_MAP[monthZhi] || [];
  const mainQi = monthCangGan[0]; // 本气
  
  let geJu: GeJu;
  if (mainQi) {
    const mainShiShen = computeShiShen(dayMaster, mainQi);
    geJu = {
      name: `${mainShiShen}格`,
      confidence: monthCangGan.length === 1 ? '高' : '中',
      basis: `月支${monthZhi}本气${mainQi}(${mainShiShen})${monthCangGan.length === 1 ? '—纯气月支直接立格' : `，另有余气${monthCangGan.slice(1).join('')}`}`,
    };
  } else {
    geJu = { name: '未知', confidence: '低', basis: '无法确定月支本气' };
  }
  
  // === 旺衰 ===
  const monthZhiIdx = DI_ZHI.indexOf(monthZhi);
  const seasonIdx = Math.floor((monthZhiIdx + 2) % 12 / 3); // 0=春 1=夏 2=秋 3=冬
  const muSeason = [0]; // 木旺于春
  const deLing = muSeason.includes(seasonIdx) ? 4 : (seasonIdx === 3 ? -4 : 0);
  
  // 长生点位
  const riZhi = siZhu.day.ganZhi.zhi;
  const changShengZhi = ZHANG_SHENG_MAP[dayMaster]?.[0]; // 长生之地
  const changSheng = riZhi === changShengZhi ? 3 : -3;
  
  // 得地（地支中同类）
  let deDi = 0;
  for (const key of pillarKeys) {
    const zhi = siZhu[key].ganZhi.zhi;
    const cg = CANG_GAN_MAP[zhi] || [];
    for (const g of cg) {
      if (g === dayMaster || g === TIAN_GAN[(TIAN_GAN.indexOf(dayMaster) + 5) % 10]) deDi += 1;
    }
  }
  
  // 得势（天干同类）
  let deShi = 0;
  for (const key of pillarKeys) {
    if (key === 'day') continue;
    const gan = siZhu[key].ganZhi.gan;
    if (gan === dayMaster || gan === TIAN_GAN[(TIAN_GAN.indexOf(dayMaster) + 5) % 10]) deShi += 2;
  }
  
  const score = deLing + changSheng + deDi + deShi;
  let level: WangShuai['level'];
  if (score <= -8) level = '极弱';
  else if (score < -2) level = '偏弱';
  else if (score <= 2) level = '中和';
  else if (score <= 8) level = '偏旺';
  else level = '极旺';
  
  const wangShuaiConfidence: Confidence = (score > 3 || score < -3) ? '高' : '低';
  
  const wangShuai: WangShuai = {
    level,
    score,
    confidence: wangShuaiConfidence,
    dimensions: { deLing, changSheng, deDi, deShi },
  };
  
  // === 调候（穷通宝鉴 — 十天干×十二月调候用神） ===
  const tiaoHouMap: Record<string, Record<string, { yong: TianGan[]; exp: string }>> = {
    '甲': {
      '寅': { yong: ['丙','癸'], exp: '正月甲木，初春尚有余寒。专用丙火暖局，癸水润木。' },
      '卯': { yong: ['庚','丙','丁','戊','己'], exp: '二月甲木，阳刃驾杀。专用庚金制刃，丙丁火调候。' },
      '辰': { yong: ['庚','丁','壬'], exp: '三月甲木，木气将衰。先用庚金，次用壬水。' },
      '巳': { yong: ['癸','丁','庚'], exp: '四月甲木，火旺木焚。专用癸水解炎润木。' },
      '午': { yong: ['癸','丁','庚'], exp: '五月甲木，火旺木焚。先用癸水解炎，庚金劈甲引丁。' },
      '未': { yong: ['癸','庚','丁'], exp: '六月甲木，火炎土燥。专用癸水解炎润木。' },
      '申': { yong: ['庚','丁','壬'], exp: '七月甲木，金旺乘权。先用庚金，丁火制金。' },
      '酉': { yong: ['庚','丙','丁'], exp: '八月甲木，金旺木死。先用庚金劈甲引丁，丙丁火调候。' },
      '戌': { yong: ['庚','甲','壬'], exp: '九月甲木，木气凋零。专用庚金，甲木助身。' },
      '亥': { yong: ['庚','丁','丙','戊'], exp: '十月甲木，水旺木浮。专用庚金劈甲，丁火暖局。' },
      '子': { yong: ['丁','庚','丙'], exp: '十一月甲木，木性生寒。丁先庚后，丙火佐之。' },
      '丑': { yong: ['丁','丙','庚'], exp: '十二月甲木，寒气最重。专用丙丁火解冻暖局。' },
    },
    '乙': {
      '寅': { yong: ['丙','癸'], exp: '正月乙木，犹有余寒。专用丙火暖局，癸水润木。' },
      '卯': { yong: ['丙','癸'], exp: '二月乙木，阳气渐生。丙癸并用。' },
      '辰': { yong: ['癸','丙','戊'], exp: '三月乙木，木气渐衰。先用癸水，丙火佐之。' },
      '巳': { yong: ['癸'], exp: '四月乙木，火旺木枯。专用癸水解炎。' },
      '午': { yong: ['癸','丙'], exp: '五月乙木，火炎土燥。专用癸水润泽。' },
      '未': { yong: ['癸','丙'], exp: '六月乙木，火炎土燥。癸丙并用。' },
      '申': { yong: ['丙','癸','己'], exp: '七月乙木，庚金乘令。先用丙火制金，次用癸水润木。' },
      '酉': { yong: ['癸','丙','丁'], exp: '八月乙木，金旺木凋。先用癸水润木，丙火暖局。' },
      '戌': { yong: ['癸','辛'], exp: '九月乙木，木气凋残。专用癸水润木。' },
      '亥': { yong: ['丙','戊'], exp: '十月乙木，水旺木浮。专用丙火暖局，戊土制水。' },
      '子': { yong: ['丙'], exp: '十一月乙木，水冷木寒。专用丙火暖局。' },
      '丑': { yong: ['丙'], exp: '十二月乙木，寒气未除。专用丙火解冻。' },
    },
    '丙': {
      '寅': { yong: ['壬','庚'], exp: '正月丙火，木旺火相。专用壬水为用，庚金为佐。' },
      '卯': { yong: ['壬','己'], exp: '二月丙火，阳气上升。壬己并用。' },
      '辰': { yong: ['壬','甲'], exp: '三月丙火，土重火晦。专用壬水，甲木疏土。' },
      '巳': { yong: ['壬','庚','癸'], exp: '四月丙火，建禄之地。专用壬水解炎。' },
      '午': { yong: ['壬','庚'], exp: '五月丙火，炎威莫当。专用壬水解炎，庚金发源。' },
      '未': { yong: ['壬','庚'], exp: '六月丙火，火炎土燥。壬庚并用。' },
      '申': { yong: ['壬','戊'], exp: '七月丙火，金旺火衰。专用壬水，戊土制水护火。' },
      '酉': { yong: ['壬','癸'], exp: '八月丙火，金旺火囚。专用壬癸水解金护火。' },
      '戌': { yong: ['甲','壬'], exp: '九月丙火，土重火晦。专用甲木疏土，壬水为辅。' },
      '亥': { yong: ['甲','戊','庚','壬'], exp: '十月丙火，水旺火衰。专用甲木生火，戊土制水。' },
      '子': { yong: ['壬','戊','己'], exp: '十一月丙火，水旺火衰。专用壬水，戊土制水护火。' },
      '丑': { yong: ['壬','甲'], exp: '十二月丙火，寒气最重。专用壬甲调候。' },
    },
    '丁': {
      '寅': { yong: ['甲','庚'], exp: '正月丁火，余寒未尽。专用甲木生火，庚金劈甲。' },
      '卯': { yong: ['庚','甲'], exp: '二月丁火，阳气上升。庚甲并用。' },
      '辰': { yong: ['甲','庚'], exp: '三月丁火，土重火晦。专用甲庚。' },
      '巳': { yong: ['甲','庚'], exp: '四月丁火，建禄。甲庚并用。' },
      '午': { yong: ['壬','庚','癸'], exp: '五月丁火，火炎土燥。专用壬水解炎，庚金发源。' },
      '未': { yong: ['甲','壬','庚'], exp: '六月丁火，火炎土燥。甲木生火，壬水解炎。' },
      '申': { yong: ['甲','庚','丙','戊'], exp: '七月丁火，金旺火衰。专用甲木生火，庚金劈甲。' },
      '酉': { yong: ['甲','庚','丙','戊'], exp: '八月丁火，金旺火衰。甲庚丙戊并用。' },
      '戌': { yong: ['甲','庚','戊'], exp: '九月丁火，土重火晦。甲庚戊并用。' },
      '亥': { yong: ['甲','庚'], exp: '十月丁火，水旺火衰。甲庚并用。' },
      '子': { yong: ['甲','庚'], exp: '十一月丁火，火值衰微。专用甲木生火，庚金劈甲引丁。' },
      '丑': { yong: ['甲','庚'], exp: '十二月丁火，寒气最重。甲庚并用暖局。' },
    },
    '戊': {
      '寅': { yong: ['丙','甲','癸'], exp: '正月戊土，寒气未除。专用丙火暖土，甲木疏土。' },
      '卯': { yong: ['丙','甲','癸'], exp: '二月戊土，阳气上升。丙甲癸并用。' },
      '辰': { yong: ['甲','癸','丙'], exp: '三月戊土，土旺。甲木疏土，癸水润土。' },
      '巳': { yong: ['甲','丙','癸'], exp: '四月戊土，建禄。甲丙癸调候。' },
      '午': { yong: ['壬','甲','丙'], exp: '五月戊土，火炎土燥。先用壬水解炎，甲木疏土。' },
      '未': { yong: ['癸','丙','甲'], exp: '六月戊土，火炎土燥。癸丙甲并用。' },
      '申': { yong: ['丙','癸','甲'], exp: '七月戊土，金泄土气。丙火生土，癸甲调候。' },
      '酉': { yong: ['丙','癸'], exp: '八月戊土，金泄土气。丙癸两透，富贵双全。' },
      '戌': { yong: ['甲','丙','癸'], exp: '九月戊土，土旺。甲丙癸调候。' },
      '亥': { yong: ['甲','丙'], exp: '十月戊土，水旺土寒。甲丙并用。' },
      '子': { yong: ['丙','甲'], exp: '十一月戊土，水冷土寒。丙甲暖局疏土。' },
      '丑': { yong: ['丙','甲'], exp: '十二月戊土，寒气最重。丙甲并用。' },
    },
    '己': {
      '寅': { yong: ['丙','庚','甲'], exp: '正月己土，寒气未除。丙火暖土，庚甲调候。' },
      '卯': { yong: ['甲','癸','丙'], exp: '二月己土，阳气上升。甲癸丙调候。' },
      '巳': { yong: ['癸','丙'], exp: '四月己土，建禄。癸水润土，丙火暖局。' },
      '午': { yong: ['癸','丙'], exp: '五月己土，火炎土燥。先用癸水解炎润土。' },
      '申': { yong: ['丙','癸'], exp: '七月己土，金泄土气。丙癸并用。' },
      '酉': { yong: ['丙','癸'], exp: '八月己土，丙癸调候。' },
      '亥': { yong: ['丙','甲'], exp: '十月己土，水旺土寒。丙甲暖局。' },
      '子': { yong: ['丙','甲'], exp: '十一月己土，水冷土寒。丙甲暖局疏土。' },
      '丑': { yong: ['丙','甲'], exp: '十二月己土，丙甲并用。' },
    },
    '庚': {
      '寅': { yong: ['丙','甲'], exp: '正月庚金，初春尚有余寒。专用丙火暖金，甲木为辅。' },
      '卯': { yong: ['丁','甲','庚','丙'], exp: '二月庚金，阳气上升。丁甲调候。' },
      '辰': { yong: ['甲','丁','壬','癸'], exp: '三月庚金，土重金埋。甲木疏土，丁火炼金。' },
      '巳': { yong: ['壬','戊','丙','丁'], exp: '四月庚金，火旺金熔。专用壬水解炎护金。' },
      '午': { yong: ['壬','癸'], exp: '五月庚金，火旺金熔。壬癸解炎护金。' },
      '未': { yong: ['丁','甲'], exp: '六月庚金，土重金埋。丁火炼金，甲木疏土。' },
      '申': { yong: ['丁','甲'], exp: '七月庚金，建禄。丁火炼金，甲木为辅。' },
      '酉': { yong: ['丁','丙'], exp: '八月庚金，刚金当令。专用丁火炼金，丙火次之。' },
      '戌': { yong: ['甲','壬'], exp: '九月庚金，土重金埋。甲木疏土，壬水为辅。' },
      '亥': { yong: ['丁','丙'], exp: '十月庚金，水冷金寒。丁丙火暖局炼金。' },
      '子': { yong: ['丁','甲','丙'], exp: '十一月庚金，水冷金寒。丁丙暖局，甲木为辅。' },
      '丑': { yong: ['丙','丁','甲'], exp: '十二月庚金，寒气最重。丙丁火暖局炼金。' },
    },
    '辛': {
      '寅': { yong: ['己','壬','庚'], exp: '正月辛金，余寒未尽。己土生金，壬水淘洗。' },
      '卯': { yong: ['壬','甲'], exp: '二月辛金，阳气上升。壬水淘洗，甲木为辅。' },
      '巳': { yong: ['壬','甲','癸'], exp: '四月辛金，火旺金熔。壬水解炎，甲木为辅。' },
      '午': { yong: ['壬','己','癸'], exp: '五月辛金，壬己调候。' },
      '申': { yong: ['壬','甲','戊'], exp: '七月辛金，建禄。壬甲戊调候。' },
      '酉': { yong: ['壬'], exp: '八月辛金，当令之金。专用壬水淘洗。' },
      '亥': { yong: ['壬','丙'], exp: '十月辛金，水冷金寒。壬丙并用。' },
      '子': { yong: ['丙'], exp: '十一月辛金，水冷金寒。专用丙火暖局。' },
      '丑': { yong: ['丙','壬','戊','己'], exp: '十二月辛金，丙火暖局，壬水淘洗。' },
    },
    '壬': {
      '寅': { yong: ['庚','丙','戊'], exp: '正月壬水，初春尚有余寒。庚金发源，丙火暖局。' },
      '卯': { yong: ['戊','辛','庚'], exp: '二月壬水，戊辛调候。' },
      '巳': { yong: ['壬','辛','庚','癸'], exp: '四月壬水，火旺水弱。庚辛生水之源。' },
      '午': { yong: ['癸','庚','辛'], exp: '五月壬水，火旺水涸。专用癸水助水，庚辛生源。' },
      '申': { yong: ['戊','丁'], exp: '七月壬水，金生水旺。专用戊土制水，丁火佐之。' },
      '酉': { yong: ['甲','庚'], exp: '八月壬水，甲庚调候。' },
      '亥': { yong: ['戊','丙','庚'], exp: '十月壬水，建禄。戊丙庚调候。' },
      '子': { yong: ['戊','丙'], exp: '十一月壬水，水旺当令。专用戊土制水，丙火佐之。' },
      '丑': { yong: ['丙','丁','甲'], exp: '十二月壬水，丙丁甲调候。' },
    },
    '癸': {
      '寅': { yong: ['辛','丙'], exp: '正月癸水，初春尚有余寒。辛金生水，丙火暖局。' },
      '卯': { yong: ['庚','辛'], exp: '二月癸水，庚辛调候。' },
      '巳': { yong: ['辛'], exp: '四月癸水，火旺水弱。专用辛金生水之源。' },
      '午': { yong: ['庚','辛','壬','癸'], exp: '五月癸水，火旺水弱。庚辛生源，壬癸助水。' },
      '申': { yong: ['丁'], exp: '七月癸水，金生水相。丁火暖局。' },
      '酉': { yong: ['辛','丙'], exp: '八月癸水，金生水相。辛金生水，丙火暖局。' },
      '亥': { yong: ['庚','辛','戊','丁'], exp: '十月癸水，建禄。庚辛生源，戊丁暖局。' },
      '子': { yong: ['丙','辛'], exp: '十一月癸水，水旺当令。丙火解冻，辛金生水。' },
      '丑': { yong: ['丙','丁'], exp: '十二月癸水，丙丁暖局。' },
    },
  };
  
  const monthZhiName = siZhu.month.ganZhi.zhi;
  const dmTiao = tiaoHouMap[dayMaster]?.[monthZhiName] || tiaoHouMap[dayMaster]?.['酉'] || { yong: ['庚','丙','丁'] as TianGan[], exp: '默认调候' };
  const tiaoHou: TiaoHou = {
    yongShen: dmTiao.yong,
    explanation: `${dayMaster}生于${monthZhiName}月。${dmTiao.exp}`,
  };
  
  // === 五行旺相 ===
  const wuXingPhase = getWuXingPhase(monthZhi);
  
  // === 五行统计 ===
  const count: WuXingCount = { mu: 0, huo: 0, tu: 0, jin: 0, shui: 0 };
  const countCG: WuXingCount = { mu: 0, huo: 0, tu: 0, jin: 0, shui: 0 };
  
  const wuXingMap: Record<string, keyof WuXingCount> = {
    '甲': 'mu', '乙': 'mu', '丙': 'huo', '丁': 'huo', '戊': 'tu',
    '己': 'tu', '庚': 'jin', '辛': 'jin', '壬': 'shui', '癸': 'shui',
  };
  
  for (const key of pillarKeys) {
    const p = siZhu[key];
    const g = p.ganZhi.gan;
    count[wuXingMap[g]!]++;
    countCG[wuXingMap[g]!]++;
    for (const cg of p.cangGan) {
      countCG[wuXingMap[cg.gan]!] += 0.3;
    }
  }
  
  // === 天干关系 ===
  const ganRelations: GanRelation[] = [];
  for (let i = 0; i < pillarKeys.length; i++) {
    for (let j = i + 1; j < pillarKeys.length; j++) {
      const g1 = siZhu[pillarKeys[i]!].ganZhi.gan;
      const g2 = siZhu[pillarKeys[j]!].ganZhi.gan;
      
      // 相克
      const g1Idx = TIAN_GAN.indexOf(g1);
      const g2Idx = TIAN_GAN.indexOf(g2);
      const diff = Math.abs(g1Idx - g2Idx);
      if (diff % 2 === 0 && (diff === 4 || diff === 6)) {
        ganRelations.push({
          type: '相克',
          ganPair: [g1, g2],
          pillars: [pillarKeys[i]!, pillarKeys[j]!],
        });
      }
    }
  }
  
  // === 地支关系 ===
  const zhiRelations: ZhiRelation[] = [];
  for (let i = 0; i < pillarKeys.length; i++) {
    for (let j = i + 1; j < pillarKeys.length; j++) {
      const z1 = siZhu[pillarKeys[i]!].ganZhi.zhi;
      const z2 = siZhu[pillarKeys[j]!].ganZhi.zhi;
      
      // 六合
      if (ZHI_HE[z1] === z2) {
        zhiRelations.push({ type: '六合', zhiPair: [z1, z2], pillars: [pillarKeys[i]!, pillarKeys[j]!] });
      }
      // 六冲
      if (ZHI_CHONG[z1] === z2) {
        zhiRelations.push({ type: '六冲', zhiPair: [z1, z2], pillars: [pillarKeys[i]!, pillarKeys[j]!] });
      }
      // 六害
      if (ZHI_HAI[z1] === z2) {
        zhiRelations.push({ type: '六害', zhiPair: [z1, z2], pillars: [pillarKeys[i]!, pillarKeys[j]!] });
      }
    }
  }
  
  // === 整柱判定 ===
  const pillarJudgments: Record<PillarKey, PillarJudgment> = {} as Record<PillarKey, PillarJudgment>;
  for (const key of pillarKeys) {
    const p = siZhu[key];
    const ganIdx = TIAN_GAN.indexOf(p.ganZhi.gan);
    const zhiIdx = DI_ZHI.indexOf(p.ganZhi.zhi);
    
    if (ganIdx % 2 === zhiIdx % 2) {
      // 同阴阳
      const wuXingG = wuXingMap[p.ganZhi.gan]!;
      const wuXingMapZhi: Record<string, keyof WuXingCount> = {
        '寅': 'mu', '卯': 'mu', '巳': 'huo', '午': 'huo',
        '辰': 'tu', '戌': 'tu', '丑': 'tu', '未': 'tu',
        '申': 'jin', '酉': 'jin', '亥': 'shui', '子': 'shui',
      };
      const wuXingZ = wuXingMapZhi[p.ganZhi.zhi]!;
      
      const sheng: Record<string, string> = { 'mu': 'huo', 'huo': 'tu', 'tu': 'jin', 'jin': 'shui', 'shui': 'mu' };
      const ke: Record<string, string> = { 'mu': 'tu', 'tu': 'shui', 'shui': 'huo', 'huo': 'jin', 'jin': 'mu' };
      
      if (wuXingG === wuXingZ) {
        pillarJudgments[key] = '天地同气';
      } else if (sheng[wuXingG] === wuXingZ) {
        pillarJudgments[key] = '天生地';
      } else if (sheng[wuXingZ] === wuXingG) {
        pillarJudgments[key] = '地支生天干';
      } else if (ke[wuXingG] === wuXingZ) {
        pillarJudgments[key] = '盖头';
      } else {
        pillarJudgments[key] = '截脚';
      }
    } else {
      pillarJudgments[key] = ganIdx % 2 === 0 ? '盖头' : '截脚';
    }
  }
  
  return {
    birthInfo,
    siZhu,
    dayMaster,
    daYunStart: raw.daYunStart,
    daYun,
    enrichment: {
      geJu,
      wangShuai,
      tiaoHou,
      wuXingPhase,
      wuXingCount: count,
      wuXingCountWithCangGan: countCG,
      ganRelations,
      zhiRelations,
      pillarJudgments,
    },
    meta: {
      engine: 'mingliresearch-agent',
      version: '0.1.0',
      computedAt: new Date().toISOString(),
    },
  };
}
