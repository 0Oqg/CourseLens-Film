import React from "react";
import { AbsoluteFill as Fill, useCurrentFrame } from "remotion";
import {
  Fonts,
  Mark,
  ViewportStage,
  StageHeader,
  BottomBar,
  Pic,
  day,
  night,
  deep,
  sans,
  serif,
  ink,
  inkMuted,
  blue,
  sky,
  amber,
  coral,
  ease,
  out,
  seg,
  clamp,
  mix,
  shadow,
  shadowDark,
} from "./optics";

// ---------------------------------------------------------------------------
// Act 1.1: Friction (0..240) — Real student pain point before showing UI
// ---------------------------------------------------------------------------
function Friction({ f, duration }: any) {
  const titleIn = out(f, 8, 38);
  const align = ease(f, 152, 206);
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  const cards = [
    {
      title: "课件第 28 页.pdf",
      tag: "单独窗口 · 放大看图",
      body: "Sign In API 与 Security Component 的调用箭头淹没在全局图中",
      x0: 155,
      y0: 270,
      rot: -5.5,
      tone: "#386898",
    },
    {
      title: "教材第 73 页 · OOAD",
      tag: "手动翻页检索",
      body: "“The interfaces describe what a class must do...” 原句藏在八十页之外",
      x0: 1090,
      y0: 250,
      rot: 4.5,
      tone: "#386898",
    },
    {
      title: "通用 AI 聊天窗口",
      tag: "上下文混杂 · 无页码锚点",
      body: "切换章节后讨论串在一起；遇到未给出处的断言，不敢直接写进笔记",
      x0: 245,
      y0: 625,
      rot: 3.5,
      tone: coral,
    },
    {
      title: "本地截图与散落笔记",
      tag: "缺少错题回溯通道",
      body: "自测做错一道题，却找不到当时是在哪一页、哪场讨论里学的",
      x0: 1020,
      y0: 645,
      rot: -4,
      tone: amber,
    },
  ];

  const txTargets = [190, 990, 190, 990];
  const tyTargets = [310, 310, 620, 620];

  return (
    <Fill style={{ background: night, fontFamily: sans, opacity: fadeOut }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 58% 60% at 50% 52%, rgba(92,158,222,0.16), transparent)",
          opacity: 0.4 + 0.6 * align,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 76,
          textAlign: "center",
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 24}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "6px 16px",
            borderRadius: 999,
            background: "#183351",
            border: "1px solid #4880b855",
            color: sky,
            fontSize: 20,
            fontWeight: 600,
            marginBottom: 18,
          }}
        >
          为什么“用过 AI 辅导”，依然难以掌握整门课？
        </div>
        <div
          style={{
            fontFamily: serif,
            fontSize: 64,
            fontWeight: 600,
            color: "#f4f8ff",
            letterSpacing: "-0.03em",
          }}
        >
          {align < 0.55 ? (
            <>
              资料、对话与笔记<span style={{ color: "#f6ad55" }}>散在四处</span>，换一页就断了上下文。
            </>
          ) : (
            <>
              把讨论、证据、笔记与自测，<span style={{ color: sky }}>重新锚定回每一页</span>。
            </>
          )}
        </div>
      </div>

      {cards.map((c, idx) => {
        const s = out(f, 16 + idx * 14, 46 + idx * 14);
        const cx = mix(c.x0, txTargets[idx], align);
        const cy = mix(c.y0, tyTargets[idx], align);
        const rot = c.rot * (1 - align);
        return (
          <div
            key={c.title}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: 730,
              padding: "26px 30px",
              borderRadius: 18,
              background: "rgba(13, 30, 50, 0.92)",
              border: `1.5px solid ${align > 0.6 ? "#5899d888" : "rgba(162, 209, 255, 0.22)"}`,
              boxShadow: shadowDark,
              opacity: s,
              transform: `translateY(${(1 - s) * 32}px) rotate(${rot}deg)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 26, fontWeight: 650, color: "#eef6ff" }}>{c.title}</span>
              <span
                style={{
                  fontSize: 17,
                  fontWeight: 600,
                  padding: "4px 12px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.08)",
                  color: align > 0.6 ? sky : c.tone === coral ? "#fca5a5" : c.tone === amber ? "#fcd34d" : sky,
                }}
              >
                {align > 0.6 ? "准备接入 CourseLens 工作台" : c.tag}
              </span>
            </div>
            <div style={{ fontSize: 22, lineHeight: 1.5, color: "#b6cee6" }}>{c.body}</div>
          </div>
        );
      })}
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 1.2: Home -> Full 3-Pane Workbench (240..570)
// ---------------------------------------------------------------------------
function HomeEnter({ f, duration }: any) {
  const barStep = f < 165 ? 0 : 1;
  return (
    <Fill style={{ background: day, fontFamily: sans }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="01 · 本地优先工作台"
        title="全部课程留在本地工作区，点开课程即恢复上次所在页面"
        subtitle="SQLite + FTS5 · 零云端强制依赖"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "h-home" },
          { at: 155, tex: "t-empty", blend: 6 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [330, 960, 540, 1],
        ]}
        clicks={[[150, 565, 225]]}
        spotlights={[
          [60, 146, 454, 165, 222, 120],
          [185, 315, 292, 130, 1099, 925],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "课程首页 · 6 门课程统一管理", active: barStep === 0, done: barStep > 0 },
          { label: "左栏：课件与教材目录", active: barStep === 1 },
          { label: "中栏：页面与双栏阅读区", active: barStep === 1 },
          { label: "右栏：AI 助教 · 笔记 · 复习", active: barStep === 1 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 2.1: PageThread & Side-by-Side Reading (570..960)
// ---------------------------------------------------------------------------
function PageThread({ f, duration }: any) {
  const step = f < 130 ? 0 : f < 250 ? 1 : 2;
  return (
    <Fill style={{ background: night, fontFamily: sans }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="02 · PageThread & 双栏阅读"
        title="每一页自带独立讨论串，随时一键并排展开课程教材"
        subtitle="第 27 页组件图 → 第 28 页动态图 + 教材第 33 页"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "t-ask" },
          { at: 48, tex: "t-p27", blend: 6 },
          { at: 132, tex: "t-p28", blend: 6 },
          { at: 248, tex: "t-pair", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [390, 960, 540, 1],
        ]}
        clicks={[
          [44, 1875, 1049],
          [128, 846, 114],
          [244, 1298, 74],
        ]}
        spotlights={[
          [60, 122, 1407, 155, 506, 178],
          [265, 375, 730, 130, 661, 886, "emerald"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "第 27 页提问 · 组件图职责", active: step === 0, done: step > 0 },
          { label: "切到第 28 页 · 自动切换页内线程", active: step === 1, done: step > 1 },
          { label: "双栏并排 · 课件第 28 页 ↔ 教材第 33 页", active: step === 2 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 2.2: Architectural Mechanism — PageThread DB Binding (960..1290)
// ---------------------------------------------------------------------------
function MultiPlane({ f, duration }: any) {
  const slideIn = out(f, 8, 45);
  const diagramIn = out(f, 52, 96);
  const branchIn = out(f, 165, 215);
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  return (
    <Fill style={{ background: deep, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="机制图解 · 上下文边界"
        title="讨论与页码、版本强绑定，同页还可以按需开启多条分支"
        subtitle="page_thread (doc_version_id, page_no, thread_id)"
      />

      <div
        style={{
          position: "absolute",
          left: 88,
          top: 150,
          width: 820,
          opacity: slideIn,
          transform: `translateY(${(1 - slideIn) * 30}px)`,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 650, color: sky, marginBottom: 14 }}>
          锚点 A · 第 27 页 Component Diagram
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
          <div style={{ width: 340, height: 242, borderRadius: 12, overflow: "hidden", boxShadow: shadowDark, position: "relative" }}>
            <Pic name="t-p27-paper" style={{ width: 340 }} />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ borderRadius: 14, overflow: "hidden", background: "#fff", padding: 14, boxShadow: shadowDark, position: "relative", height: 148 }}>
              <Pic name="t-p27-reply" style={{ width: 430, left: 16, top: 18 }} />
            </div>
            <div
              style={{
                padding: "14px 18px",
                borderRadius: 12,
                background: "#102843",
                border: "1px solid #4880b855",
                color: "#cfe6ff",
                fontSize: 19,
              }}
            >
              thread_id = p27_roles · 独立上下文，翻页不被改写
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 1012,
          top: 150,
          width: 820,
          opacity: out(f, 22, 58),
          transform: `translateY(${(1 - out(f, 22, 58)) * 30}px)`,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 650, color: "#9be7c4", marginBottom: 14 }}>
          锚点 B · 第 28 页 Dynamic View
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
          <div style={{ width: 340, height: 242, borderRadius: 12, overflow: "hidden", boxShadow: shadowDark, position: "relative" }}>
            <Pic name="t-p28-paper" style={{ width: 340 }} />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ borderRadius: 14, overflow: "hidden", background: "#fff", padding: 14, boxShadow: shadowDark, position: "relative", height: 148 }}>
              <Pic name="t-p28-reply" style={{ width: 430, left: 16, top: 18 }} />
            </div>
            <div
              style={{
                padding: "14px 18px",
                borderRadius: 12,
                background: "#11323b",
                border: "1px solid #3fb98466",
                color: "#c6f6df",
                fontSize: 19,
              }}
            >
              thread_id = p28_steps · 与第 27 页完全隔离
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 58,
          height: 360,
          borderRadius: 20,
          background: "rgba(11, 27, 46, 0.92)",
          border: "1.5px solid #4880b855",
          boxShadow: shadowDark,
          padding: "28px 36px",
          display: "flex",
          gap: 36,
          alignItems: "center",
          opacity: diagramIn,
          transform: `translateY(${(1 - diagramIn) * 24}px)`,
        }}
      >
        <div style={{ flex: 1.2 }}>
          <div style={{ fontSize: 28, fontWeight: 650, color: "#f3f8ff", marginBottom: 14 }}>
            为什么不用“一门课一个大聊天框”？
          </div>
          <div style={{ fontSize: 21, lineHeight: 1.65, color: "#b6cee6" }}>
            <div style={{ marginBottom: 8 }}>
              • <b style={{ color: sky }}>页内隔离</b>：第 27 页与第 28 页各自保存 PageThread，回到旧页时现场零丢失。
            </div>
            <div style={{ marginBottom: 8 }}>
              • <b style={{ color: sky }}>同页多分支</b>：同一页还能新建独立对话分支，对比“看组件”与“追调用”互不干扰。
            </div>
            <div>
              • <b style={{ color: sky }}>按页召回</b>：长对话自动摘要归档（clear_revision 隔离），不会把 100 页前文本塞进下一轮。
            </div>
          </div>
        </div>
        <div
          style={{
            width: 540,
            height: 295,
            borderRadius: 14,
            overflow: "hidden",
            border: "1px solid #76b4f055",
            position: "relative",
            opacity: branchIn,
            transform: `translateX(${(1 - branchIn) * 24}px)`,
          }}
        >
          <Pic name="t-threads" style={{ width: 1440, left: -900, top: -66 }} />
          <div
            style={{
              position: "absolute",
              left: 14,
              bottom: 14,
              padding: "6px 12px",
              borderRadius: 8,
              background: "rgba(9,24,41,0.88)",
              color: sky,
              fontSize: 17,
              fontWeight: 600,
            }}
          >
            真实界面：同一页自由切换多条 PageThread
          </div>
        </div>
      </div>
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 3.1: Joint Pages & FocusScope Single-Turn Boundary (1290..1770)
// ---------------------------------------------------------------------------
function JointScope({ f, duration }: any) {
  const scopeOpen = f >= 200;
  const textbookOn = f >= 325;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  const policyRows = [
    { name: "联合选定 · 第 27–28 页", state: "本轮主范围", ok: true },
    { name: "本课件其他未选页", state: "默认关闭 (拒绝读取)", ok: false },
    {
      name: "课程教材 (OOAD, UP and UML)",
      state: textbookOn ? "本轮显式授权 (1 轮有效)" : "默认关闭 → 点击授权",
      ok: textbookOn,
    },
    { name: "其他课程 / 联网搜索", state: "关闭 (0 外发请求)", ok: false },
  ];

  return (
    <Fill style={{ background: night, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="03 · FocusScope 单轮权限"
        title="多页联合提问时，AI 能看哪些资料由单轮权限显式限定"
        subtitle="每次任务单独签发 CapabilityGrant"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[72, 128, 1236, 695]}
        states={[
          { at: 0, tex: "t-thumb" },
          { at: 65, tex: "t-select", blend: 6 },
          { at: 135, tex: "t-joint", blend: 6 },
          { at: 205, tex: "t-scope", blend: 8 },
          { at: 325, tex: "t-allow", blend: 6 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [70, 520, 560, 1.15],
          [140, 960, 540, 1],
          [215, 960, 540, 1.15],
          [420, 960, 540, 1.15],
        ]}
        clicks={[
          [60, 169, 109],
          [130, 169, 200],
          [200, 1863, 910],
          [320, 930, 545],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 1338,
          top: 128,
          width: 510,
          height: 695,
          borderRadius: 18,
          background: "rgba(11, 27, 46, 0.94)",
          border: "1.5px solid #4880b855",
          boxShadow: shadowDark,
          padding: "28px 28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: sky, marginBottom: 8 }}>
            实时边界状态 · FOCUS SCOPE
          </div>
          <div style={{ fontSize: 30, fontWeight: 650, color: "#f5f9ff", marginBottom: 22 }}>
            {scopeOpen ? (textbookOn ? "单轮能力已收口放行" : "显式打开教材权限") : "跨页选区构建上下文"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {policyRows.map((row) => (
              <div
                key={row.name}
                style={{
                  padding: "14px 16px",
                  borderRadius: 12,
                  background: row.ok ? "rgba(27, 138, 90, 0.16)" : "rgba(255,255,255,0.04)",
                  border: row.ok ? "1.5px solid #34d39977" : "1px solid rgba(162,209,255,0.16)",
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 650, color: "#eef6ff", marginBottom: 4 }}>
                  {row.name}
                </div>
                <div style={{ fontSize: 17, color: row.ok ? "#6ee7b7" : "#93b0cf", fontWeight: 600 }}>
                  {row.state}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: "16px 18px",
            borderRadius: 12,
            background: "#091829",
            border: "1px solid #3b74ad55",
            fontSize: 17,
            lineHeight: 1.55,
            color: "#b7d3ee",
          }}
        >
          <b style={{ color: "#ffffff" }}>Phase 8 对抗验证</b>：当上述开关关闭时，服务端拦截 <b style={{ color: sky }}>8/8</b> 次越权读取（0% 泄漏）；任务完成后重放同一请求返回 <b style={{ color: sky }}>HTTP 409</b>。
        </div>
      </div>

      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "选中第 27 + 28 页", active: f < 200, done: f >= 200 },
          { label: "查看默认最小权限", active: f >= 200 && f < 325, done: f >= 325 },
          { label: "仅本轮放行课程教材", active: f >= 325 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 3.2: Learning Agent Autonomous Reasoning & Tool Loop (1770..2340)
// ---------------------------------------------------------------------------
function AgentLoop({ f, duration }: any) {
  const stepIdx = f < 110 ? 0 : f < 220 ? 1 : f < 330 ? 2 : f < 440 ? 3 : 4;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  const traceSteps = [
    { tool: "Router · Slow Path", desc: "检测到多页/图表细节需求，启用原生工具与思维链回传" },
    { tool: "01 · view_page", desc: "读取第 28 页全图，建立 Dynamic View 全局布局" },
    { tool: "02 · view_region", desc: "按像素裁剪放大「第 2 步」：Sign In API → Security Component" },
    { tool: "03 · search_textbook", desc: "FTS5 检索「Messages」→ 命中《OOAD》第 33 页" },
    { tool: "04 · read_textbook & ResultGate", desc: "精读第 73 页对照接口语义，生成附带可点击引文的回答" },
  ];

  return (
    <Fill style={{ background: night, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="04 · Learning Agent 工具闭环"
        title="面对细节密集图表，Agent 先看全图、再放大局部、再查教材验证"
        subtitle="不再靠“盲猜文本”硬答"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[72, 128, 1236, 695]}
        states={[
          { at: 0, tex: "t-agent-ask" },
          { at: 85, tex: "t-trace-view", blend: 6 },
          { at: 215, tex: "t-trace-search", blend: 6 },
          { at: 335, tex: "t-trace", blend: 6 },
          { at: 435, tex: "t-answer", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [570, 960, 540, 1],
        ]}
        clicks={[[75, 1875, 1049]]}
        spotlights={[
          [115, 315, 700, 455, 185, 185, "amber"],
          [455, 555, 1407, 372, 506, 171, "emerald"],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 1338,
          top: 128,
          width: 510,
          height: 695,
          borderRadius: 18,
          background: "rgba(11, 27, 46, 0.94)",
          border: "1.5px solid #4880b855",
          boxShadow: shadowDark,
          padding: "26px 26px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: sky, marginBottom: 8 }}>
            AGENT TOOL TRACE · 思维与证据轨迹
          </div>
          <div style={{ fontSize: 28, fontWeight: 650, color: "#f5f9ff", marginBottom: 18 }}>
            为什么需要看图 + 查书闭环？
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {traceSteps.map((st, idx) => {
              const active = idx === stepIdx;
              const done = idx < stepIdx;
              return (
                <div
                  key={st.tool}
                  style={{
                    padding: "13px 16px",
                    borderRadius: 12,
                    background: active
                      ? "rgba(59, 130, 246, 0.22)"
                      : done
                        ? "rgba(27, 138, 90, 0.14)"
                        : "rgba(255,255,255,0.03)",
                    border: active
                      ? "1.5px solid #60a5fa"
                      : done
                        ? "1px solid #34d39955"
                        : "1px solid rgba(162,209,255,0.12)",
                  }}
                >
                  <div style={{ fontSize: 19, fontWeight: 650, color: active ? "#fff" : done ? "#6ee7b7" : "#9db6d2", marginBottom: 4 }}>
                    {done ? "✓ " : active ? "▸ " : "· "}
                    {st.tool}
                  </div>
                  <div style={{ fontSize: 16, lineHeight: 1.45, color: active ? "#dbeafe" : "#8faac7" }}>
                    {st.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ fontSize: 16, color: "#94b4d4", borderTop: "1px solid #2b4e7466", paddingTop: 14 }}>
          Cal-03 实测：仅喂纯文本静态上下文在图表页被迫拒答（30字）；引入页图+工具后精准定位 5 处组件与教材出处。
        </div>
      </div>

      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "1. 看第 28 页全图", active: stepIdx <= 1, done: stepIdx > 1 },
          { label: "2. 局部裁剪第 2 步", active: stepIdx === 2, done: stepIdx > 2 },
          { label: "3. FTS5 检教材并精读", active: stepIdx === 3, done: stepIdx > 3 },
          { label: "4. 带引文发布回答", active: stepIdx === 4 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 4: Evidence Grounding & ResultGate (2340..2940)
// ---------------------------------------------------------------------------
function EvidenceGate({ f, duration }: any) {
  const stage = f < 170 ? 0 : f < 360 ? 1 : 2;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);

  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        badge="05 · ResultGate 证据核验"
        title="每一条关键论断都能点回原页验证，拒绝无依据的流畅编造"
        subtitle="确定性规则边界 + 按需语义审查"
      />
      <ViewportStage
        f={f}
        duration={duration}
        box={[72, 128, 1236, 695]}
        states={[
          { at: 0, tex: "t-pair73" },
          { at: 140, tex: "t-book73", blend: 8 },
          { at: 265, tex: "t-quote", blend: 6 },
          { at: 410, tex: "t-verified", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [600, 960, 540, 1],
        ]}
        clicks={[
          [135, 1489, 682],
          [260, 1797, 1049],
          [405, 1224, 743],
        ]}
        spotlights={[[425, 580, 624, 268, 672, 543, "emerald"]]}
      />

      <div
        style={{
          position: "absolute",
          left: 1338,
          top: 128,
          width: 510,
          height: 695,
          borderRadius: 18,
          background: "#ffffff",
          border: "1.5px solid #cbd9e8",
          boxShadow: shadow,
          padding: "28px 28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: blue, marginBottom: 8 }}>
            RESULT GATE · 三道防线
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: ink, marginBottom: 20 }}>
            AI 说话前先过“核验关”
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                padding: "16px 18px",
                borderRadius: 12,
                background: stage === 0 ? "#eaf2fb" : "#f5f8fc",
                border: stage === 0 ? "1.5px solid #275b91" : "1px solid #dce6f1",
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 650, color: ink, marginBottom: 4 }}>
                1. 论断与出处一一对应
              </div>
              <div style={{ fontSize: 16, lineHeight: 1.5, color: inkMuted }}>
                点击右上角引文序号 [1]，直接跳转教材第 73 页定位原句。
              </div>
            </div>
            <div
              style={{
                padding: "16px 18px",
                borderRadius: 12,
                background: stage === 1 ? "#eaf2fb" : "#f5f8fc",
                border: stage === 1 ? "1.5px solid #275b91" : "1px solid #dce6f1",
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 650, color: ink, marginBottom: 4 }}>
                2. 确定性门控（0 误放行）
              </div>
              <div style={{ fontSize: 16, lineHeight: 1.5, color: inkMuted }}>
                校验引用必须落在当轮已授权且未截断页面内；无证据论断自动裁剪或降级为“保留陈述”。
              </div>
            </div>
            <div
              style={{
                padding: "16px 18px",
                borderRadius: 12,
                background: stage === 2 ? "#e8f5ee" : "#f5f8fc",
                border: stage === 2 ? "1.5px solid #1b8a5a" : "1px solid #dce6f1",
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 650, color: ink, marginBottom: 4 }}>
                3. 按需语义审查（semantic-review）
              </div>
              <div style={{ fontSize: 16, lineHeight: 1.5, color: inkMuted }}>
                识别跨语言否定矛盾（例如中文否定对抗英文原文 “is isolated”），耗费仅约 400 tokens。
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            padding: "16px 18px",
            borderRadius: 12,
            background: "#f0f5fa",
            border: "1px solid #c9d8e8",
            fontSize: 17,
            lineHeight: 1.5,
            color: ink,
          }}
        >
          <b>Cal-04 消融对比</b>：无门控误放行率 <b>100%</b> → <b>ResultGate 降至 0%</b>（准确率 <b>89.74%</b>，规则耗时 <b>0.06 ms</b>）。
        </div>
      </div>

      <BottomBar
        f={f}
        duration={duration}
        items={[
          { label: "点击引文 [1] 跳至教材第 73 页", active: stage === 0, done: stage > 0 },
          { label: "比对原文句子与认知标签", active: stage === 1, done: stage > 1 },
          { label: "ResultGate：有证据支持 · 按证据发布", active: stage === 2 },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 5.1: Formula OCR + Markdown/KaTeX Note (2940..3330)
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
          [390, 960, 540, 1],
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
// Act 5.2: Review Center & Cross-Course Calendar (3330..3600)
// ---------------------------------------------------------------------------
function ReviewPlan({ f, duration }: any) {
  const step = f < 90 ? 0 : f < 210 ? 1 : f < 350 ? 2 : 3;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  return (
    <Fill style={{ background: day, fontFamily: sans, opacity: fadeOut }}>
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
// Act 6.1: Independent 4-Option MCQ & Local Deterministic Grading (3600..4050)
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
          [450, 960, 540, 1],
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
// Act 6.2 (Climax): Wrong Answer -> Direct Jump Back to Slide 28 Step 5 (4050..4410)
// ---------------------------------------------------------------------------
function ErrorReturn({ f, duration }: any) {
  const onSlide = f >= 112;
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  return (
    <Fill style={{ background: deep, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="09 · 闭环高潮 · 错题回溯原页"
        title="点击错题出题来源，一键返回课件第 28 页第 5 步看懂“为什么是安全组件”"
        subtitle="学习 → 笔记 → 复习 → 自测 → 回到原页"
      />
      <ViewportStage
        f={f}
        duration={duration}
        dark
        box={[166, 114, 1588, 893]}
        states={[
          { at: 0, tex: "l-sources" },
          { at: 112, tex: "l-back", blend: 6 },
          { at: 255, tex: "l-return", blend: 8 },
        ]}
        cam={[
          [0, 960, 540, 1],
          [360, 960, 540, 1],
        ]}
        clicks={[[106, 747, 369]]}
        spotlights={[
          [20, 104, 636, 286, 260, 104, "amber"],
          [135, 245, 710, 465, 160, 175, "emerald"],
          [268, 348, 1408, 182, 496, 346, "emerald"],
        ]}
      />
      <BottomBar
        f={f}
        duration={duration}
        dark
        items={[
          { label: "定位错题出处笔记", active: !onSlide, done: onSlide },
          { label: "直达第 28 页第 5 步：安全组件签发令牌", active: onSlide },
          { label: "完整学习闭环达成", done: onSlide },
        ]}
      />
    </Fill>
  );
}

// ---------------------------------------------------------------------------
// Act 7.1: Phase 8 Architecture & Calibration Proof (4410..4710)
// ---------------------------------------------------------------------------
function ArchitectureProof({ f, duration }: any) {
  const fadeOut = 1 - ease(f, duration - 18, duration - 2);
  const cards = [
    {
      tag: "CAL-01 · 混合词法检索",
      metric: "0.8792 Recall@5",
      detail: "p95 仅 0.77 ms · 同语言 93.75% Hit@5，免打包百 MB 向量库；跨语言由 Agent 第 2 轮改写直查",
      color: sky,
    },
    {
      tag: "CAL-02 · 单轮边界防线",
      metric: "0% 越权泄漏",
      detail: "8/8 越权读取全部拦截，单轮任务完毕重放返回 HTTP 409，页范围支持至 10,000 页",
      color: "#6ee7b7",
    },
    {
      tag: "CAL-03/04 · Agent + ResultGate",
      metric: "误放行 100% → 0%",
      detail: "多页工具与推理链真实模型跑通，按需语义审查以 ~400 tokens 修补中文否定盲区",
      color: "#93c5fd",
    },
    {
      tag: "CAL-05/06 · 自测与迁移可靠性",
      metric: "1,800 页导出 40 ms",
      detail: "本地单选判分 4–8 ms · 21 步数据库幂等迁移 · ZIP 迁移严格剥离 API 密钥",
      color: "#fcd34d",
    },
  ];

  const previews = [
    { name: "h-model", label: "自配模型 · DeepSeek V4.1 Flash" },
    { name: "h-backup", label: "无密钥 ZIP 备份迁移" },
    { name: "h-dark", label: "日夜自适应原生深色模式" },
  ];

  return (
    <Fill style={{ background: deep, fontFamily: sans, opacity: fadeOut }}>
      <StageHeader
        f={f}
        duration={duration}
        dark
        badge="10 · 设计校准与本地优先实证"
        title="每一项工程取舍，都经受六大类量化实验与隔离实测检验"
        subtitle="Phase 8 校准数据集 · 离线 + 真实模型实测"
      />

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          top: 138,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
        }}
      >
        {cards.map((c, idx) => {
          const p = out(f, 10 + idx * 14, 42 + idx * 14);
          return (
            <div
              key={c.tag}
              style={{
                padding: "26px 30px",
                borderRadius: 18,
                background: "rgba(13, 30, 50, 0.92)",
                border: "1.5px solid #3c6fa355",
                boxShadow: shadowDark,
                opacity: p,
                transform: `translateY(${(1 - p) * 24}px)`,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 650, color: c.color, marginBottom: 8 }}>
                {c.tag}
              </div>
              <div style={{ fontSize: 42, fontWeight: 700, color: "#ffffff", letterSpacing: "-0.03em", marginBottom: 10 }}>
                {c.metric}
              </div>
              <div style={{ fontSize: 20, lineHeight: 1.5, color: "#b6cee6" }}>{c.detail}</div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 42,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 24,
        }}
      >
        {previews.map((pr, idx) => {
          const p = out(f, 70 + idx * 16, 108 + idx * 16);
          return (
            <div
              key={pr.name}
              style={{
                height: 290,
                borderRadius: 16,
                overflow: "hidden",
                position: "relative",
                border: "1px solid #4880b855",
                boxShadow: shadowDark,
                opacity: p,
                transform: `translateY(${(1 - p) * 22}px)`,
              }}
            >
              <Pic name={pr.name} style={{ width: 570, left: -8, top: 0 }} />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: "12px 18px",
                  background: "linear-gradient(180deg, transparent, rgba(6,15,26,0.94) 45%)",
                  color: "#eef6ff",
                  fontSize: 19,
                  fontWeight: 650,
                }}
              >
                {pr.label}
              </div>
            </div>
          );
        })}
      </div>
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
  friction: Friction,
  home_enter: HomeEnter,
  page_thread: PageThread,
  multi_plane: MultiPlane,
  joint_scope: JointScope,
  agent_loop: AgentLoop,
  evidence_gate: EvidenceGate,
  formula_note: FormulaNote,
  review_plan: ReviewPlan,
  mcq_test: McqTest,
  error_return: ErrorReturn,
  architecture_proof: ArchitectureProof,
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
