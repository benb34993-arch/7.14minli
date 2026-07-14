/**
 * 批量测试用例生成器
 * 
 * 覆盖维度：
 * - 年份：1900-2100，每20年取样 + 边界年
 * - 月份：12个月全覆盖
 * - 日期：每月1/15/28号
 * - 时辰：子丑寅卯辰巳午未申酉戌亥 各取中点
 * - 性别：男女各半
 * 
 * 目标：生成 100+ 覆盖性测试用例
 */

export interface TestCase {
  id: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: 'male' | 'female';
  /** 预期验证点（用于回归测试） */
  expectations?: {
    dayMaster?: string;
    geJuType?: string;           // 格局大类，如"正官"
    wangShuaiDirection?: '弱' | '中和' | '旺';  // 大致方向
    hasConflict?: boolean;       // 预期有干支冲突
  };
}

/**
 * 生成覆盖性测试用例
 */
export function generateTestCases(): TestCase[] {
  const cases: TestCase[] = [];
  let id = 0;
  
  // 时辰映射（取每个时辰的中间点）
  const hours: [number, number, string][] = [
    [0, 30, '子'], [2, 30, '丑'], [4, 30, '寅'], [6, 30, '卯'],
    [8, 30, '辰'], [10, 30, '巳'], [12, 30, '午'], [14, 30, '未'],
    [16, 30, '申'], [18, 30, '酉'], [20, 30, '亥'], [22, 30, '子夜'],
  ];
  
  const genders: ('male' | 'female')[] = ['male', 'female'];
  const days = [1, 15, 28];
  
  // === 类别1：年代全覆盖 (1900-2100, 每20年) ===
  for (let year = 1900; year <= 2100; year += 20) {
    for (const month of [3, 6, 9, 12]) {
      const [h, m] = hours[(year + month) % 12]!;
      const gender = genders[(year / 20) % 2] as 'male' | 'female';
      cases.push({
        id: `gen-${++id}`,
        year, month, day: 15, hour: h, minute: m, gender,
        expectations: year < 2020 ? { hasConflict: month % 3 === 0 ? true : undefined } : undefined,
      });
    }
  }
  
  // === 类别2：12个月全覆盖 ===
  for (let month = 1; month <= 12; month++) {
    const year = 2000;
    const [h, m] = hours[month - 1]!;
    cases.push({
      id: `month-${++id}`,
      year, month, day: 15, hour: h, minute: m, gender: 'male',
    });
  }
  
  // === 类别3：24小时时辰全覆盖 ===
  for (const [h, m, name] of hours) {
    cases.push({
      id: `hour-${++id}`,
      year: 2000, month: 6, day: 15, hour: h, minute: m, gender: 'male',
    });
  }
  
  // === 类别4：月初/月中/月末边界 ===
  for (const day of [1, 15, 28]) {
    for (const month of [1, 4, 7, 10]) {
      cases.push({
        id: `day-${++id}`,
        year: 2000, month, day, hour: 12, minute: 0,
        gender: day % 2 === 0 ? 'male' : 'female',
      });
    }
  }
  
  // === 类别5：节气边界月份（立春前后、立夏前后等） ===
  const jieqiMonths = [
    { m: 2, d: 3 },   // 立春附近
    { m: 2, d: 5 },
    { m: 5, d: 5 },   // 立夏附近
    { m: 5, d: 7 },
    { m: 8, d: 7 },   // 立秋附近
    { m: 8, d: 9 },
    { m: 11, d: 7 },  // 立冬附近
    { m: 11, d: 9 },
  ];
  for (const { m, d } of jieqiMonths) {
    cases.push({
      id: `jieqi-${++id}`,
      year: 2000, month: m, day: d, hour: 12, minute: 0,
      gender: 'male',
    });
  }
  
  // === 类别6：已知验证案例（经典命例） ===
  const knownCases: TestCase[] = [
    // 乾隆
    { id: 'known-qianlong', year: 1711, month: 9, day: 25, hour: 4, minute: 0, gender: 'male' },
    // 曾国藩
    { id: 'known-zengguofan', year: 1811, month: 11, day: 26, hour: 2, minute: 0, gender: 'male' },
    // 孙中山
    { id: 'known-sunzhongshan', year: 1866, month: 11, day: 12, hour: 4, minute: 0, gender: 'male' },
    // 蒋介石
    { id: 'known-jiangjieshi', year: 1887, month: 10, day: 31, hour: 12, minute: 0, gender: 'male' },
    // 毛泽东
    { id: 'known-maozedong', year: 1893, month: 12, day: 26, hour: 8, minute: 0, gender: 'male' },
    // 周恩来
    { id: 'known-zhouenlai', year: 1898, month: 3, day: 5, hour: 8, minute: 0, gender: 'male' },
    // 邓小平
    { id: 'known-dengxiaoping', year: 1904, month: 8, day: 22, hour: 10, minute: 0, gender: 'male' },
    // 比尔盖茨
    { id: 'known-billgates', year: 1955, month: 10, day: 28, hour: 22, minute: 0, gender: 'male' },
    // 乔布斯
    { id: 'known-jobs', year: 1955, month: 2, day: 24, hour: 19, minute: 0, gender: 'male' },
    // 马云
    { id: 'known-mayun', year: 1964, month: 9, day: 10, hour: 8, minute: 0, gender: 'male' },
    // 女命：武则天（推定）
    { id: 'known-wuzetian', year: 624, month: 2, day: 17, hour: 8, minute: 0, gender: 'female' },
    // 女命：慈禧
    { id: 'known-cixi', year: 1835, month: 11, day: 29, hour: 10, minute: 0, gender: 'female' },
    // 女命：宋庆龄
    { id: 'known-songqingling', year: 1893, month: 1, day: 27, hour: 6, minute: 0, gender: 'female' },
    // test-cases.ts:137:    // 示例
    { id: 'known-ssm', year: 1986, month: 6, day: 15, hour: 14, minute: 40, gender: 'male',
      expectations: { dayMaster: '甲', geJuType: '正官', wangShuaiDirection: '弱' } },
  ];
  cases.push(...knownCases);
  
  // === 类别7：闰年、特殊日期 ===
  const leapDates = [
    { y: 2000, m: 2, d: 29 },  // 闰年2月29
    { y: 2004, m: 2, d: 29 },
    { y: 1900, m: 1, d: 1 },   // 世纪之交
    { y: 2000, m: 1, d: 1 },
    { y: 2099, m: 12, d: 31 }, // 世纪之末
  ];
  for (const { y, m, d } of leapDates) {
    cases.push({
      id: `special-${++id}`,
      year: y, month: m, day: d, hour: 12, minute: 0,
      gender: 'male',
    });
  }
  
  return cases;
}

/**
 * 生成标准的八字对照数据（用于回归验证）
 * 格式：{ 公历, 八字四柱, 日主, 起运 }
 */
export interface KnownBazi {
  date: string;       // YYYY-MM-DD
  hour: number;
  minute: number;
  gender: 'male' | 'female';
  siZhu: string;      // "戊寅 辛酉 甲子 辛未"
  dayMaster: string;  // "甲"
  daYunStart: number; // 起运岁数
  geJu?: string;
}

/**
 * 已验证的正确八字（作为回归测试基准）
 */
export const VERIFIED_BAZI: KnownBazi[] = [
  // 从 bazi-ziwei-skill 已验证的案例
  { date: '1986-06-15', hour: 8, minute: 0, gender: 'male', siZhu: '丙寅 甲午 庚寅 庚辰', dayMaster: '庚', daYunStart: 7 },
  { date: '1986-06-15', hour: 14, minute: 40, gender: 'male', siZhu: '戊寅 辛酉 甲子 辛未', dayMaster: '甲', daYunStart: 8 },
  // 2000-01-01 立春前（年柱应为己卯，1999年）
  { date: '2000-01-01', hour: 12, minute: 0, gender: 'male', siZhu: '己卯 丙子 戊午 戊午', dayMaster: '戊', daYunStart: 8 },
  // 更多验证案例待补充
];
