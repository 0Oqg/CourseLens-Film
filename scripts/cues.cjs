// Export editorial data using the project's actual TypeScript values.
const fs = require("node:fs"),
  ts = require("typescript");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (m, file) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.CommonJS,
          esModuleInterop: true,
          resolveJsonModule: true,
        },
      }).outputText,
      file,
    );
const { WORKBENCH: w } = require("../src/workbench.ts"),
  { films } = require("../src/direction.ts");
const log = (x) => x.toString().padStart(2, "0"),
  time = (t) =>
    [log(Math.floor(t / 1800)), log(Math.floor(t / 30) % 60), log(t % 30)].join(
      ":",
    );
const md = [
  "# 决定版剪辑表",
  "",
  "由 scripts/cues.cjs 从画面和声音的实际轨道导出。时码为分、秒、帧，每秒 30 帧。镜头内页面、转场和声音落点均以全片第 0 帧为基准。初始构思保留在《分镜》，文案和交互以本表与源代码为准。",
  "",
  "|起点|镜头|文字|画面来源与切换帧|声音动作与目标帧|",
  "|---|---|---|---|---|",
];
const extra = {
  open: "t-p27-paper",
  switch: "t-p27 → t-p28 → t-p27",
  memory: "两页原图与两个答复",
  review: "评语原图和划线",
  think: "宋体第一问",
  think2: "宋体第二、三问",
  loop: "字形与路径",
  gather:
    "t-p27dark、t-p27-paper、l-saved-card、l-calendar-card、l-score-answer",
  brand: "品牌图形与字标",
};
for (const s of w.shots) {
  const cfg = films[s.id],
    copy = (
      s.id === "gather" ? "工作台合影" : s.props.text || cfg?.words.text || ""
    )
      .replaceAll("*", "")
      .replaceAll("\n", " "),
    states = cfg
      ? cfg.states.map(([t, k]) => k + " " + (t + s.from)).join(" → ")
      : extra[s.id],
    audio = w.sfx
      .filter((a) => a.shot === s.id)
      .sort((a, b) => a.at - b.at)
      .map((a) => a.label + " " + (s.from + a.at))
      .join("、");
  md.push(
    "|" + [time(s.from), s.id, copy, states, audio || "留白"].join("|") + "|",
  );
}
md.push(
  "",
  "全片共 " +
    w.shots.length +
    " 镜、" +
    w.captions.length +
    " 条独立旁题、" +
    w.transitions.length +
    " 条过渡、" +
    w.sfx.length +
    " 个音效事件与 " +
    w.bgm.length +
    " 条原创音乐。片尾品牌文字和评语在各自的镜头组件内。",
);
fs.writeFileSync("design/决定版剪辑表.md", md.join("\n") + "\n");
fs.writeFileSync("design/tracks.json", JSON.stringify(w, null, 2));
const layout = {};
for (const k of "htl")
  for (const [id, data] of Object.entries(
    JSON.parse(
      fs.readFileSync("layout-" + k + ".json", "utf8").replace(/^\uFEFF/, ""),
    ),
  ))
    layout[id] = { pageW: 1920, pageH: 1080, ...data };
fs.writeFileSync("layout.json", JSON.stringify(layout, null, 2));
console.log(md.at(-1));
