// Which keys belong to the open terminal itself, and not to the agent. Pure, so it is tested.

export type TerminalKey = { kind: "close" } | { kind: "step"; by: 1 | -1 } | { kind: "pick"; index: number };
type KeyInput = { key: string; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean };

/** Esc always closes; an Esc for the agent has a button of its own. While you type into an agent, moving takes Alt; null = not ours. */
export function terminalKey(event: KeyInput, writable: boolean): TerminalKey | null {
  if (event.key === "Escape") return { kind: "close" };
  if (event.ctrlKey || event.metaKey || (writable && !event.altKey)) return null;
  if (event.key === "ArrowLeft") return { kind: "step", by: -1 };
  if (event.key === "ArrowRight") return { kind: "step", by: 1 };
  return /^[1-9]$/.test(event.key) ? { kind: "pick", index: Number(event.key) - 1 } : null;
}
