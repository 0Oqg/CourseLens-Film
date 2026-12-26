import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame } from "remotion";
import { Shot } from "./Scenes";
import { ease } from "./optics";
import shots from "./timeline.json";
import foley from "./foley.json";

export const TOTAL = shots.at(-1)!.from + shots.at(-1)!.duration;
export const SHOTS: Record<string, (typeof shots)[number]> = Object.fromEntries(
  shots.map((a) => [a.id, a]),
);

export const scenes = shots.map(({ id, from, duration, copy, act }, i) => ({
  id,
  from,
  duration,
  act,
  label: String(i + 1).padStart(2, "0") + "  " + copy,
  component: Shot,
  props: { id, duration },
  durationProp: "duration",
  cardId: "film-" + id,
  cardName: copy,
  schema: [],
}));

export const titles: any[] = [];

function Veil({ duration, color }: any) {
  const f = useCurrentFrame();
  const t = f / (duration / 2);
  return (
    <AbsoluteFill
      style={{
        background: color,
        opacity: ease(t, 0, 1) * (1 - ease(t, 1, 2)),
      }}
    />
  );
}

const veilSpecs: [string, number, string][] = [
  ["home_enter", 20, "#f6f7f9"],
  ["page_thread", 18, "#091829"],
  ["joint_scope", 18, "#091829"],
  ["evidence_gate", 22, "#f6f7f9"],
  ["mcq_test", 18, "#f6f7f9"],
  ["error_return", 20, "#081321"],
  ["architecture_proof", 18, "#081321"],
  ["brand", 22, "#060f1a"],
];

export const veils = veilSpecs.map(([key, duration, color]) => ({
  id: "veil-" + key,
  label: "转场呼吸",
  from: SHOTS[key].from - Math.round(duration / 2),
  duration,
  props: { color },
  durationProp: "duration",
  component: Veil,
  cardId: "veil",
  schema: [],
}));

const OFFSET = 1.28;
const trim: Record<keyof typeof foley, number> = {
  click: 2.5,
  click2: 1.4,
  air: 2.8,
  keys: 2.3,
  paper: 3.1,
  page: 1.65,
  pencil: 1.5,
  rise: 1.65,
  hit: 1.32,
  glass: 1.85,
};

export const SFX: any[] = [];
function cue(shot: string, at: number, kind: keyof typeof foley, volume: number, label: string) {
  const a = foley[kind];
  const s = SHOTS[shot];
  if (!s) return;
  SFX.push({
    from: Math.max(0, Math.round(s.from + at - a.peak - OFFSET)),
    duration: a.duration,
    src: "audio/foley/" + kind + ".wav",
    volume: +(volume * trim[kind]).toFixed(4),
    label,
    shot,
    at,
  });
}

const sfxEvents: [string, number, keyof typeof foley, number, string][] = [
  ["friction", 155, "air", 0.08, "片段归位"],
  ["home_enter", 150, "click", 0.21, "打开课程"],
  ["home_enter", 165, "paper", 0.14, "三栏展开"],
  ["page_thread", 15, "keys", 0.2, "页内提问"],
  ["page_thread", 44, "click2", 0.19, "发送提问"],
  ["page_thread", 128, "click", 0.19, "切换第28页"],
  ["page_thread", 244, "page", 0.16, "并排展开教材"],
  ["multi_plane", 52, "rise", 0.075, "图解展开"],
  ["joint_scope", 60, "click", 0.19, "进入多选"],
  ["joint_scope", 130, "click2", 0.19, "联合第27-28页"],
  ["joint_scope", 200, "click", 0.2, "打开权限面板"],
  ["joint_scope", 320, "click2", 0.21, "本轮放行教材"],
  ["agent_loop", 75, "click", 0.2, "发送Agent请求"],
  ["agent_loop", 135, "air", 0.09, "局部放大"],
  ["agent_loop", 225, "page", 0.14, "检索教材"],
  ["agent_loop", 435, "glass", 0.07, "回答生成"],
  ["evidence_gate", 135, "click2", 0.2, "点击引文"],
  ["evidence_gate", 260, "click", 0.18, "展开原文比对"],
  ["evidence_gate", 405, "glass", 0.085, "核验通过"],
  ["formula_note", 18, "pencil", 0.15, "框选公式"],
  ["formula_note", 100, "click", 0.19, "识别LaTeX"],
  ["formula_note", 260, "paper", 0.13, "渲染KaTeX笔记"],
  ["formula_note", 370, "click2", 0.19, "保存到课程笔记"],
  ["review_plan", 78, "click2", 0.19, "从笔记卡片加入复习"],
  ["review_plan", 195, "click", 0.18, "确认复习日期"],
  ["review_plan", 338, "page", 0.13, "复习中心同步"],
  ["mcq_test", 96, "click", 0.19, "选中笔记自测"],
  ["mcq_test", 210, "click2", 0.19, "开始自测"],
  ["mcq_test", 298, "click2", 0.19, "作答第1题"],
  ["mcq_test", 378, "click", 0.19, "作答第2题"],
  ["mcq_test", 452, "hit", 0.08, "交卷本地判分"],
  ["error_return", 106, "click2", 0.21, "错题跳回原页"],
  ["error_return", 118, "paper", 0.14, "定位第28页第5步"],
  ["architecture_proof", 24, "air", 0.09, "实证面板展开"],
  ["brand", 26, "rise", 0.15, "标志前奏"],
  ["brand", 42, "hit", 0.2, "定格落点"],
  ["brand", 115, "glass", 0.08, "标语亮起"],
];

for (const [shot, at, kind, vol, label] of sfxEvents) {
  cue(shot, at, kind, vol, label);
}

export const BGM = [
  {
    from: 0,
    duration: TOTAL,
    src: "audio/score.wav",
    volume: 0.96,
    label: "留一个问题 · Phase 8",
  },
];

export function Film({ bgm = true }: { bgm?: boolean }) {
  return (
    <AbsoluteFill style={{ background: "#060f1a" }}>
      {[...scenes, ...titles, ...veils].map(
        ({ id, from, duration, label, component: C, props }: any) => (
          <Sequence key={id} from={from} name={label} durationInFrames={duration}>
            <C {...props} duration={duration} />
          </Sequence>
        ),
      )}
      {[...SFX, ...(bgm ? BGM : [])].map(
        ({ from, duration, src, volume, label }, i) => (
          <Sequence from={from} durationInFrames={duration} key={i} name={label}>
            <Audio src={staticFile(src)} volume={volume} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
}
