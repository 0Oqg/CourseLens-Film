import React from "react";
import {
  AbsoluteFill,
  Sequence,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Shot, hero } from "./Scenes";
import { Copy, day, ease, ink, night } from "./optics";
import { captions, films } from "./direction";
import shots from "./timeline.json";
import foley from "./foley.json";
export const TOTAL = shots.at(-1)!.from + shots.at(-1)!.duration;
export const SHOTS = Object.fromEntries(shots.map((a) => [a.id, a]));
const type = [
  { type: "textarea", key: "text", label: "文案", default: "" },
  { type: "color", key: "color", label: "文字", default: ink },
  { type: "color", key: "accent", label: "强调色", default: "#275b91" },
  { type: "number", key: "size", label: "字号", min: 24, max: 190, step: 1 },
  {
    type: "number",
    key: "x",
    label: "横向位置",
    min: -500,
    max: 1900,
    step: 1,
  },
  { type: "number", key: "y", label: "纵向位置", min: 0, max: 1060, step: 1 },
];
export const scenes = shots.map(({ id, from, duration, copy, act }, i) => ({
  id,
  from,
  duration,
  label: String(i + 1).padStart(2, "0") + "  " + (copy || "工作台合影"),
  component: Shot,
  props: { id, ...hero[id] },
  durationProp: "duration",
  cardId: "film-" + id,
  cardName: copy || "工作台合影",
  schema: hero[id] && id !== "gather" ? type : [],
}));
export const titles = captions.map(({ id, ...args }) => ({
  id: "caption-" + id,
  from: SHOTS[id].from,
  duration: SHOTS[id].duration,
  component: Copy,
  label: args.text.replaceAll("*", "").replaceAll("\n", ""),
  props: { ...args, scene: id },
  schema: type,
  cardId: "film-words",
  cardName: "旁题",
  durationProp: "duration",
}));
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
export const veils = [
  "ask",
  "memory",
  "branch",
  "agent",
  "context",
  "review",
  "think",
  "read",
  "extract",
  "request",
  "quiz",
  "home",
  "gather",
  "brand",
].map((key, i) => {
  const duration =
    key === "review"
      ? 66
      : key === "think"
        ? 38
        : ["read", "home", "gather"].includes(key)
          ? 26
          : 16;
  const color = [
    "review",
    "think",
    "read",
    "extract",
    "request",
    "quiz",
    "home",
  ].includes(key)
    ? "#f6f7f9"
    : "#0a1b2d";
  return {
    id: "veil-" + key,
    label: "光影过渡",
    from: SHOTS[key].from - duration / 2,
    duration,
    props: { color },
    durationProp: "duration",
    component: Veil,
    cardId: "veil",
    schema: [{ type: "color", key: "color", label: "颜色", default: color }],
  };
});
// 48 kHz AAC output latency measured at 2048 samples. Wave peak offsets are in foley.json.
const OFFSET = 1.28;
const trim: Record<keyof typeof foley, number> = {
  click: 2.65,
  click2: 1.4,
  air: 3.05,
  keys: 2.55,
  paper: 3.45,
  page: 1.7,
  pencil: 1.55,
  rise: 1.65,
  hit: 1.36,
  glass: 1.9,
};
export const SFX: any[] = [];
let i = 0;
function cue(
  shot: string,
  at: number,
  kind: keyof typeof foley,
  volume: number,
  label: string,
) {
  const a = foley[kind];
  SFX.push({
    from: Math.round(SHOTS[shot].from + at - a.peak - OFFSET),
    duration: a.duration,
    src: "audio/foley/" + kind + ".wav",
    volume: +(volume * (shot === "review" ? 1 : trim[kind])).toFixed(4),
    label,
    shot,
    at,
  });
}
for (const [id, conf] of Object.entries<any>(films))
  for (const [t] of conf.click || [])
    cue(
      id,
      t,
      i++ % 2 ? "click2" : "click",
      i % 3 === 1 ? 0.22 : 0.185,
      "轻触",
    );
for (const [shot, t, kind, v, label] of [
  ["open", 54, "paper", 0.16, "纸面抬起"],
  ["open", 144, "air", 0.08, "推进"],
  ["ask", 40, "keys", 0.22, "输入问题"],
  ["switch", 54, "click", 0.22, "下一页"],
  ["switch", 66, "page", 0.15, "第二张图"],
  ["switch", 178, "click2", 0.18, "上一页"],
  ["switch", 190, "paper", 0.16, "回到原页"],
  ["memory", 58, "rise", 0.075, "滑轨加速"],
  ["memory", 134, "hit", 0.068, "讨论与页面归位"],
  ["joint", 218, "air", 0.13, "回答落定"],
  ["agent", 69, "air", 0.09, "局部图放大"],
  ["evidence", 68, "paper", 0.145, "同课讲义"],
  ["review", 154, "pencil", 0.29, "学习者划线"],
  ["loop", 42, "air", 0.1, "学习到笔记"],
  ["loop", 140, "paper", 0.11, "连成闭环"],
  ["read", 139, "page", 0.18, "回到原图"],
  ["request", 23, "keys", 0.25, "笔记指令"],
  ["request", 211, "air", 0.12, "草稿"],
  ["edit", 89, "keys", 0.18, "补写理解"],
  ["extract", 39, "pencil", 0.145, "圈定正文"],
  ["extract", 169, "pencil", 0.122, "圈定等式"],
  ["save", 352, "paper", 0.105, "保存笔记"],
  ["calendar", 215, "air", 0.11, "复习笔记"],
  ["answer", 195, "paper", 0.1, "下移题面"],
  ["grade", 78, "hit", 0.056, "成绩揭晓"],
  ["return", 99, "air", 0.15, "定位安全组件"],
  ["home", 136, "paper", 0.08, "继续阅读"],
  ["models", 140, "click2", 0.185, "切换设置"],
  ["theme", 141, "air", 0.17, "夜间工作台"],
  ["gather", 43, "paper", 0.125, "学习记录汇聚"],
  ["gather", 134, "hit", 0.1, "落位"],
  ["brand", 28, "rise", 0.15, "标志前奏"],
  ["brand", 37, "hit", 0.205, "收束落点"],
  ["brand", 97, "glass", 0.079, "标语亮起"],
] as any[])
  cue(shot, t, kind, v, label);
export const BGM = [
  {
    from: 0,
    duration: TOTAL,
    src: "audio/score.wav",
    volume: 0.96,
    label: "留一个问题",
  },
];
export function Film({ bgm = true }: { bgm?: boolean }) {
  return (
    <AbsoluteFill style={{ background: "#081320" }}>
      {[...scenes, ...titles, ...veils].map(
        ({ id, from, duration, label, component: C, props }: any) => (
          <Sequence
            key={id}
            from={from}
            name={label}
            durationInFrames={duration}
          >
            <C {...props} duration={duration} />
          </Sequence>
        ),
      )}
      {[...SFX, ...(bgm ? BGM : [])].map(
        ({ from, duration, src, volume, label }, i) => (
          <Sequence
            from={from}
            durationInFrames={duration}
            key={i}
            name={label}
          >
            <Audio src={staticFile(src)} volume={volume} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
}
