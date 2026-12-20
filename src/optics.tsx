import React, { useState } from "react";
import {
  AbsoluteFill as Fill,
  Img,
  staticFile,
  useCurrentFrame,
  delayRender,
  continueRender,
  cancelRender,
  Easing,
} from "remotion";
import { PageCam } from "./PageCam";
export const night =
  "radial-gradient(ellipse 78% 120% at 87% 91%,#315f87 0%,#142f4c 42%,#0b1c30 75%,#081320 100%)";
export const day =
  "radial-gradient(ellipse 88% 128% at 16% 9%,#ffffff 2%,#f6f7f9 57%,#e0ebf6 100%)";
export const deep =
  "radial-gradient(ellipse 72% 102% at 50% 125%,#315e8e,#112d48 45%,#081321 82%)";
export const ink = "#172839",
  blue = "#275b91",
  sky = "#a2d1ff";
export const sans = 'LensLatin,LensSans,"Microsoft YaHei",sans-serif',
  serif = 'LensSerif,"Noto Serif SC",serif';
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (f: number, a: number, b: number) =>
  clamp((f - a) / (b - a));
export const smooth = (p: number) => p * p * (3 - 2 * p);
export const ease = (f: number, a: number, b: number) => smooth(seg(f, a, b));
export const out = (f: number, a: number, b: number) =>
  1 - (1 - seg(f, a, b)) ** 5;
export const mix = (x: number, y: number, p: number) => x + (y - x) * p;
export const tex = (name: string) => "textures/" + name + ".png";
export const shadow =
  "0 34px 85px -22px #09234240, 0 6px 12px -4px #15365b14, 0 0 0 1px #284e6d12";
export const shadowDark =
  "0 56px 95px -24px #030b19a8, 0 8px 19px #06182955,0 0 0 1px #e5f1ff33";
export const Pic = ({ name, style, ...rest }: any) => (
  <Img
    src={staticFile(tex(name))}
    style={{ position: "absolute", display: "block", ...style }}
    {...rest}
  />
);
let ready: Promise<any> | undefined;
export function Fonts() {
  useState(() => {
    if (typeof document === "undefined") return null;
    const id = delayRender("本地字体");
    ready ??= Promise.all(
      [
        ["LensSans", "Sans", "U+2000-FFFF"],
        ["LensSerif", "Serif", "U+0000-FFFF"],
        ["LensLatin", "inter", "U+0000-00FF"],
      ].map(async ([n, file, unicodeRange]) => {
        let face = new FontFace(
          n,
          "url(" + staticFile("fonts/" + file + ".woff2") + ")",
          { unicodeRange, weight: file === "inter" ? "100 900" : "100 900" },
        );
        await face.load();
        document.fonts.add(face);
      }),
    );
    ready.then(() => continueRender(id)).catch(cancelRender);
    return id;
  });
  return null;
}
export const Mark = ({ size = 95, color = sky, style }: any) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <path d="M3 9l9-5 9 5-9 5-9-5zm2 4 7 4 7-4M5 17l7 4 7-4" />
  </svg>
);
export const Pointer = ({ f, x, y, drag }: any) => {
  let p = ease(f, -26, -1),
    k = seg(f, 0, 19);
  if (f < -30 || f > 29) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x + (1 - p) * 47,
        top: y + (1 - p) * 32 - 12 * Math.sin(p * Math.PI),
        opacity: ease(f, -30, -19) * (1 - ease(f, 12, 28)),
        pointerEvents: "none",
      }}
    >
      {f >= 0 && (
        <div
          style={{
            position: "absolute",
            left: -17,
            top: -17,
            width: 34,
            height: 34,
            borderRadius: "100%",
            border: "1.6px solid #267edf",
            background: "#4497ef2b",
            transform: "scale(" + (0.38 + 1.37 * k) + ")",
            opacity: 1 - k,
          }}
        />
      )}
      <svg
        width="18"
        height="24"
        viewBox="0 0 22 29"
        style={{
          position: "absolute",
          left: -2,
          top: -2,
          filter: "drop-shadow(0 1.3px 1.6px #08234269)",
          transformOrigin: "2px 2px",
          transform:
            "scale(" + (1 - 0.16 * Math.sin(seg(f, -4, 6) * Math.PI)) + ")",
        }}
      >
        <path
          d="M2 2L2.8 23.8L8.5 18.8L12.6 27.1L17.2 24.9L13 16.7L20.6 15.7Z"
          stroke="white"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="#0c1b31"
        />
      </svg>
    </div>
  );
};
// Camera keys are CSS coordinates in the original 1920 x 1080 capture. The PageCam
// scene is clipped by a variable physical aperture while its optical centre is fixed.
export const panel = (x: number, y: number, w: number, h: number) => [
  x,
  y,
  w,
  h,
];
export const Frame = ({ s, f }: any) => {
  const [x, y, w, h] = s.box;
  const intro = out(f, 0, 39);
  const steps = s.states;
  let j = steps.findLastIndex((v: any) => v[0] <= f);
  j = Math.max(j, 0);
  const [at, name, blend = 7] = steps[j];
  const dissolve = j > 0 ? ease(f, at, at + blend) : 1;
  const keys = s.cam.map(([frame, cx, cy, zoom, rotY, rotX]: number[]) => ({
    frame,
    cx,
    cy,
    zoom,
    ...(rotY != null ? { rotY, rotX: rotX || 0, persp: 2300 } : {}),
  }));
  const onGlass = s.edge === 0;
  const pos: any = {
    position: "absolute",
    left: x,
    top: y,
    width: w,
    height: h,
    borderRadius: onGlass ? 0 : s.edge || 22,
    overflow: "hidden",
    boxShadow: onGlass ? "none" : s.dark ? shadowDark : shadow,
    background: s.bg || "#f6f7f9",
    transformOrigin: "50% 50%",
    transform:
      "perspective(3800px) translateY(" +
      (1 - intro) * (s.dy ?? 38) +
      "px) rotateY(" +
      (s.tilt || 0) * (1 - intro) +
      "deg) scale(" +
      (1 - (s.shrink ?? 0.018) * (1 - intro)) +
      ")",
  };
  return (
    <div style={pos}>
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          top: (h - 1080) / 2,
          left: (w - 1920) / 2,
        }}
      >
        {dissolve < 1 && (
          <PageCam
            frame={at - 1}
            src={tex(steps[j - 1][1])}
            pageH={1080}
            keys={keys}
            ease={Easing.bezier(0.42, 0, 0.24, 1)}
          />
        )}
        <div style={{ position: "absolute", inset: 0, opacity: dissolve }}>
          <PageCam
            frame={f}
            src={tex(name)}
            pageH={1080}
            keys={keys}
            ease={Easing.bezier(0.42, 0, 0.24, 1)}
          >
            {(s.click || []).map(([t, a, b]: number[], i: number) => (
              <Pointer key={i} f={f - t} x={a} y={b} />
            ))}
            {(s.type || []).map(
              ([start, end, a, b, len, chars]: number[], i: number) => {
                if (f < start || f >= end + 8) return null;
                let p = Math.floor(seg(f, start, end) * chars) / chars;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: a + len * p,
                      top: b,
                      width: len * (1 - p) + 2,
                      height: 20,
                      background: "white",
                      borderLeft: "1.15px solid #305f91",
                    }}
                  />
                );
              },
            )}
            {(s.drag || []).map(
              ([a, b, xx, yy, ww, hh]: number[], i: number) => {
                let k = ease(f, a, b);
                if (f < a || f >= b + 2) return null;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: xx,
                      top: yy,
                      width: ww * k,
                      height: hh * k,
                      border: "1.7px solid #2768a8",
                      background: "#4488da2c",
                      boxShadow: "0 0 0 1px #fff9",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        right: -3,
                        bottom: -3,
                        width: 6,
                        height: 6,
                        borderRadius: 4,
                        background: "white",
                        border: "1px solid #275b91",
                      }}
                    />
                  </div>
                );
              },
            )}
            {(s.focus || []).map(
              ([a, b, xx, yy, ww, hh]: number[], i: number) => {
                if (f < a || f > b) return null;
                let p = ease(f, a, a + 11) * (1 - ease(f, b - 10, b));
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: xx,
                      top: yy,
                      width: ww,
                      height: hh,
                      opacity: p,
                      borderRadius: 6,
                      outline: "1.8px solid #417ec1",
                      boxShadow: "0 0 0 2000px #10243932",
                    }}
                  />
                );
              },
            )}
          </PageCam>
        </div>
      </div>
    </div>
  );
};
export function Copy({
  text = "",
  x = 0,
  y = 0,
  size = 74,
  color = ink,
  accent = blue,
  align = "left",
  scene = "",
  width = 1850,
  duration = 200,
  delay = 0,
}: any) {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  return (
    <div
      style={{
        fontFamily: sans,
        fontWeight: 620,
        position: "absolute",
        left: x,
        top: y,
        width,
        fontSize: size,
        letterSpacing: "-.038em",
        lineHeight: 1.35,
        color,
        textAlign: align,
        opacity:
          (1 - ease(f, duration - 19, duration - 3)) *
          (scene === "agent" ? 1 - ease(f, 47, 58) + ease(f, 156, 167) : 1),
      }}
    >
      <Fonts />
      {lines.map((t: string, i: number) => {
        const k = out(f, delay + 5 * i, delay + 5 * i + 33);
        return (
          <div
            key={i}
            style={{
              whiteSpace: "pre",
              transform: "translateY(" + (1 - k) * 32 + "px)",
              opacity: k,
            }}
          >
            {t.split("*").map((q, j) => (
              <span key={j} style={{ color: j % 2 ? accent : color }}>
                {q}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
