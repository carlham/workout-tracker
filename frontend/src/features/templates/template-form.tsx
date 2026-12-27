"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { forwardRef, type SelectHTMLAttributes } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/field";
import { ErrorState, FormError, LoadingState } from "@/components/ui/states";
import { useExercises } from "@/features/exercises/queries";
import type { Exercise } from "@/lib/api/types";
import { emptyExerciseRow, emptyTemplateValues, templateSchema, toTemplateRequest, type TemplateFormValues } from "./schema";

interface TemplateFormProps {
  initialValues?: TemplateFormValues;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (request: ReturnType<typeof toTemplateRequest>) => void;
}

/** Shared by "new template" and "edit template": updating replaces the whole template. */
export function TemplateForm({ initialValues = emptyTemplateValues, submitLabel, pending, error, onSubmit }: TemplateFormProps) {
  const router = useRouter();
  const exercises = useExercises();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TemplateFormValues>({ resolver: zodResolver(templateSchema), defaultValues: initialValues });
  const { fields, append, remove, move } = useFieldArray({ control, name: "exercises" });
  const rows = useWatch({ control, name: "exercises" });

  if (exercises.isPending) return <LoadingState />;
  if (exercises.isError) return <ErrorState error={exercises.error} onRetry={() => exercises.refetch()} />;

  const byId = new Map(exercises.data.map((exercise) => [String(exercise.id), exercise]));
  const presets = exercises.data.filter((exercise) => exercise.preset);
  const mine = exercises.data.filter((exercise) => !exercise.preset);

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={handleSubmit((values) => {
        if (values.isPublic) {
          const privateRow = values.exercises.findIndex((row) => byId.get(row.exerciseId)?.preset === false);
          if (privateRow >= 0) {
            setError(`exercises.${privateRow}.exerciseId`, { message: "Public templates can only use preset exercises" });
            return;
          }
        }
        onSubmit(toTemplateRequest(values));
      })}
    >
      <FormError error={error} />

      <Card className="flex flex-col gap-4">
        <Input label="Name" error={errors.name?.message} {...register("name")} />
        <Textarea label="Comment" error={errors.comment?.message} {...register("comment")} />
        <Checkbox
          label="Make this template public"
          hint="Anyone can view and copy it. Public templates can only contain preset exercises."
          {...register("isPublic")}
        />
      </Card>

      <section aria-labelledby="exercises-heading" className="flex flex-col gap-3">
        <h2 id="exercises-heading" className="text-lg font-semibold">
          Exercises
        </h2>
        {typeof errors.exercises?.message === "string" && <p role="alert" className="text-sm text-danger">{errors.exercises.message}</p>}
        {errors.exercises?.root?.message && <p role="alert" className="text-sm text-danger">{errors.exercises.root.message}</p>}

        {fields.map((field, index) => {
          const rowErrors = errors.exercises?.[index];
          const mode = rows?.[index]?.mode ?? "reps";
          return (
            <Card key={field.id} className="flex flex-col gap-3" role="group" aria-label={`Exercise ${index + 1}`}>
              <div className="flex items-end gap-2">
                <ExerciseSelect
                  label={`Exercise ${index + 1}`}
                  presets={presets}
                  mine={mine}
                  error={rowErrors?.exerciseId?.message}
                  {...register(`exercises.${index}.exerciseId`)}
                />
                <Button variant="ghost" aria-label={`Move exercise ${index + 1} up`} disabled={index === 0} onClick={() => move(index, index - 1)}>
                  ↑
                </Button>
                <Button variant="ghost" aria-label={`Move exercise ${index + 1} down`} disabled={index === fields.length - 1} onClick={() => move(index, index + 1)}>
                  ↓
                </Button>
                <Button variant="ghost" aria-label={`Remove exercise ${index + 1}`} disabled={fields.length === 1} onClick={() => remove(index)}>
                  ✕
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Input label="Sets" inputMode="numeric" error={rowErrors?.sets?.message} {...register(`exercises.${index}.sets`)} />
                <Select label="Target" {...register(`exercises.${index}.mode`)}>
                  <option value="reps">Reps</option>
                  <option value="time">Time</option>
                </Select>
                {mode === "reps" ? (
                  <>
                    <Input label="Min reps" inputMode="numeric" error={rowErrors?.repsMin?.message} {...register(`exercises.${index}.repsMin`)} />
                    <Input label="Max reps" inputMode="numeric" error={rowErrors?.repsMax?.message} {...register(`exercises.${index}.repsMax`)} />
                  </>
                ) : (
                  <Input label="Seconds" inputMode="numeric" error={rowErrors?.seconds?.message} {...register(`exercises.${index}.seconds`)} />
                )}
                <Input
                  label="Rest (s)"
                  inputMode="numeric"
                  placeholder="Optional"
                  error={rowErrors?.restSeconds?.message}
                  {...register(`exercises.${index}.restSeconds`)}
                />
              </div>
            </Card>
          );
        })}

        <div>
          <Button variant="secondary" onClick={() => append(emptyExerciseRow)}>
            Add exercise
          </Button>
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}


const ExerciseSelect = forwardRef<
  HTMLSelectElement,
  { label: string; error?: string; presets: Exercise[]; mine: Exercise[] } & SelectHTMLAttributes<HTMLSelectElement>
>(function ExerciseSelect({ label, error, presets, mine, ...props }, ref) {
  return (
    <Select label={label} error={error} className="flex-1" ref={ref} {...props}>
      <option value="">Choose an exercise…</option>
      <optgroup label="Presets">
        {presets.map((exercise) => (
          <option key={exercise.id} value={exercise.id}>
            {exercise.name}
          </option>
        ))}
      </optgroup>
      {mine.length > 0 && (
        <optgroup label="My exercises">
          {mine.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </optgroup>
      )}
    </Select>
  );
});
