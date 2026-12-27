import { describe, expect, it } from "vitest";
import type { Template } from "@/lib/api/types";
import { emptyExerciseRow, fromTemplate, templateSchema, toTemplateRequest, type TemplateFormValues } from "./schema";

const valid: TemplateFormValues = {
  name: "  Push day ",
  comment: "",
  isPublic: false,
  exercises: [
    { ...emptyExerciseRow, exerciseId: "5" },
    { ...emptyExerciseRow, exerciseId: "9", sets: "3", mode: "time", seconds: "60", restSeconds: "90" },
  ],
};

describe("templateSchema", () => {
  it("accepts a rep range and a timed exercise", () => {
    expect(templateSchema.safeParse(valid).success).toBe(true);
  });

  it("requires at least one exercise", () => {
    expect(templateSchema.safeParse({ ...valid, exercises: [] }).success).toBe(false);
  });

  it("rejects max reps below min reps", () => {
    const result = templateSchema.safeParse({ ...valid, exercises: [{ ...emptyExerciseRow, exerciseId: "5", repsMin: "12", repsMax: "8" }] });
    expect(result.success).toBe(false);
  });

  it("rejects more than 20 sets and a missing exercise", () => {
    const result = templateSchema.safeParse({ ...valid, exercises: [{ ...emptyExerciseRow, sets: "21" }] });
    expect(result.success).toBe(false);
  });

  it("requires seconds in time mode", () => {
    const result = templateSchema.safeParse({ ...valid, exercises: [{ ...emptyExerciseRow, exerciseId: "5", mode: "time" }] });
    expect(result.success).toBe(false);
  });
});

describe("toTemplateRequest", () => {
  it("sends reps or seconds, never both", () => {
    const request = toTemplateRequest(valid);

    expect(request.name).toBe("Push day");
    expect(request.exercises[0]).toEqual({
      exerciseId: 5,
      targetSets: 3,
      targetRepsMin: 8,
      targetRepsMax: 12,
      targetSeconds: null,
      restSeconds: null,
    });
    expect(request.exercises[1]).toMatchObject({ targetRepsMin: null, targetRepsMax: null, targetSeconds: 60, restSeconds: 90 });
  });
});

describe("fromTemplate", () => {
  it("restores form values in position order", () => {
    const template: Template = {
      id: 1,
      ownerId: 1,
      name: "Legs",
      comment: null,
      isPublic: true,
      copiedFromId: null,
      exercises: [
        { position: 2, exerciseId: 8, exerciseName: "Plank", targetSets: 3, targetRepsMin: null, targetRepsMax: null, targetSeconds: 45, restSeconds: null },
        { position: 1, exerciseId: 7, exerciseName: "Squat", targetSets: 5, targetRepsMin: 5, targetRepsMax: 5, targetSeconds: null, restSeconds: 120 },
      ],
    };

    const values = fromTemplate(template);

    expect(values.exercises.map((row) => row.exerciseId)).toEqual(["7", "8"]);
    expect(values.exercises[1]).toMatchObject({ mode: "time", seconds: "45" });
    expect(templateSchema.safeParse(values).success).toBe(true);
  });
});
