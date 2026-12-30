"use client";
// The town's heartbeat: the canvas draws on demand, and this asks for a picture when one is due (lib/pulse.ts).
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { pictureDue, shadowDue } from "@/lib/pulse";
import type { Nav } from "../crowd";
import { matchActive } from "../game/football/football.store";
import { useOffice } from "../store";

const MOVING = .15; // m/s, slower is standing

export function Pulse({ nav }: { nav: Nav | null }) {
  const invalidate = useThree(three => three.invalidate), gl = useThree(three => three.gl);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, picture = -Infinity, shadow = -Infinity;
    const lively = () => {
      const { walking, balls } = useOffice.getState();
      if (walking || balls.length || matchActive()) return true;
      if (nav) for (const rt of nav.rts.values()) if (rt.speed > MOVING) return true;
      return false;
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const pulse = { lively: lively(), still: reduced.matches };
      if (!pictureDue(pulse, now - picture)) return;
      picture = now;
      if (shadowDue(pulse, now - shadow)) { shadow = now; gl.shadowMap.needsUpdate = true; }
      invalidate();
    };
    gl.shadowMap.autoUpdate = false;
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); gl.shadowMap.autoUpdate = true; };
  }, [nav, gl, invalidate]);
  return null;
}
