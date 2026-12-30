import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pictureDue, shadowDue } from '../lib/pulse.ts';

/** Pictures and shadows drawn in one second on a screen of `hz`. */
const second = (pulse, hz = 60) => {
  let picture = -Infinity, shadow = -Infinity, pictures = 0, shadows = 0;
  for (let i = 0; i < hz; i++) { const now = i * 1000 / hz; if (!pictureDue(pulse, now - picture)) continue; picture = now; pictures++; if (shadowDue(pulse, now - shadow)) { shadow = now; shadows++; } }
  return { pictures, shadows };
};

test('at rest at most twelve pictures a second and one shadow, on any screen', () => {
  for (const hz of [60, 120]) { const { pictures, shadows } = second({ lively: false, still: false }, hz); assert.ok(pictures <= 12 && pictures >= 10, `${pictures} at ${hz} Hz`); assert.equal(shadows, 1); }
});
test('with reduced motion one picture a second; whoever walks still walks smoothly', () => {
  assert.equal(second({ lively: false, still: true }).pictures, 1);
  assert.deepEqual(second({ lively: true, still: true }), { pictures: 60, shadows: 60 });
});
test('the canvas draws on demand, and physics rests without a ball', () => {
  const office = readFileSync(new URL('../components/Office.tsx', import.meta.url), 'utf8');
  assert.match(office, /<Canvas [^>]*frameloop="demand"/);
  assert.match(office, /<Physics paused=\{!play\}>/);
  assert.match(office, /<Pulse nav=\{nav\} \/>/);
});
