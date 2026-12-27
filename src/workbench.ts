import { TOTAL, Film, scenes, titles, veils, SFX, BGM } from "./Film";
import { createElement } from "react";
// Library tiles receive only schema defaults. Supply the original scene and its
// parameters as well, so a tile can be previewed or inserted on an empty track.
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
    schema: unit.schema.map((field: any) => ({
      ...field,
      default: unit.props[field.key] ?? field.default,
    })),
  };
}
export const WORKBENCH = {
  name: "CourseLens · 一次登录，两张图",
  width: 1920,
  height: 1080,
  fps: 30,
  total: TOTAL,
  background: "#081320",
  shots: scenes.map(preset),
  captions: titles.map(preset),
  transitions: veils.map(preset),
  sfx: SFX,
  bgm: BGM,
  original: Film,
  order: ["transitions", "captions", "overlays"],
};
