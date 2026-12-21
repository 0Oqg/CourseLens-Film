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
  "radial-gradient(ellipse 78% 120% at 87% 91%,#274d70 0%,#10263e 42%,#091829 75%,#060f1a 100%)";
export const day =
  "radial-gradient(ellipse 88% 128% at 16% 9%,#ffffff 2%,#f6f7f9 57%,#e0ebf6 100%)";
export const deep =
  "radial-gradient(ellipse 72% 102% at 50% 125%,#28517d,#0e243b 45%,#060f1a 82%)";
export const ink = "#162637",
  inkMuted = "#49627a",
  blue = "#275b91",
  sky = "#9bd0ff",
  emerald = "#1b8a5a",
  amber = "#c97a16",
  coral = "#c94444";

export const sans =
  'LensLatin,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",LensSans,sans-serif';
export const serif =
  'LensLatin,"Songti SC","STSong","Noto Serif SC",LensSerif,serif';

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const smooth = (p: number) => p * p * (3 - 2 * p);
export const ease = (f: number, a: number, b: number) => smooth(seg(f, a, b));
export const out = (f: number, a: number, b: number) => 1 - (1 - seg(f, a, b)) ** 5;
export const mix = (x: number, y: number, p: number) => x + (y - x) * p;
export const tex = (name: string) => "textures/" + name + ".png";

export const shadow =
  "0 30px 76px -22px #09234236, 0 6px 14px -4px #15365b14, 0 0 0 1px #284e6d18";
export const shadowDark =
  "0 44px 88px -24px #020814b8, 0 8px 20px #06182966, 0 0 0 1px #d9ecff2e";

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
        const face = new FontFace(
          n,
          "url(" + staticFile("fonts/" + file + ".woff2") + ")",
          { unicodeRange, weight: "100 900" },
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

export const Pointer = ({ f, x, y }: any) => {
  const p = ease(f, -22, -1);
  const k = seg(f, 0, 18);
  if (f < -26 || f > 26) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x + (1 - p) * 42,
        top: y + (1 - p) * 28 - 10 * Math.sin(p * Math.PI),
        opacity: ease(f, -26, -15) * (1 - ease(f, 12, 26)),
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
            border: "1.8px solid #267edf",
            background: "#4497ef33",
            transform: "scale(" + (0.4 + 1.45 * k) + ")",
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
          filter: "drop-shadow(0 1.5px 2px #0823426e)",
          transformOrigin: "2px 2px",
          transform: "scale(" + (1 - 0.16 * Math.sin(seg(f, -4, 6) * Math.PI)) + ")",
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

export const StageHeader: React.FC<{
  f: number;
  duration: number;
  badge: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}> = ({ f, duration, badge, title, subtitle, dark = false }) => {
  const enter = out(f, 2, 28);
  const exit = 1 - ease(f, duration - 16, duration - 2);
  const op = enter * exit;
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        opacity: op,
        transform: `translateY(${(1 - enter) * 18}px)`,
        fontFamily: sans,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0 }}>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            background: dark ? "#1a3c61" : "#e3eef9",
            color: dark ? "#bfe0ff" : blue,
            border: dark ? "1px solid #4880b855" : "1px solid #275b912b",
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 650,
            letterSpacing: "-0.025em",
            color: dark ? "#f5f9ff" : ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </div>
      </div>
      {subtitle && (
        <div
          style={{
            fontSize: 20,
            fontWeight: 500,
            color: dark ? "#93b7dc" : inkMuted,
            whiteSpace: "nowrap",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

export const BottomBar: React.FC<{
  f: number;
  duration: number;
  dark?: boolean;
  items: { label: string; active?: boolean; done?: boolean }[];
}> = ({ f, duration, dark = false, items }) => {
  const op = out(f, 8, 30) * (1 - ease(f, duration - 16, duration - 2));
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 24,
        height: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        opacity: op,
        fontFamily: sans,
      }}
    >
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          <div
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              fontSize: 18,
              fontWeight: item.active ? 650 : 500,
              background: item.active
                ? dark
                  ? "#2b6cb0"
                  : blue
                : item.done
                  ? dark
                    ? "#143554"
                    : "#e8f2ec"
                  : dark
                    ? "#102136"
                    : "#edf2f7",
              color: item.active
                ? "#ffffff"
                : item.done
                  ? dark
                    ? "#9be7c4"
                    : emerald
                  : dark
                    ? "#8aa8c8"
                    : inkMuted,
              border: item.active
                ? "1px solid #8ec5ff88"
                : dark
                  ? "1px solid #2a496966"
                  : "1px solid #cdd8e4",
            }}
          >
            {item.label}
          </div>
          {idx < items.length - 1 && (
            <span style={{ color: dark ? "#4a6c90" : "#9db1c7", fontSize: 18 }}>
              →
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export interface StageState {
  at: number;
  tex: string;
  blend?: number;
}

export const ViewportStage: React.FC<{
  f: number;
  duration: number;
  box: [number, number, number, number];
  states: StageState[];
  cam?: [number, number, number, number][];
  clicks?: [number, number, number][];
  spotlights?: [number, number, number, number, number, number, string?][];
  drags?: [number, number, number, number, number, number][];
  types?: [number, number, number, number, number, number][];
  dark?: boolean;
}> = ({
  f,
  box: [x, y, w, h],
  states,
  cam = [[0, 960, 540, 1]],
  clicks = [],
  spotlights = [],
  drags = [],
  types = [],
  dark = false,
}) => {
  const intro = out(f, 0, 24);
  let j = states.findLastIndex((v) => v.at <= f);
  j = Math.max(j, 0);
  const cur = states[j];
  const blend = cur.blend ?? 8;
  const dissolve = j > 0 ? ease(f, cur.at, cur.at + blend) : 1;
  const scaleToBox = w / 1920;

  // Map box-relative camera using 1920x1080 natural coordinate space scaled uniformly into box
  const keys = cam.map(([frame, cx, cy, z]) => ({
    frame,
    cx,
    cy,
    zoom: z * scaleToBox,
  }));

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: dark ? shadowDark : shadow,
        background: "#ffffff",
        transform: `translateY(${(1 - intro) * 20}px) scale(${0.985 + 0.015 * intro})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          top: (h - 1080) / 2,
          left: (w - 1920) / 2,
        }}
      >
        {dissolve < 1 && j > 0 && (
          <PageCam
            frame={cur.at - 1}
            src={tex(states[j - 1].tex)}
            pageH={1080}
            keys={keys}
            ease={Easing.bezier(0.42, 0, 0.24, 1)}
          />
        )}
        <div style={{ position: "absolute", inset: 0, opacity: dissolve }}>
          <PageCam
            frame={f}
            src={tex(cur.tex)}
            pageH={1080}
            keys={keys}
            ease={Easing.bezier(0.42, 0, 0.24, 1)}
          >
            {clicks.map(([t, a, b], idx) => (
              <Pointer key={idx} f={f - t} x={a} y={b} />
            ))}
            {types.map(([start, end, a, b, len, chars], idx) => {
              if (f < start || f >= end + 8) return null;
              const p = Math.floor(seg(f, start, end) * chars) / chars;
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: a + len * p,
                    top: b,
                    width: len * (1 - p) + 2,
                    height: 20,
                    background: "white",
                    borderLeft: "1.5px solid #305f91",
                  }}
                />
              );
            })}
            {drags.map(([a, b, xx, yy, ww, hh], idx) => {
              if (f < a || f >= b + 4) return null;
              const k = ease(f, a, b);
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: xx,
                    top: yy,
                    width: ww * k,
                    height: hh * k,
                    border: "2.2px solid #2768a8",
                    background: "#4488da2a",
                    boxShadow: "0 0 0 1px #ffffffaa",
                  }}
                />
              );
            })}
            {spotlights.map(([a, b, xx, yy, ww, hh, tone], idx) => {
              if (f < a || f > b) return null;
              const p = ease(f, a, a + 10) * (1 - ease(f, b - 10, b));
              const col = tone === "emerald" ? "#1b8a5a" : tone === "amber" ? "#d97706" : "#3b82f6";
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: xx,
                    top: yy,
                    width: ww,
                    height: hh,
                    opacity: p,
                    borderRadius: 8,
                    outline: `2.5px solid ${col}`,
                    boxShadow: `0 0 0 2200px ${dark ? "#0814223d" : "#10243928"}`,
                  }}
                />
              );
            })}
          </PageCam>
        </div>
      </div>
    </div>
  );
};
