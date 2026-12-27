import { describe, expect, it } from "vitest";
import { parseSetInput } from "./set-input";

describe("parseSetInput", () => {
  it("parses reps with a decimal weight, accepting a comma", () => {
    expect(parseSetInput("reps", { reps: "8", seconds: "", weight: "82,5" })).toEqual({
      ok: true,
      value: { reps: 8, durationSeconds: null, weightKg: 82.5 },
    });
  });

  it("allows bodyweight sets without a weight", () => {
    expect(parseSetInput("reps", { reps: "12", seconds: "", weight: "" })).toMatchObject({ ok: true, value: { weightKg: null } });
  });

  it("parses timed sets", () => {
    expect(parseSetInput("time", { reps: "", seconds: "60", weight: "" })).toEqual({
      ok: true,
      value: { reps: null, durationSeconds: 60, weightKg: null },
    });
  });

  it("rejects zero reps, fractional reps and missing seconds", () => {
    expect(parseSetInput("reps", { reps: "0", seconds: "", weight: "" }).ok).toBe(false);
    expect(parseSetInput("reps", { reps: "2.5", seconds: "", weight: "" }).ok).toBe(false);
    expect(parseSetInput("time", { reps: "", seconds: "", weight: "" }).ok).toBe(false);
  });

  it("rejects weights the API can't store", () => {
    expect(parseSetInput("reps", { reps: "5", seconds: "", weight: "1000" }).ok).toBe(false);
    expect(parseSetInput("reps", { reps: "5", seconds: "", weight: "20.555" }).ok).toBe(false);
    expect(parseSetInput("reps", { reps: "5", seconds: "", weight: "-5" }).ok).toBe(false);
  });
});
