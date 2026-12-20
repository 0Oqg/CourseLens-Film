import React from "react";
import { AbsoluteFill as Fill, Easing, useCurrentFrame } from "remotion";
import {
  Fonts,
  Mark,
  day,
  night,
  deep,
  sans,
  serif,
  sky,
  blue,
  ink,
  out,
  ease,
  seg,
  clamp,
  mix,
  Pic,
  Frame,
  Pointer,
  shadowDark,
  shadow,
} from "./optics";
import { films } from "./direction";
export const hero: any = {
  open: {
    text: "每一页，\n都有自己的\n上下文。",
    size: 106,
    x: 119,
    y: 313,
    color: "#f7fbff",
    accent: sky,
  },
  switch: {
    text: "同一个问题，换一页再问。\n回到上一页，讨论还在。",
    size: 75,
    x: 0,
    y: 74,
    color: "#f7fbff",
    accent: sky,
  },
  memory: {
    text: "每一段讨论，都跟着它的那一页。",
    size: 76,
    x: 0,
    y: 87,
    color: "#f7fbff",
    accent: sky,
  },
  review: {
    text: "从学习者角度而不仅仅是\n“学习”角度的设计可以\n尝试再增强下。",
    size: 70,
    x: 845,
    y: 377,
    color: ink,
    accent: blue,
  },
  think: {
    text: "当 AI 讲清了这一页，\n我就学会了吗？",
    size: 103,
    x: 378,
    y: 365,
    color: ink,
    accent: blue,
  },
  think2: {
    text: "怎么留下自己的理解？\n又怎么知道，自己掌握了多少？",
    size: 88,
    x: 277,
    y: 362,
    color: ink,
    accent: blue,
  },
  loop: {
    text: "学习 笔记 复习 自测",
    size: 110,
    x: 0,
    y: 449,
    color: ink,
    accent: blue,
  },
  gather: {
    text: "CourseLens",
    size: 72,
    x: 0,
    y: 0,
    color: "#fff",
    accent: sky,
  },
  brand: {
    text: "从读懂这一页，到掌握整门课。",
    size: 65,
    x: 0,
    y: 638,
    color: "#f7faff",
    accent: "#c6e1fa",
  },
};
const shadowPaper =
  "0 58px 95px -25px #020c19a8,0 10px 0 #6e849a,0 4px 0 #c3d1de";
function Intro({ f, text, x, y, color, accent, size }: any) {
  const t = ease(f, 0, 110);
  const depart = ease(f, 147, 180);
  return (
    <Fill style={{ background: night, perspective: 2300 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 40% 65% at 79% 63%,#92c6f945,transparent)",
          opacity: t,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          fontSize: size,
          color,
          letterSpacing: "-.055em",
          lineHeight: 1.32,
          opacity: 1 - depart,
          transform: "translateX(" + -120 * depart + "px)",
        }}
      >
        {text.split("\n").map((line: string, i: number) => {
          const p = out(f, 3 + i * 9, 44 + i * 9);
          return (
            <div
              key={i}
              style={{
                color: i === 2 ? accent : color,
                opacity: i === 0 ? 0.3 + 0.7 * p : p,
                transform: "translateY(" + (1 - p) * 50 + "px)",
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: mix(883, 672, depart),
          top: mix(194, 215, depart),
          width: 925,
          height: 654,
          transformStyle: "preserve-3d",
          transform:
            "translate3d(" +
            mix(278, 0, t) +
            "px," +
            mix(70, 0, t) +
            "px," +
            mix(-280, 0, t) +
            "px) rotateY(" +
            mix(-37, -13, t) * (1 - depart) +
            "deg) rotateX(" +
            mix(15, 5, t) * (1 - depart) +
            "deg) rotateZ(" +
            mix(7, 3, t) * (1 - depart) +
            "deg)",
          opacity: 1 - depart * 0.3,
        }}
      >
        {[3, 2, 1, 0].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              background: "#e3ecf6",
              borderRadius: 10,
              overflow: "hidden",
              boxShadow: i === 3 ? shadowPaper : "0 1px 2px #12293f66",
              transform:
                "translateZ(" + -i * (10 + 14 * Math.sin(t * Math.PI)) + "px)",
            }}
          >
            {i === 0 && (
              <Pic
                name="t-p27-paper"
                style={{ width: "100%", height: "100%" }}
              />
            )}
          </div>
        ))}
      </div>
    </Fill>
  );
}
function Change({ f, text, y, size, color, accent }: any) {
  const first = ease(f, 54, 79),
    again = ease(f, 178, 203);
  const p = first - again;
  const shake = Math.sin(p * Math.PI);
  const split = ease(f, 6, 39);
  const items = text.split("\n");
  return (
    <Fill style={{ background: night }}>
      <div
        style={{
          position: "absolute",
          top: y,
          left: 0,
          width: 1920,
          textAlign: "center",
          fontSize: size,
          color,
          opacity: out(f, 0, 29) * (1 - ease(f, 278, 299)),
          letterSpacing: "-.042em",
        }}
      >
        {items.map((line: string, i: number) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: "100%",
              opacity: i ? ease(f, 183, 203) : 1 - ease(f, 166, 180),
              transform: "translateY(" + (i ? 1 - again : 0) * 24 + "px)",
            }}
          >
            {line}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 89,
          top: 230,
          width: 1742,
          height: 765,
          overflow: "hidden",
          borderRadius: 21,
          boxShadow: shadowDark,
          background: "#fff",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            transformOrigin: "0 0",
            transform:
              "translate(-" +
              275 * split +
              "px,-" +
              125 * split +
              "px) scale(" +
              (0.908 + 0.16 * split) +
              ")",
            opacity: 1 - split,
          }}
        >
          <Pic name="t-p27" style={{ width: 1920 }} />
        </div>
        <div
          style={{
            opacity: split,
            position: "absolute",
            inset: 0,
            background: "#e8ebef",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 846,
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 846,
                height: 126,
                overflow: "hidden",
                background: "#fff",
              }}
            >
              <Pic
                name={p > 0.5 ? "t-p28" : "t-p27"}
                style={{ width: 3840, left: 423 - 2 * 842, top: -152 }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 423 - 2 * 842,
                  top: -152,
                  transform: "scale(2)",
                  transformOrigin: "0 0",
                }}
              >
                <Pointer f={f - 54} x={845} y={115} />
                <Pointer f={f - 178} x={756} y={115} />
              </div>
            </div>
            {[27, 28].map((n, i) => (
              <Pic
                key={n}
                name={"t-p" + n + "-paper"}
                style={{
                  left: 24 + (i - p) * 866,
                  top: 163 + shake * 13,
                  width: 798,
                  boxShadow: shadow,
                  borderRadius: 4,
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: 846,
              top: 0,
              height: "100%",
              width: 896,
              background: "white",
              overflow: "hidden",
            }}
          >
            {[27, 28].map((n, i) => (
              <div
                key={n}
                style={{
                  opacity: i ? p : 1 - p,
                  transform: "translateY(" + (i - p) * 73 + "px)",
                  position: "absolute",
                  inset: 0,
                }}
              >
                <Pic
                  name={"t-p" + n}
                  style={{
                    width: 1920 * 1.72,
                    left: -1400 * 1.72,
                    top: -47 * 1.72,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Fill>
  );
}
function Memory({ f, text, y, size, color }: any) {
  const d =
      Easing.bezier(0.45, 0, 0.18, 1)(seg(f, 6, 136)) * 1440 +
      4 * ease(f, 136, 165),
    u = out(f, 122, 144),
    r = out(f, 128, 144);
  return (
    <Fill style={{ background: deep }}>
      <Pic
        name="t-p27dark"
        style={{ left: -10 - d * 0.35, top: -12, width: 2550, opacity: 0.064 }}
      />
      <Fill
        style={{
          background:
            "linear-gradient(180deg,#081728eb,#1029407d 64%,#2d5a802b)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: y,
          width: 1920,
          textAlign: "center",
          fontSize: size,
          color,
          letterSpacing: "-.038em",
          opacity: out(f, 4, 31),
          transform: "translateY(" + (1 - out(f, 4, 31)) * 25 + "px)",
        }}
      >
        {text}
      </div>
      {[27, 28].map((n, i) => {
        const lift = i ? u : 0;
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              left: 960 + i * 1008 - 0.7 * d - 436,
              top: 258 - 14 * lift,
              width: 872,
              height: 690,
              transform: "scale(" + (1 + 0.035 * lift) + ")",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 165,
                top: 0,
                width: 542,
                height: 384,
                overflow: "hidden",
                borderRadius: 9,
                boxShadow: shadowDark,
              }}
            >
              <Pic name={"t-p" + n + "-paper"} style={{ width: 542 }} />
            </div>
            <svg
              width={872}
              height={90}
              style={{ position: "absolute", top: 377 }}
            >
              <path
                d="M436 5V86"
                stroke={sky}
                strokeWidth={6}
                strokeDasharray={85}
                strokeDashoffset={85 * (1 - out(f, i ? 87 : 0, i ? 119 : 24))}
              />
              <circle cx="436" cy="7" r="9" fill={sky} />
            </svg>
            <div
              style={{
                position: "absolute",
                top: 445,
                left: 0,
                width: 872,
                height: 211,
                background: "white",
                borderRadius: 17,
                boxShadow: shadowDark,
                outline: i ? r * 4 + "px solid #9cc4ee" : "none",
                overflow: "hidden",
              }}
            >
              <Pic
                name={"t-p" + n + "-reply"}
                style={{ left: 24, top: 33, width: 824 }}
              />
            </div>
          </div>
        );
      })}
      {[27, 28].map((n, i) => (
        <div
          key={n}
          style={{
            position: "absolute",
            left: 1240 + i * 1030 - d * 1.4,
            top: i ? 894 : 863,
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 215,
            letterSpacing: "-.08em",
            color: "#bae0ff44",
            filter: "blur(7px)",
          }}
        >
          {n}
        </div>
      ))}
    </Fill>
  );
}
function Line({ f, w = 236 }: any) {
  const t = 1 - (1 - seg(f, 32, 42)) ** 2.2;
  return (
    <svg
      viewBox="0 0 252 42"
      width={w}
      height={36}
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: -4,
        bottom: -15,
        overflow: "visible",
        mixBlendMode: "multiply",
      }}
    >
      <defs>
        <clipPath id="clipPen">
          <rect x="-2" y="-10" width={258 * t} height="66" />
        </clipPath>
        <filter id="pen" x="-5%" y="-40%" width="110%" height="180%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".09 .5"
            numOctaves={2}
            seed={7}
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={1.8}
            xChannelSelector="R"
            yChannelSelector="G"
            result="edge"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".035 .9"
            numOctaves={2}
            seed={19}
            result="grain"
          />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -16 11.4"
            result="holes"
          />
          <feComposite in="edge" in2="holes" operator="in" />
        </filter>
      </defs>
      <g clipPath="url(#clipPen)">
        <path
          d="M0 14 Q51 6 114 7 T250 5 L252 14 Q211 11 153 20 T0 24Z"
          fill="#5c9ede"
          filter="url(#pen)"
        />
      </g>
    </svg>
  );
}
function Review({ f, text, x, y, size, color, accent }: any) {
  let u = ease(f, 80, 127);
  let part = text.split("\n");
  const tap = f - 117;
  return (
    <Fill style={{ background: day, color }}>
      <div
        style={{
          position: "absolute",
          top: mix(195, 239, u),
          left: mix(0, 130, u),
          width: mix(1920, 630, u),
          textAlign: u < 0.3 ? "center" : "left",
          color: accent,
          fontSize: 64,
          letterSpacing: "-.04em",
          opacity: out(f, 4, 37) * (1 - ease(f, 59, 80) + ease(f, 124, 150)),
        }}
      >
        {u < 0.3 ? "一次改变方向的 Review" : "老师的评语"}
      </div>
      <Pic
        name="review"
        style={{
          left: mix(575, 126, u),
          width: mix(770, 607, u),
          top: mix(393, 402, u),
          opacity: out(f, 15, 44),
          borderRadius: 12,
          boxShadow: "0 20px 65px -20px #193b622f",
          transform: "translateY(" + (1 - out(f, 15, 44)) * 48 + "px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          lineHeight: 1.54,
          letterSpacing: "-.04em",
          fontSize: size,
          transform: "scale(" + (1 + 0.015 * ease(tap, 0, 74)) + ")",
          transformOrigin: "0 50%",
        }}
      >
        {part.map((l: string, i: number) => {
          let p = out(tap, i * 2, i * 2 + 22);
          return (
            <div
              key={i}
              style={{
                whiteSpace: "nowrap",
                transform: "translateY(" + (1 - p) * 36 + "px)",
                opacity: p,
                filter: p < 0.999 ? "blur(" + (1 - p) * 8 + "px)" : undefined,
              }}
            >
              {i === 0 && l.includes("学习者") ? (
                <>
                  {l.split("学习者")[0]}
                  <span style={{ position: "relative", color: accent }}>
                    学习者
                    <Line f={tap} w={size * 3} />
                  </span>
                  {l.split("学习者")[1]}
                </>
              ) : (
                l
              )}
            </div>
          );
        })}
      </div>
    </Fill>
  );
}
function Think({ f, text, x, y, size, color, accent, id, duration }: any) {
  const b = id === "think2";
  return (
    <Fill style={{ background: day, fontFamily: serif, color }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          fontSize: size,
          lineHeight: 1.57,
          letterSpacing: "-.018em",
          transform: "scale(" + (1 + 0.03 * ease(f, 0, duration - 20)) + ")",
          transformOrigin: "0 50%",
          opacity: 1 - ease(f, duration - 26, duration - 1),
        }}
      >
        {text.split("\n").map((l: string, i: number) => {
          let words = l.match(/.{1,4}/gu) || [l];
          if (!b)
            words = i
              ? ["我就", "学会", "了吗？"]
              : ["当 AI", " 讲清了", "这一页，"];
          if (b)
            words = i
              ? ["又怎么知道，", "自己", "掌握了多少？"]
              : ["怎么", "留下", "自己的理解？"];
          if (words.join("") !== l) words = [l];
          return (
            <div key={i} style={{ display: "flex", whiteSpace: "pre" }}>
              {words.map((a: string, j: number) => {
                const start = (i ? (b ? 71 : 40) : 10) + j * 4;
                const k = out(f, start, start + (j === 2 ? 30 : 22));
                return (
                  <span
                    key={j}
                    style={{
                      display: "inline-block",
                      opacity: k,
                      transform: "translateY(" + (1 - k) * size * 0.38 + "px)",
                      filter:
                        k >= 0.999
                          ? undefined
                          : "blur(" +
                            (1 - k) * Math.min(18, size * 0.12) +
                            "px)",
                      color: i && j === (b ? 2 : 1) ? accent : color,
                    }}
                  >
                    {a}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </Fill>
  );
}
function Loop({ f, text, size, y, color, accent }: any) {
  const a = text.split(" ");
  return (
    <Fill style={{ background: day }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: "scale(" + (1 + 0.07 * ease(f, 0, 137)) + ")",
          opacity: 1 - ease(f, 157, 179),
        }}
      >
        {a.map((w: string, i: number) => {
          const x = 342 + 412 * i;
          let k = out(f, 7 + i * 27, 45 + i * 27);
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: "absolute",
                  left: x - 143,
                  width: 286,
                  textAlign: "center",
                  top: y,
                  fontSize: size,
                  color: i === 3 ? accent : color,
                  letterSpacing: "-.046em",
                  opacity: k,
                  transform: "translateY(" + (1 - k) * 34 + "px)",
                }}
              >
                {w}
              </div>
              {i < 3 && (
                <svg
                  width="148"
                  height="60"
                  style={{ position: "absolute", left: x + 138, top: y + 48 }}
                >
                  <path
                    d="M0 30 H127 L109 12 M127 30 L109 48"
                    stroke="#6e97be"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - ease(f, 23 + i * 27, 49 + i * 27)}
                  />
                </svg>
              )}
            </React.Fragment>
          );
        })}
        <svg
          width="1920"
          height="1080"
          style={{ position: "absolute", inset: 0 }}
        >
          <path
            d="M1578 627 V669 Q1578 737 1509 737 H413 Q342 737 342 669 V627 L323 650 M342 627 L361 650"
            stroke="#82acd4"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - ease(f, 96, 137)}
          />
        </svg>
      </div>
    </Fill>
  );
}
function Gather({ f }: any) {
  let k = ease(f, 0, 56),
    v = ease(f, 102, 150),
    leave = ease(f, 156, 180);
  return (
    <Fill style={{ background: deep, perspective: 2100 }}>
      <Pic
        name="t-p27dark"
        style={{
          left: 0,
          top: 0,
          width: 1920,
          transform:
            "translateZ(" +
            mix(0, -640, k * (1 - v)) +
            "px) rotateX(" +
            -5 * k * (1 - v) +
            "deg) scale(" +
            (1 - 0.17 * k - 0.3 * leave) +
            ")",
          opacity: 1 - 0.36 * k * (1 - v) - leave,
          borderRadius: 18,
          boxShadow: shadowDark,
        }}
      />
      {[
        ["t-p27-paper", 75, 111, 598, -7],
        ["l-saved-card", 1236, 118, 603, 6],
        ["l-calendar-card", 255, 519, 341, -4],
        ["l-score-answer", 1123, 569, 585, 5],
      ].map(([name, x, y, w, rot]: any, i) => {
        let s = out(f, [14, 24, 32, 38][i], [65, 72, 76, 79][i]),
          b = ease(f, 96 + i * 4, 135 + i * 4),
          alpha = s * (1 - b);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              transform:
                "translate3d(" +
                ((1 - s) * (x < 960 ? -780 : 780) + b * (960 - x - w / 2)) +
                "px," +
                ((1 - s) * (y < 450 ? -550 : 550) + b * (450 - y)) +
                "px," +
                (60 - 540 * b) +
                "px) rotateZ(" +
                rot * alpha +
                "deg) rotateY(" +
                rot * 2 * alpha +
                "deg) scale(" +
                (1 - 0.44 * b) +
                ")",
              opacity: alpha,
            }}
          >
            <Pic
              name={name}
              style={{
                width: "100%",
                borderRadius: 16,
                boxShadow: shadowDark,
                background: "white",
              }}
            />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%,#153355 2%,transparent 47%)",
          opacity: Math.sin(Math.PI * ease(f, 9, 152)),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 846,
          top: 426,
          opacity: ease(f, 38, 71) * (1 - ease(f, 96, 127)),
        }}
      >
        <Mark size={228} color="#e9f5ff" />
      </div>
    </Fill>
  );
}
function Logo({ f, text, size, color, accent, y }: any) {
  const t = clamp(f / 131),
    io = (p: number) =>
      p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
    step = (a: number, b: number) => io(seg(t, a, b)),
    s = 5.4 - 4.4 * step(0.02, 0.28),
    scale = s * (1 + 0.06 * Math.sin(Math.PI * seg(t, 0.26, 0.37))),
    shift = -458 * step(0.34, 0.47),
    heal = ease(t, 0.1, 0.28),
    mark = ease(t, 0.24, 0.32),
    wave = 1 - (1 - seg(t, 0.28, 0.46)) ** 3,
    spin = -150 * (1 - (1 - seg(t, 0, 0.3)) ** 3),
    word = "CourseLens";
  return (
    <Fill style={{ background: deep }}>
      <div
        style={{
          position: "absolute",
          left: 960 + shift - 100,
          top: 387,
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
        <Mark
          style={{ position: "absolute", left: 0, top: 0, opacity: mark }}
          size={200}
          color={sky}
        />
      </div>
      {wave > 0 && wave < 1 && (
        <div
          style={{
            position: "absolute",
            top: 487,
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
          top: 390,
          height: 194,
          display: "flex",
          alignItems: "center",
          fontSize: 169,
          color,
          fontWeight: 650,
          letterSpacing: "-.065em",
        }}
      >
        {Array.from(word).map((l, i) => {
          let a = 0.46 + (i * 0.24) / word.length,
            p = 1 - (1 - seg(t, a, a + 0.1)) ** 3;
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
          top: y + (1 - out(t, 0.72, 0.86)) * 17,
          textAlign: "center",
          fontSize: size,
          letterSpacing: 3,
          fontWeight: 500,
          opacity: out(t, 0.72, 0.84),
          color: accent,
        }}
      >
        {text}
      </div>
    </Fill>
  );
}
const custom: any = {
  open: Intro,
  switch: Change,
  memory: Memory,
  review: Review,
  think: Think,
  think2: Think,
  loop: Loop,
  gather: Gather,
  brand: Logo,
};
export function Shot(props: any) {
  const f = useCurrentFrame(),
    id = props.id,
    C = custom[id],
    s = films[id];
  return (
    <Fill
      style={{
        fontFamily: sans,
        fontWeight: 620,
        overflow: "hidden",
        background: s?.dark ? night : day,
      }}
    >
      <Fonts />
      {C ? (
        <C {...hero[id]} {...props} f={f} />
      ) : (
        <>
          <Frame f={f} s={s} />
          {id === "agent" && (
            <div
              style={{
                position: "absolute",
                left: 98,
                top: 207,
                width: 535,
                height: 661,
                overflow: "hidden",
                opacity: ease(f, 58, 73) * (1 - ease(f, 139, 156)),
                transform:
                  "perspective(1800px) rotateY(" +
                  (1 - ease(f, 58, 88)) * 22 +
                  "deg) translateX(" +
                  -68 * (1 - ease(f, 58, 87)) +
                  "px)",
                borderRadius: 17,
                boxShadow: shadowDark,
              }}
            >
              <Pic
                name="t-p28-paper"
                style={{ width: 2172, left: -703, top: -367 }}
              />
            </div>
          )}
        </>
      )}
    </Fill>
  );
}
