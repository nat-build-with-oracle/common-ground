import assert from "node:assert/strict";
import test from "node:test";
import { doingLine } from "../lib/terminal-text.ts";

const foot = "\n────────\n❯ \n────────\n  📁 ~/work\n  ⏵⏵ bypass permissions on (shift+tab to cycle)\n  ⏺ main\n  ◯ helper  5/6 · 6h53m · 2.3m tokens";
test("the last step above the prompt, with its file and the time so far", () => {
  assert.deepEqual(doingLine("⏺ Looks good. Next the captions.\n⏺ Read(/tmp/a/art-try.jpg)\n  ⎿  Read image\n● Kneading… (21m 14s · ↓ 110k tokens)" + foot), { what: "Reading art-try.jpg", since: "21m" });
});
test("a sentence is told as it is, a command only as one", () => {
  assert.equal(doingLine("⏺ Bash(ls)\n⏺ The three drafts are ready." + foot).what, "The three drafts are ready.");
  assert.equal(doingLine("⏺ Bash(cat ~/.ssh/config)" + foot).what, "Running a command");
});
test("nothing of the status lines is taken for work", () => assert.deepEqual(doingLine("$ make" + foot), { what: "", since: "" }));
