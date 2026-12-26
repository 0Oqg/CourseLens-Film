import React from "react";
import { AbsoluteFill as Fill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import {
  Fonts,
  Mark,
  ViewportStage,
  StageHeader,
  BottomBar,
  day,
  night,
  deep,
  sans,
  sky,
  ease,
  out,
  seg,
  clamp,
  shadow,
} from "./optics";

// ---------------------------------------------------------------------------
// Act 1: Home -> Full 3-Pane Workbench (0..240)
// ---------------------------------------------------------------------------
function HomeEnter({ f, duration }: any) {
  const barStep = f < 105 ? 0 : 1;
  return (
    <Fill style={{ background: day, fontFamily: sans }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="01 · 进入课程"
        title="打开课程，直接回到上次阅读页面"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "h-home" },
          { at: 105, tex: "t-empty", blend: 6 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [240, 960, 540, 1],
        ]}
        clicks={[[100, 565, 225]]}
        spotlights={[
          [35, 96, 454, 165, 222, 120],
          [130, 228, 292, 130, 1099, 925],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "课程首页", active: barStep === 0, done: barStep > 0 },
          { label: "目录 · 课件阅读 · AI 助教三栏工作台", active: barStep === 1 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 2: PageThread & Side-by-Side Reading (240..600)
// ---------------------------------------------------------------------------
function PageThread({ f, duration }: any) {
  const step = f < 120 ? 0 : f < 230 ? 1 : 2;
  return (
    <Fill style={{ background: night, fontFamily: sans }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="02 · 按页讨论与双栏阅读"
        title="第 27 页提问、翻至第 28 页切换对话，一键并排展开教材"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "t-ask" },
          { at: 44, tex: "t-p27", blend: 6 },
          { at: 122, tex: "t-p28", blend: 6 },
          { at: 230, tex: "t-pair", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [360, 960, 540, 1],
        ]}
        clicks={[
          [40, 1875, 1049],
          [118, 846, 114],
          [226, 1298, 74],
        ]}
        spotlights={[
          [56, 112, 1407, 155, 506, 178],
          [246, 345, 730, 130, 661, 886, "emerald"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "第 27 页提问", active: step === 0, done: step > 0 },
          { label: "翻至第 28 页切换本页对话", active: step === 1, done: step > 1 },
          { label: "双栏并排课件与教材", active: step === 2 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 3.1: Joint Pages & FocusScope Single-Turn Scope Selection (600..990)
// ---------------------------------------------------------------------------
function JointScope({ f, duration }: any) {
  const step = f < 170 ? 0 : f < 280 ? 1 : 2;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  return (
    <Fill style={{ background: night, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="03 · 多页联合与本轮权限"
        title="多选第 27、28 页联合提问，仅对本轮勾选开放教材范围"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "t-thumb" },
          { at: 55, tex: "t-select", blend: 6 },
          { at: 115, tex: "t-joint", blend: 6 },
          { at: 175, tex: "t-scope", blend: 8 },
          { at: 280, tex: "t-allow", blend: 6 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [60, 520, 560, 1.15],
          [120, 960, 540, 1],
          [185, 960, 540, 1],
          [350, 960, 540, 1],
        ]}
        clicks={[
          [50, 169, 109],
          [110, 169, 200],
          [170, 1863, 910],
          [275, 930, 545],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "勾选第 27 + 28 页", active: step === 0, done: step > 0 },
          { label: "打开本轮权限面板", active: step === 1, done: step > 1 },
          { label: "勾选本轮允许查教材", active: step === 2 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 3.2: Learning Agent Full-Screen Tool Demo (990..1440)
// ---------------------------------------------------------------------------
function AgentLoop({ f, duration }: any) {
  const stepIdx = f < 95 ? 0 : f < 175 ? 1 : f < 268 ? 2 : f < 345 ? 3 : 4;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  return (
    <Fill style={{ background: night, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="04 · 图表放大与教材检索"
        title="自动查看全图、局部放大第 2 步、检索并精读教材原文"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "t-agent-ask" },
          { at: 68, tex: "t-trace-view", blend: 6 },
          { at: 170, tex: "t-trace-search", blend: 6 },
          { at: 268, tex: "t-trace", blend: 6 },
          { at: 345, tex: "t-answer", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [450, 960, 540, 1],
        ]}
        clicks={[[60, 1875, 1049]]}
        spotlights={[
          [92, 250, 700, 455, 185, 185, "amber"],
          [362, 438, 1407, 372, 506, 171, "emerald"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "1. 看第 28 页全图", active: stepIdx <= 1, done: stepIdx > 1 },
          { label: "2. 局部放大第 2 步", active: stepIdx === 2, done: stepIdx > 2 },
          { label: "3. 检索并精读教材", active: stepIdx === 3, done: stepIdx > 3 },
          { label: "4. 输出带引文回答", active: stepIdx === 4 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 4: Evidence Jump & Text Verification (1440..1830)
// ---------------------------------------------------------------------------
function EvidenceGate({ f, duration }: any) {
  const stage = f < 140 ? 0 : f < 280 ? 1 : 2;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="05 · 引文跳转与原文核对"
        title="点击回答中的引文角标，直接跳至教材第 73 页对照原句"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "t-pair73" },
          { at: 95, tex: "t-book73", blend: 8 },
          { at: 190, tex: "t-quote", blend: 6 },
          { at: 285, tex: "t-verified", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [390, 960, 540, 1],
        ]}
        clicks={[
          [90, 1489, 682],
          [185, 1797, 1049],
          [280, 1224, 743],
        ]}
        spotlights={[[298, 378, 624, 268, 672, 543, "emerald"]]}
      />
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "点击引文 [1] 跳至教材第 73 页", active: stage === 0, done: stage > 0 },
          { label: "对照教材原句", active: stage === 1, done: stage > 1 },
          { label: "查看核验结果", active: stage === 2 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 5.1: Formula OCR (1830..2040)
// ---------------------------------------------------------------------------
function FormulaNote({ f, duration }: any) {
  const noteSaved = f >= 480;
  const inNote = f >= 195;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="06 · 从讨论到自己的笔记"
        title="助教先整理，学习者再编辑并保存一条真正属于自己的笔记"
        subtitle="结构化草稿 · Markdown · KaTeX · 关联原页"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "l-formula0" },
          { at: 65, tex: "l-formula", blend: 6 },
          { at: 105, tex: "l-formula-result", blend: 8 },
          { at: 195, tex: "t-draft", blend: 8 },
          { at: 285, tex: "l-preview", blend: 8 },
          { at: 370, tex: "l-edit", blend: 8 },
          { at: 480, tex: "l-saved", blend: 10 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [210, 960, 540, 1],
        ]}
        drags={[[18, 62, 681, 482, 363, 70]]}
        clicks={[
          [100, 1216, 822],
          [258, 1818, 551],
          [360, 3690, 1110],
        ]}
        spotlights={[
          [118, 188, 660, 595, 600, 389, "emerald"],
          [280, 382, 1408, 441, 504, 199],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "框选页图公式 → LaTeX 渲染", active: !inNote, done: inNote },
          { label: "一键采纳 AI 讨论为 Markdown 笔记草稿", active: inNote && f < 370, done: f >= 370 },
          { label: noteSaved ? "已保存到课程笔记 · 可继续复习" : "编辑标题、正文与关联页", active: f >= 370 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 5.2: Live Recording Walkthrough — Note -> Review -> Self-Test (2040..2490)
// ---------------------------------------------------------------------------
function ReviewPlan({ f, duration }: any) {
  const step = f < 90 ? 0 : f < 210 ? 1 : f < 350 ? 2 : 3;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  const intro = out(f, 0, 22);
  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeIn * fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="07 · 笔记进入复习中心"
        title="从笔记卡片安排复习，侧边栏与复习中心马上同步"
        subtitle="同一条笔记 · 同一个复习日期 · 同一个入口"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "l-saved" },
          { at: 90, tex: "l-plan", blend: 8 },
          { at: 210, tex: "l-joined", blend: 8 },
          { at: 350, tex: "l-calendar", blend: 10 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [270, 960, 540, 1],
        ]}
        clicks={[
          [78, 3080, 420],
          [195, 2205, 1110],
          [338, 1020, 106],
        ]}
        spotlights={[
          [24, 2380, 180, 980, 180, 170, "emerald"],
          [120, 1120, 420, 560, 180, 170, "amber"],
          [235, 2500, 220, 720, 520, 260, "emerald"],
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 136,
          width: 1740,
          height: 835,
          borderRadius: 18,
          overflow: "hidden",
          border: "1.5px solid #cbd9e8",
          boxShadow: shadow,
          background: "#ffffff",
          transform: `translateY(${(1 - intro) * 18}px) scale(${0.988 + 0.012 * intro})`,
        }}
      >
        <OffthreadVideo
          src={staticFile("clips/note-review-quiz-cut.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "从笔记卡片点击加入复习", active: step === 0, done: step > 0 },
          { label: "确认日期，笔记出现复习标记", active: step === 1, done: step > 1 },
          { label: "侧边栏显示已加入复习中心", active: step === 2, done: step > 2 },
          { label: "复习中心日历同步待办", active: step === 3 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 6.1: Independent 4-Option MCQ & Instant Grading (2490..2880)
// ---------------------------------------------------------------------------
function McqTest({ f, duration }: any) {
  const step = f < 105 ? 0 : f < 220 ? 1 : f < 430 ? 2 : 3;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="08 · 从笔记进入自测"
        title="复习中心的每一条笔记，都可以直接生成一组独立自测"
        subtitle="选择这条笔记 · 设置题量与难度 · 本地判分"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "l-related" },
          { at: 105, tex: "l-config", blend: 8 },
          { at: 220, tex: "l-test", blend: 8 },
          { at: 300, tex: "l-pick1", blend: 6 },
          { at: 380, tex: "l-pick2", blend: 6 },
          { at: 455, tex: "l-score", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [390, 960, 540, 1],
        ]}
        clicks={[
          [96, 1020, 106],
          [210, 1090, 780],
          [298, 720, 364],
          [378, 720, 813],
          [452, 1279, 958],
        ]}
        spotlights={[
          [18, 340, 310, 520, 160, 150, "emerald"],
          [120, 102, 740, 232, 440, 616],
          [470, 435, 612, 344, 752, 428, "amber"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "从复习中心选中这条笔记", active: step === 0, done: step > 0 },
          { label: "设定题量与难度（不漏答案）", active: step === 1, done: step > 1 },
          { label: "独立作答（第 1 题误选 A）", active: step === 2, done: step > 2 },
          { label: "本地即时批改 · 暴露薄弱点", active: step === 3 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 6.2: Wrong Answer -> Direct Jump Back to Slide 28 Step 5 (2880..3180)
// ---------------------------------------------------------------------------
function ErrorReturn({ f, duration }: any) {
  const onSlide = f >= 92;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  return (
    <Fill style={{ background: deep, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="09 · 错题回溯原页"
        title="点击错题来源笔记，直接回到课件第 28 页对应步骤"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "l-sources" },
          { at: 92, tex: "l-back", blend: 6 },
          { at: 210, tex: "l-return", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [300, 960, 540, 1],
        ]}
        clicks={[[86, 747, 369]]}
        spotlights={[
          [16, 84, 636, 286, 260, 104, "amber"],
          [112, 202, 710, 465, 160, 175, "emerald"],
          [224, 288, 1408, 182, 496, 346, "emerald"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "打开错题来源笔记", active: !onSlide, done: onSlide },
          { label: "直达第 28 页第 5 步", active: onSlide },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 7.2: Brand Finale (4710..4950)
// ---------------------------------------------------------------------------
function Brand({ f, duration }: any) {
  const t = clamp(f / Math.max(1, duration * 0.68));
  const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const step = (a: number, b: number) => io(seg(t, a, b));
  const s = 4.6 - 3.6 * step(0.02, 0.28);
  const scale = s * (1 + 0.06 * Math.sin(Math.PI * seg(t, 0.26, 0.37)));
  const shift = -458 * step(0.34, 0.47);
  const heal = ease(t, 0.1, 0.28);
  const mark = ease(t, 0.24, 0.32);
  const wave = 1 - (1 - seg(t, 0.28, 0.46)) ** 3;
  const spin = -150 * (1 - (1 - seg(t, 0, 0.3)) ** 3);
  const word = "CourseLens";

  return (
    <Fill style={{ background: deep, fontFamily: sans }}>
      <div
        style={{
          position: "absolute",
          left: 960 + shift - 100,
          top: 375,
          width: 200,
          height: 200,
          transform: "scale(" + scale + ")",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -130,
            borderRadius: 600,
            background: "radial-gradient(circle,#80bfff42,transparent 69%)",
            opacity: 1 - mark,
          }}
        />
        <svg
          width="200"
          height="200"
          viewBox="0 0 200 200"
          style={{
            position: "absolute",
            transform: "rotate(" + spin + "deg)",
            opacity: 1 - mark,
          }}
        >
          <circle
            cx="100"
            cy="100"
            r="72"
            fill="none"
            stroke="#dcefff"
            strokeWidth={12 + 10 * heal}
            strokeLinecap="round"
            strokeDasharray={186 + 40.2 * heal + " " + 40.2 * (1 - heal)}
          />
        </svg>
        <Mark style={{ position: "absolute", left: 0, top: 0, opacity: mark }} size={200} color={sky} />
      </div>

      {wave > 0 && wave < 1 && (
        <div
          style={{
            position: "absolute",
            top: 475,
            left: 960,
            width: 183 + wave * 570,
            height: 183 + wave * 570,
            transform: "translate(-50%,-50%)",
            borderRadius: 500,
            border: "3px solid #c8e2fc",
            opacity: (1 - wave) * 0.47,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: 599,
          top: 378,
          height: 194,
          display: "flex",
          alignItems: "center",
          fontSize: 168,
          color: "#ffffff",
          fontWeight: 650,
          letterSpacing: "-0.06em",
        }}
      >
        {Array.from(word).map((l, i) => {
          const a = 0.46 + (i * 0.24) / word.length;
          const p = 1 - (1 - seg(t, a, a + 0.1)) ** 3;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: p,
                transform: "translateX(" + (1 - p) * 39 + "px)",
                filter: p >= 0.999 ? undefined : "blur(" + (1 - p) * 10 + "px)",
              }}
            >
              {l}
            </span>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          width: 1920,
          top: 626 + (1 - out(t, 0.7, 0.86)) * 18,
          textAlign: "center",
          fontSize: 64,
          letterSpacing: 3,
          fontWeight: 550,
          opacity: out(t, 0.7, 0.84),
          color: "#cde6ff",
        }}
      >
        从读懂这一页，到掌握整门课。
      </div>

      <div
        style={{
          position: "absolute",
          width: 1920,
          top: 742,
          textAlign: "center",
          fontSize: 24,
          letterSpacing: 2,
          fontWeight: 500,
          opacity: out(t, 0.82, 0.96) * 0.78,
          color: "#90b4d8",
        }}
      >
        本地优先 AI 学习工作台 · 同济大学《系统分析与设计》
      </div>
    </Fill>
  );
}

const REGISTRY: Record<string, React.ComponentType<any>> = {
  home_enter: HomeEnter,
  page_thread: PageThread,
  joint_scope: JointScope,
  agent_loop: AgentLoop,
  evidence_gate: EvidenceGate,
  formula_note: FormulaNote,
  review_plan: ReviewPlan,
  mcq_test: McqTest,
  error_return: ErrorReturn,
  brand: Brand,
};

export function Shot(props: any) {
  const f = useCurrentFrame();
  const C = REGISTRY[props.id] || Brand;
  return (
    <Fill style={{ fontFamily: sans, overflow: "hidden", background: "#060f1a" }}>
      <Fonts />
      <C {...props} f={f} />
    </Fill>
  );
}
