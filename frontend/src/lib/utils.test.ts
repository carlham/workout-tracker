import { describe, expect, it } from "vitest";
import { formatDuration, formatTarget, fromDateTimeLocal, optionalNumber, toDateTimeLocal } from "./utils";

describe("formatTarget", () => {
  it("shows a rep range", () => {
    expect(formatTarget({ targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, targetSeconds: null })).toBe("3 × 8–12");
  });

  it("collapses an equal range to a fixed number", () => {
    expect(formatTarget({ targetSets: 5, targetRepsMin: 5, targetRepsMax: 5, targetSeconds: null })).toBe("5 × 5");
  });

  it("shows a duration for timed exercises", () => {
    expect(formatTarget({ targetSets: 3, targetRepsMin: null, targetRepsMax: null, targetSeconds: 60 })).toBe("3 × 1 min");
  });
});

describe("formatDuration", () => {
  it("formats seconds and minutes", () => {
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(90)).toBe("1 min 30 s");
  });
});

describe("datetime-local conversion", () => {
  it("round-trips an instant", () => {
    const iso = "2026-03-05T17:30:00.000Z";
    expect(fromDateTimeLocal(toDateTimeLocal(iso))).toBe(iso);
  });
});

describe("optionalNumber", () => {
  it("treats empty input as unset", () => {
    expect(optionalNumber("")).toBeUndefined();
    expect(optionalNumber(null)).toBeUndefined();
    expect(optionalNumber("12")).toBe(12);
    expect(optionalNumber("abc")).toBeUndefined();
  });
});
