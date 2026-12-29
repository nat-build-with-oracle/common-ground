"use client";
// Nothing lies over anything. Four times a second the tags in the scene are laid out: whoever you look at first, then
// who waits for you, then who works, then the signs of the places. A tag without room moves up; a sign steps back.
import { useEffect } from "react";

const RANK: Record<string, number> = { near: 0, ask: 1, work: 2, sign: 3 }, GAP = 5;
type Box = { x: number; y: number; w: number; h: number };
const meet = (a: Box, b: Box) => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

function lay() {
  if (document.hidden) return;
  // (the parent stands where the tag belongs; a marker hangs half its height above that. The shift given here is on the tag itself)
  const tags = [...document.querySelectorAll<HTMLElement>("[data-tag]")]
    .map(el => { const r = el.parentElement!.getBoundingClientRect(); return { el, rank: RANK[el.dataset.tag!] ?? 3, x: r.left, y: r.top - (el.classList.contains("marker") ? r.height / 2 : 0), w: r.width, h: r.height }; })
    .filter(tag => tag.w > 0).sort((a, b) => a.rank - b.rank || b.y - a.y || a.x - b.x);
  const placed: Box[] = [];
  for (const { el, rank, ...box } of tags) {
    const top = box.y;
    if (rank < 3) for (let i = 0; i < 12; i++) { const other = placed.find(p => meet(box, p)); if (!other) break; box.y = other.y - box.h - GAP; }
    const lost = rank === 3 && placed.some(p => meet(box, p));
    el.classList.toggle("aside", lost);
    const shift = `${Math.round(box.y - top)}px`;
    if (el.style.getPropertyValue("--shift") !== shift) el.style.setProperty("--shift", shift);
    if (!lost) placed.push(box);
  }
}

export default function Tags() {
  useEffect(() => { const timer = window.setInterval(lay, 250); return () => window.clearInterval(timer); }, []);
  return null;
}
