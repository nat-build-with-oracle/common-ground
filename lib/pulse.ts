// When the town draws its next picture. The camera asks for its own pictures while it moves; this is for the people. Pure, so it is tested.

export type Pulse = { /** Somebody walks, a ball flies, or a game is on. */ lively: boolean; /** The visitor asked for reduced motion. */ still: boolean };

/** At rest twelve pictures a second are enough for breathing and flags; with reduced motion one a second, so a new state still shows. */
export const REST_MS = 1000 / 12, STILL_MS = 1000, SHADOW_MS = 1000;

/** Is a picture due, `since` ms after the last one? (A few ms early is on time: screens tick every 8 or 16 ms.) */
export const pictureDue = ({ lively, still }: Pulse, since: number) => lively || since >= (still ? STILL_MS : REST_MS) - 4;
/** Shadows cost half of a picture: draw them anew only while something moves, and once a second for whoever arrived or changed. */
export const shadowDue = ({ lively }: Pulse, since: number) => lively || since >= SHADOW_MS;
