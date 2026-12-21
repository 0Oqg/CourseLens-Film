// Editorial timing & direction metadata for the 7-act, 165s Phase 8 Narrative Film.
import shots from "./timeline.json";

export interface ActInfo {
  act: number;
  name: string;
  theme: "dark" | "light";
}

export const ACTS: Record<number, ActInfo> = {
  1: { act: 1, name: "学习困境与工作台", theme: "dark" },
  2: { act: 2, name: "PageThread 与双栏对照", theme: "dark" },
  3: { act: 3, name: "FocusScope 与 Learning Agent", theme: "dark" },
  4: { act: 4, name: "证据定位与 ResultGate", theme: "light" },
  5: { act: 5, name: "公式识别与复习统筹", theme: "light" },
  6: { act: 6, name: "独立自测与错题闭环", theme: "light" },
  7: { act: 7, name: "架构实证与品牌收尾", theme: "dark" },
};

export const TIMELINE = shots;
export const films: Record<string, any> = Object.fromEntries(
  shots.map((s) => [s.id, { ...s, dark: ACTS[s.act]?.theme === "dark" }]),
);
