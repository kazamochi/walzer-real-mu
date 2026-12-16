import { compileProgram } from "walzerjs";
import { makeSong } from "./song-mu.js";

const program = makeSong();
console.log("tracks:", program.tracks.map(t => `${t.name}@${t.intensity ?? 0}`).join(", "));
console.log("bpm/bars:", program.bpm, program.bars, "warnings:", program.warnings);
const result = compileProgram(program);
console.log("compile keys:", Object.keys(result));
console.log("warnings:", result.warnings ?? []);
const score = result.score;
console.log("score keys:", Object.keys(score));
const notes = score.notes ?? score.events ?? [];
console.log("notes/events count:", Array.isArray(notes) ? notes.length : typeof notes);
if (Array.isArray(notes) && notes.length) {
  console.log("first notes:", JSON.stringify(notes.slice(0, 5), null, 1).slice(0, 2000));
}
// トラック別カウント（あれば）
if (score.tracks) console.log("score tracks:", JSON.stringify(score.tracks).slice(0, 1000));
console.log("OK compile");
