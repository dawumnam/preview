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
//   the two text calls took 613 s together with limits of 120 s and 240 s.
// - HIGH for the names step: the run of 1129 (183 minutes, 77 notes of locals,
//   1 December 2026). With a limit of 300 s and 32768 output tokens the step
//   got no answer in 4 tries. One request with 65536 output tokens answered
//   after 290 s and used 35519 thinking tokens and 1296 answer tokens. Thus the
//   answer needs more than the default 32768 tokens, and 300 s is too near.
// - The run of 1129 used the HIGH values of the watch step and the scenes
//   step. No run has used the HIGH value of the editor step.
// - All other values are not measured.
import type { CallOptions } from "../src/llm";

export type Thinking = "LOW" | "MEDIUM" | "HIGH";
export type Step = "watch" | "cast" | "scenes" | "edit";

/** Seconds: [time limit of one request, wait before an identical copy starts]. */
const LIMITS: Record<Step, Record<Thinking, [number, number]>> = {
  watch: { LOW: [300, 90], MEDIUM: [360, 150], HIGH: [420, 240] },
  cast: { LOW: [120, 40], MEDIUM: [120, 40], HIGH: [600, 450] },
  scenes: { LOW: [240, 90], MEDIUM: [240, 90], HIGH: [600, 300] },
  edit: { LOW: [180, 60], MEDIUM: [270, 120], HIGH: [360, 180] },
};

/**
 * Output tokens (thinking and answer together) where the default of
 * `callJson` (32768) is too small. `gemini-4-neon` accepts 65536. It is not
 * checked if other models accept it.
 */
const OUTPUT_TOKENS: Partial<Record<Step, Partial<Record<Thinking, number>>>> = {
  cast: { HIGH: 65536 },
};

/**
 * The highest output token limit of a model that refuses a request above it.
 * Such a refusal (HTTP 400) is not tried again, so the step would get no answer.
 * `gemini-4-argon` refused more than 32768 on a non-streaming call.
 */
const MODEL_OUTPUT_TOKENS: Record<string, number> = { "gemini-4-argon": 32768 };

/**
 * The time limit, the wait before a copy and, where it is set, the output token limit, as options of `callJson`.
 * Give `model` when the step can run with a model other than the default: the output token limit stays at or below the limit of that model.
 */
export function limits(step: Step, level: Thinking, model?: string): Pick<CallOptions, "timeoutMs" | "hedgeAfterMs" | "maxOutputTokens"> {
  const [limit, copy] = LIMITS[step][level];
  const wanted = OUTPUT_TOKENS[step]?.[level];
  const highest = model ? MODEL_OUTPUT_TOKENS[model] : undefined;
  const maxOutputTokens = wanted && highest ? Math.min(wanted, highest) : wanted;
  return { timeoutMs: limit * 1000, hedgeAfterMs: [copy * 1000], ...(maxOutputTokens ? { maxOutputTokens } : {}) };
}

/** The thinking level from the command line. An unknown value stops the program. */
export function parseThinking(value: string | undefined, def: Thinking): Thinking {
  if (value === undefined) return def;
  const level = value.toUpperCase();
  if (level === "LOW" || level === "MEDIUM" || level === "HIGH") return level;
  console.error(`--thinking must be LOW, MEDIUM or HIGH. "${value}" is not a thinking level.`);
  process.exit(1);
}
