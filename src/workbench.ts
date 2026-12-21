import { TOTAL, Film, scenes, titles, veils, SFX, BGM } from "./Film";
import { createElement } from "react";

function preset(unit: any) {
  const Preview = (overrides: any) =>
    createElement(unit.component, {
      duration: unit.duration,
      ...unit.props,
      ...overrides,
    });
  Preview.displayName = "CourseLens_" + unit.id;
  return {
    ...unit,
    component: Preview,
    schema: [],
  };
}

export const WORKBENCH = {
  name: "CourseLens · 从读懂这一页，到掌握整门课（Phase 8 叙事版）",
  width: 1920,
  height: 1080,
  fps: 30,
  total: TOTAL,
  background: "#060f1a",
  shots: scenes.map(preset),
  captions: titles.map(preset),
  transitions: veils.map(preset),
  sfx: SFX,
  bgm: BGM,
  original: Film,
  order: ["transitions", "captions", "overlays"],
};
