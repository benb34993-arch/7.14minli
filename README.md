# 🔮 mingliresearch-agent

**AI 命理研究助手** — 严谨、客观、可验证的八字命理分析引擎。

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![Tests](https://img.shields.io/badge/Tests-183%20passed-brightgreen)](./test/)
[![Validation](https://img.shields.io/badge/Validation-1152%20cases-9cf)](./test/output/)

> 多流派并行推理 · 古典出处可追溯 · 交叉验证去幻觉 · 算法排盘不靠 LLM 猜

## 为什么做这个项目

AI 大模型在命理领域有三个致命问题：

1. **排盘错误** — LLM 自行计算日柱常出错，一步错全盘毁
2. **巴纳姆效应** — 输出"外表坚强内心敏感"式空泛描述
3. **无出处乱编** — 编造不存在的格局/神煞/古典引用

mingliresearch-agent 的解法：

```
算法层排盘（不允许 LLM 计算）
    ↓
多流派并行推理（子平/滴天/穷通各走各路）
    ↓
交叉验证 + 裁判裁决（冲突显式标注，不和稀泥）
    ↓
每条结论标注古典出处 + 置信度
```

## 快速开始

```bash
# 克隆
git clone https://github.com/YOUR_USERNAME/mingliresearch-agent.git
cd mingliresearch-agent

# 安装
npm install

# 开箱即用
npx tsx src/cli/index.ts adjudicate -y 1998 -m 9 -d 14 -H 14 -M 40 -g male

# 真太阳时（可选）
npx tsx src/cli/index.ts adjudicate -y 1998 -m 9 -d 14 -H 14 -M 40 -g male \
  --true-solar --longitude 102.7 -p "云南昆明"
```

## 命令

```bash
# 编排者模式 — 多流派+裁判裁决
mingli adjudicate -y 1998 -m 9 -d 14 -H 14 -M 40 -g male -q "事业,财运"

# 多流派分析
mingli analyze -y 1998 -m 9 -d 14 -H 14 -M 40 -g male

# 仅排盘 JSON
mingli chart -y 1998 -m 9 -d 14 -H 14 -M 40 -g male
```

## 核心能力

### 🎯 算法引擎
- 基于 lunar-typescript 精准排盘（1900-2100）
- 十神/藏干/纳音/星运/自坐 完整输出
- 大运+流年自动计算
- **真太阳时校正**（默认关闭，`--true-solar` 启用）

### 🔬 多流派推理
| 流派 | 核心 | 来源 |
|------|------|------|
| 子平法 | 格局 + 扶抑用神 | 《渊海子平》《子平真诠》 |
| 滴天髓 | 全局气势 + 体用 | 《滴天髓》 |
| 穷通宝鉴 | 调候用神 | 《穷通宝鉴》 |

### ⚖️ 编排者 + 交叉验证
- 自动调度多流派并行分析
- 冲突显式标注（不和稀泥）
- 古典出处可追溯（每条结论有来源）
- 置信度强制自评

### 📚 知识库
100 条结构化古典知识条目，覆盖 5 部经典 14 个类别：
- 格局 · 用神 · 调候 · 十神 · 五行
- 刑冲合害 · 大运 · 神煞 · 日柱专项

## 验证数据

| 验证 | 用例数 | 通过率 |
|------|--------|--------|
| 单元测试 (vitest) | 183 | 100% |
| 四柱对比验证 | 520 | 98.7% |
| 深度字段验证 | 100 | 核心 100% |
| 节气临界验证 | 382 | 99.5% |
| 真太阳时验证 | 100 | 功能正常 |
| **总计** | **1,285** | **核心 100%** |

## 项目结构

```
src/
├── engine/
│   ├── calculator.ts       # 算法层（排盘引擎）
│   ├── orchestrator.ts     # 编排者（调度+裁判）
│   ├── schools/index.ts    # 三流派推理引擎
│   └── cross-validator.ts  # 交叉验证
├── knowledge/
│   └── base.ts             # 100条知识库
├── types/
│   └── index.ts            # 类型体系
└── cli/
    └── index.ts            # CLI 入口
test/
├── batch-validation.test.ts  # 183 单元测试
├── final-validate.ts         # 发布前验证
└── output/                   # 验证报告
```

## 免责声明

本工具基于传统命理理论框架，仅供文化研究与学术参考，不构成任何决策依据。命运由个人选择与客观环境共同塑造。

## License

MIT
