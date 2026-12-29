// Terminal text cleanup that runs in the browser as well as on the server: strip control
// sequences, mask common credentials (best effort, not a guarantee), and bound the size.
const ANSI = /[\u001b\u009b][[\]()#;?]*(?:(?:(?:[a-zA-Z\d]*(?:;[a-zA-Z\d]*)*)?\u0007)|(?:(?:\d{1,4}(?:;\d{0,4})*)?[\dA-PR-TZcf-ntqry=><~]))/g;

export function redactTerminal(content: string) {
  return content.replace(ANSI, "")
    .replace(/\r/g, "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/((?:token|password|secret|api[_-]?key)\s*[=:]\s*)[^\s"']+/gi, "$1[redacted]")
    .replace(/(Bearer\s+)[\w.\-]+/gi, "$1[redacted]")
    .replace(/\b(?:sk-|ghp_|github_pat_)[\w-]{12,}/g, "[redacted]");
}

/** The lines above an agent's prompt: from there down stand its status lines, keys and helpers, not its work. */
function work(content: string) {
  const lines = redactTerminal(content).split("\n").map(line => line.trimEnd());
  const prompt = lines.findLastIndex(line => /^\s*\u276f/.test(line));
  const above = prompt < 0 ? lines : lines.slice(0, prompt);
  return above.some(line => line.trim() && !RULE.test(line)) ? above : lines;
}
const RULE = /^[\s\u2500-\u257f]+$/;

/** The last ten lines of its work, for thought clouds. */
export function terminalExcerpt(content: string) {
  return work(content).filter(line => line.trim() && !RULE.test(line)).slice(-10)
    .map(line => line.slice(0, 180)).join("\n").slice(-1800);
}

/** The whole visible screen (up to 300 lines of 400 characters), for the full-screen terminal. */
export function fullScreen(content: string) {
  const lines = redactTerminal(content).split("\n").map(line => line.trimEnd().slice(0, 400));
  while (lines.length && !lines.at(-1)) lines.pop();
  return lines.slice(-300).join("\n");
}

const VERBS: Record<string, string> = { Read: "Reading", Edit: "Editing", Update: "Editing", MultiEdit: "Editing", Write: "Writing", NotebookEdit: "Editing", Grep: "Searching", Glob: "Looking for", Search: "Searching", Bash: "Running a command", BashOutput: "Watching a command", WebFetch: "Reading a page", WebSearch: "Searching the web", Task: "Directing helpers", Agent: "Directing helpers", Workflow: "Directing a team", TodoWrite: "Planning", Skill: "Using a skill" };

/** What a coding agent's screen says it does: its last sentence or step, and how long it has been at it. */
export function doingLine(content: string): { what: string; since: string } {
  const above = work(content).map(line => line.trim());
  const spinner = above.findLastIndex(line => /\u2026\s*\((?:\d+[hms]\s*)+/.test(line));
  const time = spinner < 0 ? [] : above[spinner].match(/\d+[hms]/g) ?? [];
  const since = time.find(part => part.endsWith("h")) ?? time.find(part => part.endsWith("m")) ?? "";
  for (let i = above.length - 1; i >= 0; i--) {
    if (i === spinner || !/^[\u23fa\u25cf]\s/.test(above[i])) continue;
    const step = above[i].slice(1).trim(), call = /^([A-Z][A-Za-z]+)(?:\((.*?)\)?)?$/.exec(step);
    if (!call) return { what: step.replace(/\s+/g, " ").slice(0, 90), since };
    const file = /^(Read|Edit|Update|MultiEdit|Write|NotebookEdit)$/.test(call[1]) && /[/.]/.test(call[2] ?? "") ? call[2].split(/[/\\]/).at(-1)!.split(/[\s,]/)[0] : "";
    return { what: [VERBS[call[1]] ?? call[1], VERBS[call[1]]?.endsWith("ing") ? file : ""].filter(Boolean).join(" "), since };
  }
  return { what: "", since };
}
