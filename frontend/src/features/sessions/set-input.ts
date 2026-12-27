export type SetMode = "reps" | "time";

export interface SetInput {
  reps: string;
  seconds: string;
  weight: string;
}

export interface ParsedSet {
  reps: number | null;
  durationSeconds: number | null;
  weightKg: number | null;
}

export type ParseResult = { ok: true; value: ParsedSet } | { ok: false; errors: Partial<Record<keyof SetInput, string>> };

/** Validates what the user typed for one set, mirroring the backend's rules (reps XOR duration, weight 0–999.99). */
export function parseSetInput(mode: SetMode, input: SetInput): ParseResult {
  const errors: Partial<Record<keyof SetInput, string>> = {};
  let reps: number | null = null;
  let durationSeconds: number | null = null;
  let weightKg: number | null = null;

  if (mode === "reps") {
    if (!/^\d+$/.test(input.reps.trim()) || Number(input.reps) < 1) errors.reps = "Whole number of reps";
    else reps = Number(input.reps);
  } else if (!/^\d+$/.test(input.seconds.trim()) || Number(input.seconds) < 1) {
    errors.seconds = "Whole seconds";
  } else {
    durationSeconds = Number(input.seconds);
  }

  const weight = input.weight.trim().replace(",", ".");
  if (weight !== "") {
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(weight)) errors.weight = "0–999.99 kg";
    else weightKg = Number(weight);
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value: { reps, durationSeconds, weightKg } };
}
