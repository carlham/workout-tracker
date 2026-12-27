"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import { FormError } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCreateExercise, useMuscleGroups } from "./queries";

const schema = z.object({
  name: z.string().trim().min(1, "Give the exercise a name").max(200, "At most 200 characters"),
  comment: z.string().max(1000, "At most 1000 characters"),
  description: z.string().max(1000, "At most 1000 characters"),
  muscleGroups: z
    .array(z.object({ muscleGroupId: z.string().min(1, "Choose a muscle group"), role: z.enum(["PRIMARY", "SECONDARY"]) }))
    .min(1, "Add at least one muscle group")
    .refine((rows) => new Set(rows.map((row) => row.muscleGroupId)).size === rows.length, "Each muscle group can only be used once"),
});

type Values = z.infer<typeof schema>;

export function CreateExerciseForm() {
  const router = useRouter();
  const toast = useToast();
  const muscleGroups = useMuscleGroups();
  const create = useCreateExercise();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", comment: "", description: "", muscleGroups: [{ muscleGroupId: "", role: "PRIMARY" }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "muscleGroups" });

  return (
    <Card>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit((values) =>
          create.mutate(
            {
              name: values.name.trim(),
              comment: values.comment.trim() || null,
              description: values.description.trim() || null,
              muscleGroups: values.muscleGroups.map((row) => ({ muscleGroupId: Number(row.muscleGroupId), role: row.role })),
            },
            {
              onSuccess: (exercise) => {
                toast.success("Exercise created");
                router.push(`/exercises/${exercise.id}`);
              },
            },
          ),
        )}
      >
        <FormError error={create.error} />
        <Input label="Name" error={errors.name?.message} {...register("name")} />
        <Textarea label="Description" hint="How to perform it: technique cues." error={errors.description?.message} {...register("description")} />
        <Textarea label="Comment" hint="Your own notes." error={errors.comment?.message} {...register("comment")} />

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-sm font-medium">Muscle groups</legend>
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-2">
              <Select
                label={`Muscle group ${index + 1}`}
                className="flex-1"
                error={errors.muscleGroups?.[index]?.muscleGroupId?.message}
                {...register(`muscleGroups.${index}.muscleGroupId`)}
              >
                <option value="">Choose…</option>
                {muscleGroups.data?.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
              <Controller
                control={control}
                name={`muscleGroups.${index}.role`}
                render={({ field: roleField }) => (
                  <Select label="Role" value={roleField.value} onChange={roleField.onChange} onBlur={roleField.onBlur} ref={roleField.ref}>
                    <option value="PRIMARY">Primary</option>
                    <option value="SECONDARY">Secondary</option>
                  </Select>
                )}
              />
              <Button variant="ghost" aria-label={`Remove muscle group ${index + 1}`} disabled={fields.length === 1} onClick={() => remove(index)}>
                ✕
              </Button>
            </div>
          ))}
          {typeof errors.muscleGroups?.message === "string" && <p role="alert" className="text-sm text-danger">{errors.muscleGroups.message}</p>}
          {errors.muscleGroups?.root?.message && <p role="alert" className="text-sm text-danger">{errors.muscleGroups.root.message}</p>}
          <div>
            <Button variant="secondary" size="sm" onClick={() => append({ muscleGroupId: "", role: "SECONDARY" })}>
              Add muscle group
            </Button>
          </div>
        </fieldset>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Create exercise
          </Button>
        </div>
      </form>
    </Card>
  );
}
