import React from "react";
import { registerRoot, Composition } from "remotion";
import { Film, TOTAL } from "./Film";
registerRoot(() =>
  React.createElement(Composition as any, {
    id: "CourseLens",
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: TOTAL,
    component: Film,
    defaultProps: { bgm: true },
  }),
);
