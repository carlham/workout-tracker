import { describe, expect, it } from "vitest";
import type { SessionSet, Template } from "@/lib/api/types";
import { groupSets, sessionStats } from "./grouping";

const set = (id: number, exerciseId: number, setNumber: number, reps: number | null, weightKg: number | null, durationSeconds: number | null = null): SessionSet => ({
  id,
  exerciseId,
  exerciseName: `Exercise ${exerciseId}`,
  setNumber,
  reps,
  weightKg,
  durationSeconds,
});

const template: Template = {
  id: 1,
  ownerId: 1,
  name: "Push",
  comment: null,
  isPublic: false,
  copiedFromId: null,
  exercises: [
    { position: 2, exerciseId: 20, exerciseName: "Exercise 20", targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, targetSeconds: null, restSeconds: null },
    { position: 1, exerciseId: 10, exerciseName: "Exercise 10", targetSets: 5, targetRepsMin: 5, targetRepsMax: 5, targetSeconds: null, restSeconds: null },
  ],
};

describe("groupSets", () => {
  it("lists template exercises first, in order, even with no sets logged", () => {
    const groups = groupSets([], template);

    expect(groups.map((group) => group.exerciseId)).toEqual([10, 20]);
    expect(groups[0].target?.targetSets).toBe(5);
    expect(groups.every((group) => group.sets.length === 0)).toBe(true);
  });

  it("puts logged sets under their exercise ordered by set number", () => {
    const groups = groupSets([set(3, 10, 2, 5, 100), set(2, 10, 1, 5, 95), set(4, 99, 1, 10, null)], template);

    expect(groups.map((group) => group.exerciseId)).toEqual([10, 20, 99]);
    expect(groups[0].sets.map((s) => s.setNumber)).toEqual([1, 2]);
    expect(groups[2].target).toBeNull();
  });

  it("includes exercises that were added but not logged yet, without duplicating", () => {
    const groups = groupSets([set(1, 10, 1, 5, 100)], null, [
      { id: 10, name: "Exercise 10" },
      { id: 55, name: "Exercise 55" },
    ]);

    expect(groups.map((group) => group.exerciseId)).toEqual([10, 55]);
  });
});

describe("sessionStats", () => {
  it("sums volume for weighted rep sets and ignores timed or unweighted sets", () => {
    const stats = sessionStats({ sets: [set(1, 1, 1, 10, 50), set(2, 1, 2, 8, 52.5), set(3, 2, 1, 15, null), set(4, 3, 1, null, null, 60)] });

    expect(stats).toEqual({ sets: 4, exercises: 3, volumeKg: 500 + 420 });
  });
});
