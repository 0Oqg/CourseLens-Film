// Render both versions from one bundle. Keep identical encoded video samples in both containers.
const path = require("node:path");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
process.chdir(path.join(__dirname, ".."));
for (const dir of ["out/297s", "tmp"]) fs.mkdirSync(dir, { recursive: true });
const cli = path.resolve("node_modules/@remotion/cli/remotion-cli.js");
const ffbin = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
const remotion = path.resolve("node_modules/@remotion");
const bundled = fs
  .readdirSync(remotion)
  .filter((x) => x.startsWith("compositor-"))
  .map((d) => path.join(remotion, d, ffbin))
  .find((x) => fs.existsSync(x));
const ff = process.env.FFMPEG || bundled || "ffmpeg";
function run(cmd, args) {
  const p = spawnSync(cmd, args, { stdio: "inherit", windowsHide: true });
  if (p.error) throw p.error;
  if (p.status !== 0) process.exit(p.status || 1);
}
const render = (...args) => run(process.execPath, [cli, ...args]);
run(process.execPath, ["scripts/preflight.cjs"]);
run(process.execPath, ["scripts/cues.cjs"]);
render("bundle", "src/index.ts", "--out-dir=build");
render("render", "build", "CourseLens", "out/297s/CourseLens.mp4", "--overwrite");
render(
  "render",
  "build",
  "CourseLens",
  "tmp/sfx-final.mp4",
  "--props=props-nobgm.json",
  "--overwrite",
);
run(ff, [
  "-hide_banner",
  "-v",
  "error",
  "-y",
  "-i",
  "out/297s/CourseLens.mp4",
  "-i",
  "tmp/sfx-final.mp4",
  "-map",
  "0:v:0",
  "-map",
  "1:a:0",
  "-c",
  "copy",
  "-movflags",
  "+faststart",
  "out/297s/CourseLens-SFX.mp4",
]);
run(ff, [
  "-v",
  "error",
  "-y",
  "-ss",
  "295.53",
  "-i",
  "out/297s/CourseLens.mp4",
  "-frames:v",
  "1",
  "-q:v",
  "2",
  "out/297s/CourseLens-Cover.jpg",
]);
console.log("out/297s/CourseLens.mp4 / out/297s/CourseLens-SFX.mp4");
