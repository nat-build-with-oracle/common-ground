"use client";
// Full-screen terminal for one citizen, always opened read only: whose it is and the way out first, then a tab per neighbour.
// Esc closes, ←/→ steps, 1–9 jumps. Only the button "Type into NAME" gives the keyboard to the agent.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type { OracleBot } from "@/lib/fleet-types";
import { STATUS_LABEL } from "@/lib/hud";
import { useOffice } from "../store";
import { ago } from "../hud/hud.shared";
import { canWrite } from "../source/source";
import { closeTerminal, enableTerminalInput, openTerminal } from "./term.actions";
import { terminalKey } from "./term.keys";

const XTerm = dynamic(() => import("./term.xterm"), { ssr: false, loading: () => <p className="xterm-wait">Loading terminal…</p> });
const DOT: Record<string, string> = { working: "#fdd835", blocked: "#f38ba8", idle: "#4caf50", done: "#89b4fa", unknown: "#666", offline: "#333" };
const short = (name: string) => name.replace(/-oracle$/, "").replace(/-/g, " ");
/** The citizen's district neighbours that are online, in a stable order (tabs, ←/→ and 1–9 all use it). */
const neighbours = (bots: OracleBot[], sectionId?: string | null) => bots.filter(other => other.sectionId === sectionId && other.status !== "offline").sort((a, b) => a.name.localeCompare(b.name));

export default function TerminalPopup() {
  const id = useOffice(s => s.terminalFull), input = useOffice(s => s.terminalInput), bots = useOffice(s => s.bots);
  const bot = bots.find(candidate => candidate.id === id);
  const siblings = useMemo(() => bot ? neighbours(bots, bot.sectionId) : [], [bots, bot]);
  const [state, setState] = useState<{ live: boolean; at: number; error?: string }>({ live: false, at: 0 });
  const keyboard = useRef<((data: string) => void) | null>(null);
  const writeAvailable = useMemo(() => canWrite(), [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const writable = !!bot && input === id && bot.status !== "offline" && writeAvailable;

  useEffect(() => {
    if (!id) return;
    const go = (step: number) => {
      const list = neighbours(useOffice.getState().bots, bot?.sectionId);
      const index = list.findIndex(other => other.id === id), next = list[(index + step + list.length) % list.length];
      if (next) openTerminal(next.id);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      const key = terminalKey(event, writable);
      if (!key) return;
      event.preventDefault(); event.stopPropagation(); // and so it never reaches the agent
      if (key.kind === "close") closeTerminal();
      else if (key.kind === "step") go(key.by);
      else { const pick = neighbours(useOffice.getState().bots, bot?.sectionId)[key.index]; if (pick) openTerminal(pick.id); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [id, bot?.sectionId, writable]);

  if (!id) return null;
  const name = bot?.name ?? "citizen";
  const trouble = bot?.status === "offline" ? "the server does not answer" : state.error ?? "connecting";
  const badge = writable ? (state.live ? `YOU TYPE INTO ${name}` : `${name} · ${trouble}`) : `READ ONLY · ${state.live ? `captured ${ago(state.at)}` : trouble}`;
  return <div className="term-popup" role="dialog" aria-modal="true" aria-label={`Terminal of ${name}${writable ? ", live" : ", read only"}`}>
    <header className="term-head">
      <h2 className="term-name"><i style={{ background: DOT[bot?.status ?? "unknown"] }} />{name}</h2>
      <button className="term-close" aria-label="Close terminal" title="Close (Esc)" onClick={closeTerminal}>✕</button>
      <span className={`term-badge ${state.live ? "live" : ""} ${writable ? "rw" : ""}`}>{badge}</span>
      {writable ? <button className="term-type" onClick={() => keyboard.current?.("\x1b")} title="Interrupts what the agent does">Send Esc to {name}</button>
        : writeAvailable && bot && bot.status !== "offline" && <button className="term-type" onClick={() => enableTerminalInput(bot.id)}>Type into {name}</button>}
      <span className="term-meta"><span className="term-host" title={bot?.pane}>{bot?.host}</span><kbd>{writable ? "Alt ←/→" : "←/→"}</kbd> next <kbd>Esc</kbd> close</span>
      <nav className="term-tabs" aria-label="Neighbours">{siblings.map((other, index) => <button key={other.id} className={other.id === id ? "active" : ""} onClick={() => openTerminal(other.id)} title={`${other.name} · ${STATUS_LABEL[other.status]}`}><i style={{ background: DOT[other.status] ?? "#555" }} />{index < 9 && <small>{index + 1}</small>}{short(other.name)}</button>)}</nav>
    </header>
    <div className="term-body"><XTerm key={`${id}:${writable}`} id={id} live={writable} keyboard={keyboard} onStatus={setState} /></div>
  </div>;
}
