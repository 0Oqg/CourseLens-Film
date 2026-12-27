// Verify the handoff using only Node.js, before installing render dependencies.
const fs = require("node:fs");
const hash = require("node:crypto");
const assert = require("node:assert/strict");
const timeline = require("../src/timeline.json");
const tracks = require("../design/tracks.json");
const manifest = require("./render-inputs.json");
process.chdir(require("node:path").join(__dirname, ".."));
let frame = 0;
assert.equal(timeline.length, 34);
for (const shot of timeline) {
  assert.equal(shot.from, frame, shot.id);
  frame += shot.duration;
}
assert.equal(frame, 8910);
assert.equal(tracks.total, frame);
assert.equal(tracks.fps, 30);
assert.equal(tracks.sfx.length, 86);
assert.equal(require("../props-nobgm.json").bgm, false);
for (const [file, expected] of Object.entries(manifest)) {
  assert.ok(fs.existsSync(file), "Missing file: " + file);
  const bytes = fs.readFileSync(file);
  assert.equal(hash.createHash("sha256").update(bytes).digest("hex"), expected,
    file + " differs from handoff. For score.wav run git lfs pull.");
}
for (const track of [...tracks.sfx, ...tracks.bgm]) {
  assert.ok(manifest["public/" + track.src], track.src);
}
console.log("OK: 34 shots, 8910 frames, 297 seconds, 86 SFX, " +
  Object.keys(manifest).length + " verified assets.");
