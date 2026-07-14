---
name: mingliresearch-agent
description: AI 命理研究助手 — 多流派并行推理，古典出处可追溯，交叉验证去幻觉。当用户提供生辰进行八字分析、命理研究、格局推演时触发。基于自研算法引擎精准排盘，杜绝 LLM 自行排盘。
---

# mingliresearch-agent

AI 命理研究助手。核心能力：

1. **精准排盘** — 基于 lunar-typescript 算法库，不靠 LLM 猜
2. **多流派并行推理** — 子平法 + 滴天髓 + 穷通宝鉴 独立分析
3. **古典出处可追溯** — 每条结论标注《渊海子平》《子平真诠》《滴天髓》《三命通会》出处
4. **交叉验证去幻觉** — 多派比对，冲突显式标注，不和稀泥
5. **置信度强制自评** — 边界情况标"低"，不准含糊

## 何时触发

- 用户提供生辰咨询八字命理
- 用户想对比不同流派的判断
- 用户做命理研究需要可追溯的推理过程

## 使用方式

```bash
# 完整多流派分析
mingli analyze -y 1998 -m 9 -d 14 -H 14 -M 40 -g male

# 指定流派
mingli analyze -y 1998 -m 9 -d 14 -H 14 -M 40 -g male --schools ziping,ditian

# JSON 输出
mingli analyze -y 1998 -m 9 -d 14 -H 14 -M 40 -g male --output json

# 仅排盘
mingli chart -y 1998 -m 9 -d 14 -H 14 -M 40 -g male
```

## 安装

```bash
cd mingliresearch-agent
npm install
npm run build
npm link  # 注册全局命令 mingli
```

## 项目结构

```
src/
├── types/index.ts          # 核心类型体系
├── engine/
│   ├── calculator.ts       # 算法层（lunar-typescript 排盘）
│   ├── schools/index.ts    # 多流派引擎（子平/滴天/穷通）
│   └── cross-validator.ts  # 交叉验证引擎
├── knowledge/
│   └── base.ts             # 知识库（四部经典结构化条目）
└── cli/index.ts            # CLI 入口
```

## 冲突处理规则

1. 格局判定以子平法为主，滴天髓为辅
2. 用神选择优先满足调候需求，其次满足扶抑需求
3. 两派一致→置信度高；一派有依据一派无→取有依据；两派均有依据但相左→标"待验证"
4. 无古典出处的推断不纳入交叉印证

## 免责声明

本工具基于传统命理理论框架，仅供文化研究与学术参考，不构成任何决策依据。
