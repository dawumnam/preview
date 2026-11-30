// How long a Gemini call may take, for each step and each thinking level.
//
// A higher level gives a slower answer. A limit that is too short stops a
// request that would have answered, and a copy that starts too soon sends
// each request two times.
//
// Where the numbers come from:
// - LOW for the watch step and the editor step, MEDIUM for the names step and
//   the scenes step: the values of the first four rounds.
// - HIGH: the run of 1125 (183 minutes, gemini-4-neon, 30 November 2026). The
//   three windows that got an answer in the first try took 118 to 212 s, and
//   the two text calls took 613 s together with limits of 120 s and 240 s. No
//   run has used the HIGH values below.
// - All other values are not measured.
import type { CallOptions } from "../src/llm";

export type Thinking = "LOW" | "MEDIUM" | "HIGH";
export type Step = "watch" | "cast" | "scenes" | "edit";

/** Seconds: [time limit of one request, wait before an identical copy starts]. */
const LIMITS: Record<Step, Record<Thinking, [number, number]>> = {
  watch: { LOW: [300, 90], MEDIUM: [360, 150], HIGH: [420, 240] },
  cast: { LOW: [120, 40], MEDIUM: [120, 40], HIGH: [300, 150] },
  scenes: { LOW: [240, 90], MEDIUM: [240, 90], HIGH: [600, 300] },
  edit: { LOW: [180, 60], MEDIUM: [270, 120], HIGH: [360, 180] },
};

/** The time limit and the wait before a copy, as options of `callJson`. */
export function limits(step: Step, level: Thinking): Pick<CallOptions, "timeoutMs" | "hedgeAfterMs"> {
  const [limit, copy] = LIMITS[step][level];
  return { timeoutMs: limit * 1000, hedgeAfterMs: [copy * 1000] };
}

/** The thinking level from the command line. An unknown value stops the program. */
export function parseThinking(value: string | undefined, def: Thinking): Thinking {
  if (value === undefined) return def;
  const level = value.toUpperCase();
  if (level === "LOW" || level === "MEDIUM" || level === "HIGH") return level;
  console.error(`--thinking must be LOW, MEDIUM or HIGH. "${value}" is not a thinking level.`);
  process.exit(1);
}
