/**
 * CLI 入口 — mingliresearch-agent v0.2.0
 * 
 * 命令：
 *   mingli analyze -y 1998 -m 9 -d 14 -H 14 -M 40 -g male
 *   mingli adjudicate -y 1998 -m 9 -d 14 -H 14 -M 40 -g male -q "事业,财运"
 *   mingli chart -y 1998 -m 9 -d 14 -H 14 -M 40 -g male
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { computeBaziChart } from '../engine/calculator.js';
import { runMultiSchoolAnalysis } from '../engine/schools/index.js';
import { crossValidate } from '../engine/cross-validator.js';
import { orchestrator } from '../engine/orchestrator.js';
import type { Gender, SchoolName, AnalysisReport } from '../types/index.js';
import type { UnifiedInput } from '../engine/orchestrator.js';

const program = new Command();

program
  .name('mingli')
  .description(chalk.bold('🔮 mingliresearch-agent — AI 命理研究助手'))
  .version('0.2.0');

// ============================================================
// adjudicate — 编排者模式
// ============================================================

program
  .command('adjudicate')
  .description('编排者模式：多流派分析+裁判裁决')
  .requiredOption('-y, --year <number>', '出生年份', parseInt)
  .requiredOption('-m, --month <number>', '出生月份', parseInt)
  .requiredOption('-d, --day <number>', '出生日期', parseInt)
  .requiredOption('-H, --hour <number>', '出生小时', parseInt)
  .requiredOption('-M, --minute <number>', '出生分钟', parseInt)
  .requiredOption('-g, --gender <string>', '性别')
  .option('-n, --name <string>', '姓名')
  .option('-p, --place <string>', '出生地')
  .option('-q, --questions <string>', '关心的问题，逗号分隔')
  .option('--true-solar', '启用真太阳时校正')
  .option('--longitude <number>', '出生地经度（东经为正）', parseFloat)
  .option('--json', 'JSON输出', false)
  .action(async (options) => {
    const input: UnifiedInput = {
      name: options.name,
      gender: options.gender as 'male'|'female',
      year: options.year, month: options.month, day: options.day,
      hour: options.hour, minute: options.minute,
      calendarType: 'solar', birthplace: options.place, timezone: 8,
      useTrueSolarTime: options.trueSolar || false,
      longitude: options.longitude,
      questions: options.questions ? options.questions.split(',') : undefined,
      styleMode: 'detailed',
    };
    
    const chart = computeBaziChart({ ...input, isLunar: false, timeZone: 8,
      useTrueSolarTime: input.useTrueSolarTime,
      longitude: input.longitude,
    });
    const report = await orchestrator.analyze(chart, input);
    
    if (options.json) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    
    console.log(chalk.bold.cyan('\n══════════════════════════════════════'));
    console.log(chalk.bold.cyan(`  ⚖️ 编排者裁决报告`));
    console.log(chalk.bold.cyan('══════════════════════════════════════\n'));
    
    console.log(chalk.bold('📋 命盘'));
    console.log(`  ${report.input.bazi} · 日主${report.input.dayMaster} · 起运${report.input.daYunStart}岁\n`);
    
    console.log(chalk.bold('🔬 流派分析'));
    for (const s of report.schoolSummaries) {
      console.log(`  [${s.school}] ${s.summary} (${s.confidence})`);
    }
    
    console.log(chalk.bold(`\n⚖️ 交叉验证`));
    console.log(`  ${report.crossValidationSummary.replace(/\n/g, '\n  ')}\n`);
    
    console.log(chalk.bold('👨‍⚖️ 裁判裁决'));
    for (const j of report.judgments) {
      console.log(chalk.yellow(`\n  ${j.dimension}`));
      console.log(`  结论: ${j.verdict}`);
      console.log(`  置信: ${j.confidence} | 出处: ${j.refs.join('、')}`);
    }
    
    console.log(chalk.bold(`\n📝 综合定论`));
    console.log(`  ${report.finalVerdict.summary}`);
    console.log(`  优势: ${report.finalVerdict.strengths.join('；')}`);
    console.log(`  风险: ${report.finalVerdict.risks.join('；') || '无明显风险信号'}`);
    console.log(`  置信: ${report.finalVerdict.overallConfidence}`);
    
    console.log(chalk.gray(`\n──────────────────────────────────────`));
    console.log(chalk.gray(`  ⚠️ 仅供文化研究与娱乐参考`));
    console.log(chalk.gray(`  ⏱ ${report.meta.computeTimeMs}ms · 编排者 v${report.meta.engineVersion}`));
  });

// ============================================================
// analyze — 多流派分析
// ============================================================

program
  .command('analyze')
  .description('排盘并执行多流派分析')
  .requiredOption('-y, --year <number>', '出生年份', parseInt)
  .requiredOption('-m, --month <number>', '出生月份', parseInt)
  .requiredOption('-d, --day <number>', '出生日期', parseInt)
  .requiredOption('-H, --hour <number>', '出生小时', parseInt)
  .requiredOption('-M, --minute <number>', '出生分钟', parseInt)
  .requiredOption('-g, --gender <string>', '性别')
  .option('-s, --schools <string>', '流派列表', 'ziping,ditian,qiongtong')
  .option('-o, --output <string>', '输出格式', 'text')
  .action(async (options) => {
    const schools = options.schools.split(',').map((s: string) => s.trim()) as SchoolName[];
    const startTime = Date.now();
    
    console.log(chalk.cyan('\n🔮 mingliresearch-agent v0.2.0'));
    console.log(chalk.gray(`   公历 ${options.year}-${options.month}-${options.day} ${options.hour}:${options.minute} · ${options.gender === 'male' ? '乾造' : '坤造'}`));
    
    const chart = computeBaziChart({
      year: options.year, month: options.month, day: options.day,
      hour: options.hour, minute: options.minute,
      gender: options.gender as Gender, isLunar: false, timeZone: 8,
    });
    
    console.log(chalk.green(`✅ 排盘完成 — ${chart.siZhu.year.ganZhi.gan}${chart.siZhu.year.ganZhi.zhi} ${chart.siZhu.month.ganZhi.gan}${chart.siZhu.month.ganZhi.zhi} ${chart.siZhu.day.ganZhi.gan}${chart.siZhu.day.ganZhi.zhi} ${chart.siZhu.hour.ganZhi.gan}${chart.siZhu.hour.ganZhi.zhi} · ${chart.enrichment.geJu.name}\n`));
    
    const schoolAnalyses = await runMultiSchoolAnalysis(chart, schools);
    const crossVal = crossValidate(schoolAnalyses);
    
    const report: AnalysisReport = {
      id: `mingli-${Date.now()}`,
      chart,
      schoolAnalyses,
      crossValidation: crossVal,
      synthesis: {
        summary: `${chart.enrichment.geJu.name}，日主${chart.dayMaster}${chart.enrichment.wangShuai.level}`,
        keyFindings: schoolAnalyses.flatMap(a => a.reasoningChain.steps.map(s => `[${a.school.name}] ${s.title}: ${s.conclusion}`)),
        risks: [],
        strengths: [],
        confidence: crossVal.agreementScore >= 0.8 ? '高' : '中',
      },
      meta: {
        generatedAt: new Date().toISOString(),
        engineVersion: '0.2.0',
        schoolsUsed: schools,
        computeTimeMs: Date.now() - startTime,
      },
    };
    
    if (options.output === 'json') {
      console.log(JSON.stringify(report, null, 2));
    } else {
      printChartBrief(chart);
      console.log(chalk.gray(`\n⏱ ${report.meta.computeTimeMs}ms`));
    }
  });

// ============================================================
// chart — 仅排盘
// ============================================================

program
  .command('chart')
  .description('仅排盘，输出 JSON')
  .requiredOption('-y, --year <number>', '出生年份', parseInt)
  .requiredOption('-m, --month <number>', '出生月份', parseInt)
  .requiredOption('-d, --day <number>', '出生日期', parseInt)
  .requiredOption('-H, --hour <number>', '出生小时', parseInt)
  .requiredOption('-M, --minute <number>', '出生分钟', parseInt)
  .requiredOption('-g, --gender <string>', '性别')
  .action((options) => {
    const chart = computeBaziChart({
      year: options.year, month: options.month, day: options.day,
      hour: options.hour, minute: options.minute,
      gender: options.gender as Gender, isLunar: false, timeZone: 8,
    });
    console.log(JSON.stringify(chart, null, 2));
  });

function printChartBrief(c: any) {
  const sz = c.siZhu;
  console.log(chalk.bold(`\n📊 四柱：${sz.year.ganZhi.gan}${sz.year.ganZhi.zhi} ${sz.month.ganZhi.gan}${sz.month.ganZhi.zhi} ${sz.day.ganZhi.gan}${sz.day.ganZhi.zhi} ${sz.hour.ganZhi.gan}${sz.hour.ganZhi.zhi}`));
  console.log(`日主${c.dayMaster} · ${c.enrichment.geJu.name} · ${c.enrichment.wangShuai.level}(score ${c.enrichment.wangShuai.score}) · 起运${c.daYunStart}岁`);
  console.log(`调候: ${c.enrichment.tiaoHou.yongShen.join('、')}`);
  
  // 大运
  const currentYear = new Date().getFullYear();
  const dys = c.daYun.filter((dy: any) => dy.startYear >= currentYear - 10 && dy.startYear <= currentYear + 30).slice(0, 5);
  console.log('大运:', dys.map((dy: any) => `${dy.ganZhi.gan}${dy.ganZhi.zhi}(${dy.startYear}-${dy.endYear})${dy.startYear <= currentYear && dy.endYear >= currentYear ? ' ←当前' : ''}`).join(' → '));
}

program.parse();
