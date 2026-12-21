# CourseLens · 从读懂这一页，到掌握整门课（Phase 8 叙事展示片）

**时长：2 分 45 秒（4950 帧 · 1920×1080 · 30 fps）｜方案 A：原创室内乐 + 拟音 + 动态中文叙事与机制图解（无旁白）**

## 成片与渲染说明

本仓库基于 Remotion 4 构建。Phase 8 对原始 247 秒 31 段片段进行了完整的叙事重构：从学生“资料、对话与笔记散落四处”的真实痛点切入，沿“首页工作区 → PageThread 双栏对照 → FocusScope 单轮权限与 Learning Agent 工具闭环 → ResultGate 证据核验 → 公式 OCR 与 KaTeX 笔记 → 复习日历与独立单选自测 → 错题直达第 28 页第 5 步闭环 → Phase 8 架构实证与品牌收尾”展开，全片控制在 **165 秒（2 分 45 秒）**。

- 成片输出位置：`out/CourseLens.mp4`（以及封面图 `out/CourseLens-Cover.jpg`、质量抽检拼接图 `out/qa/sheet-*.jpg`）。
- 音轨配置：原创室内乐配乐《留一个问题》（`scripts/score/arrangement.py` + `scripts/score.py` 按 165 秒重编并合成至 `public/audio/score.wav`，综合响度 `-18.03 LUFS`，真峰值 `-3.50 dBFS`）+ 33 个经音画同步校准的拟音落点（`src/Film.tsx`）。

> 注：`out/CourseLens*.mp4` 与 `public/audio/score.wav` 在 `.gitattributes` 中配置了 Git LFS。若当前工作机未启用 `git-lfs`，建议保留这两个大文件在本机磁盘直接播放或单独分发，切勿直接将未走 LFS 的大体积二进制强制写入 Git 普通对象。

## 结构速览

| 时间 | 幕次与镜头 | 内容要点 |
|---|---|---|
| `00:00 – 00:19` | Act 1 · 学习困境与工作台 | 展示四处分散的学习痛点，切入 CourseLens 完整三栏工作台 |
| `00:19 – 00:43` | Act 2 · PageThread & 双栏 | 每一页独立讨论串、并排教材第 33 页、数据库绑定图解 |
| `00:43 – 01:18` | Act 3 · FocusScope & Agent | 多页选区、单轮 `CapabilityGrant` 开关与 `view_page/view_region/search_textbook` 工具轨迹 |
| `01:18 – 01:38` | Act 4 · ResultGate 核验 | 点击引文 `[1]` 跳教材第 73 页，展示确定性门控与按需语义审查 |
| `01:38 – 02:00` | Act 5 · 公式识别与复习统筹 | 框选转 LaTeX、Markdown + KaTeX 笔记锚定原页、跨课日历统筹 |
| `02:00 – 02:27` | Act 6 · 独立自测与闭环高潮 | 四选一自测（本机判分 `1/2`）→ 点击错题出处直达第 28 页第 5 步 |
| `02:27 – 02:45` | Act 7 · 实证与品牌落定 | Phase 8 六大类校准核心指标（`Recall@5=0.8792`、`0%` 越权泄漏等）与品牌收尾 |

## 本地重渲命令

```bash
npm ci
npm run check
uv run --with numpy --with scipy python -B scripts/score.py
npx remotion render src/index.ts CourseLens out/CourseLens.mp4
uv run --with numpy --with scipy --with pillow python scripts/verify.py CourseLens
```

## 数据边界说明

片中课程画面采集自本地隔离演示环境下的真实 React 组件与内置脱敏演示数据（`系统分析与设计` / `5. Moving into Design` / `OOAD, UP and UML`）。`architecture_proof` 中引用的实验数值均来自主仓库 Phase 8 可复现校准套件（`experiments/results/phase-8/`）。
