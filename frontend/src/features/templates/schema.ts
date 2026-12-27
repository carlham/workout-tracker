import { z } from "zod";
import type { Template, TemplateRequest } from "@/lib/api/types";

/** Form fields are strings, because that's what inputs produce; they're converted on submit. */
const exerciseRow = z
  .object({
    exerciseId: z.string().min(1, "Choose an exercise"),
    sets: z.string(),
    mode: z.enum(["reps", "time"]),
    repsMin: z.string(),
    repsMax: z.string(),
    seconds: z.string(),
    restSeconds: z.string(),
  })
  .superRefine((row, ctx) => {
    const positiveInt = (value: string) => /^\d+$/.test(value) && Number(value) > 0;

    if (!positiveInt(row.sets) || Number(row.sets) > 20) {
      ctx.addIssue({ code: "custom", path: ["sets"], message: "1–20 sets" });
    }
    if (row.mode === "reps") {
      if (!positiveInt(row.repsMin)) ctx.addIssue({ code: "custom", path: ["repsMin"], message: "Enter min reps" });
      if (!positiveInt(row.repsMax)) ctx.addIssue({ code: "custom", path: ["repsMax"], message: "Enter max reps" });
      if (positiveInt(row.repsMin) && positiveInt(row.repsMax) && Number(row.repsMin) > Number(row.repsMax)) {
        ctx.addIssue({ code: "custom", path: ["repsMax"], message: "Max must be at least min" });
      }
    } else if (!positiveInt(row.seconds)) {
      ctx.addIssue({ code: "custom", path: ["seconds"], message: "Enter seconds" });
    }
    if (row.restSeconds !== "" && !/^\d+$/.test(row.restSeconds)) {
      ctx.addIssue({ code: "custom", path: ["restSeconds"], message: "Whole seconds" });
    }
  });

export const templateSchema = z.object({
  name: z.string().trim().min(1, "Give the template a name").max(200, "At most 200 characters"),
  comment: z.string().max(1000, "At most 1000 characters"),
  isPublic: z.boolean(),
  exercises: z.array(exerciseRow).min(1, "Add at least one exercise"),
});

export type TemplateFormValues = z.infer<typeof templateSchema>;
export type ExerciseRowValues = TemplateFormValues["exercises"][number];

export const emptyExerciseRow: ExerciseRowValues = {
  exerciseId: "",
  sets: "3",
  mode: "reps",
  repsMin: "8",
  repsMax: "12",
  seconds: "",
  restSeconds: "",
};

export const emptyTemplateValues: TemplateFormValues = { name: "", comment: "", isPublic: false, exercises: [emptyExerciseRow] };

export function toTemplateRequest(values: TemplateFormValues): TemplateRequest {
  return {
    name: values.name.trim(),
    comment: values.comment.trim() || null,
    isPublic: values.isPublic,
    exercises: values.exercises.map((row) => ({
      exerciseId: Number(row.exerciseId),
      targetSets: Number(row.sets),
      targetRepsMin: row.mode === "reps" ? Number(row.repsMin) : null,
      targetRepsMax: row.mode === "reps" ? Number(row.repsMax) : null,
      targetSeconds: row.mode === "time" ? Number(row.seconds) : null,
      restSeconds: row.restSeconds === "" ? null : Number(row.restSeconds),
    })),
  };
}

export function fromTemplate(template: Template): TemplateFormValues {
  return {
    name: template.name,
    comment: template.comment ?? "",
    isPublic: template.isPublic,
    exercises: [...template.exercises]
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        exerciseId: String(item.exerciseId),
        sets: String(item.targetSets),
        mode: item.targetSeconds != null ? "time" : "reps",
        repsMin: item.targetRepsMin?.toString() ?? "",
        repsMax: item.targetRepsMax?.toString() ?? "",
        seconds: item.targetSeconds?.toString() ?? "",
        restSeconds: item.restSeconds?.toString() ?? "",
      })),
  };
}
