"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/field";
import { ErrorState, FormError, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { isApiError } from "@/lib/api/errors";
import type { Exercise } from "@/lib/api/types";
import { MuscleBadges } from "./muscle-badges";
import { useDeleteExercise, useExercise, useUpdateExercise } from "./queries";

const schema = z.object({
  name: z.string().trim().min(1, "Give the exercise a name").max(200, "At most 200 characters"),
  comment: z.string().max(1000, "At most 1000 characters"),
  description: z.string().max(1000, "At most 1000 characters"),
});
type Values = z.infer<typeof schema>;

export function ExerciseDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { user } = useAuth();
  const exercise = useExercise(id);

  if (exercise.isPending) return <LoadingState />;
  if (exercise.isError) {
    return isApiError(exercise.error) && exercise.error.status === 404 ? (
      <ErrorState error={new Error("This exercise doesn't exist, or you don't have access to it.")} />
    ) : (
      <ErrorState error={exercise.error} onRetry={() => exercise.refetch()} />
    );
  }

  const canChange = !exercise.data.preset || user?.role === "ADMIN";
  return <ExerciseView exercise={exercise.data} canChange={canChange} />;
}

function ExerciseView({ exercise, canChange }: { exercise: Exercise; canChange: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const remove = useDeleteExercise();

  return (
    <>
      <PageHeader
        title={exercise.name}
        actions={
          <>
            <Link href="/exercises">
              <Button variant="secondary">Back</Button>
            </Link>
            {canChange && !editing && (
              <>
                <Button variant="secondary" onClick={() => setEditing(true)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
                  Delete
                </Button>
              </>
            )}
          </>
        }
      />

      {editing ? (
        <EditExerciseForm exercise={exercise} onDone={() => setEditing(false)} />
      ) : (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge tone={exercise.preset ? "primary" : "success"}>{exercise.preset ? "Preset" : "Custom"}</Badge>
          </div>
          <MuscleBadges exercise={exercise} />
          {exercise.description && (
            <section>
              <h2 className="mb-1 text-sm font-medium text-muted">Description</h2>
              <p className="whitespace-pre-wrap">{exercise.description}</p>
            </section>
          )}
          {exercise.comment && (
            <section>
              <h2 className="mb-1 text-sm font-medium text-muted">Comment</h2>
              <p className="whitespace-pre-wrap">{exercise.comment}</p>
            </section>
          )}
          {!exercise.description && !exercise.comment && <p className="text-sm text-muted">No description yet.</p>}
          {canChange && <p className="text-xs text-muted">Muscle groups can&apos;t be changed after creation. Create a new exercise if they&apos;re wrong.</p>}
        </Card>
      )}

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete exercise?"
        message={`“${exercise.name}” will be permanently deleted. Exercises that are used in a template or a logged workout can't be deleted.`}
        loading={remove.isPending}
        error={<FormError error={remove.error && (isApiError(remove.error) && remove.error.status === 409 ? new Error("This exercise is used in a template or a logged workout, so it can't be deleted.") : remove.error)} />}
        onClose={() => {
          setConfirmingDelete(false);
          remove.reset();
        }}
        onConfirm={() =>
          remove.mutate(exercise.id, {
            onSuccess: () => {
              toast.success("Exercise deleted");
              router.replace("/exercises");
            },
          })
        }
      />
    </>
  );
}

function EditExerciseForm({ exercise, onDone }: { exercise: Exercise; onDone: () => void }) {
  const toast = useToast();
  const update = useUpdateExercise(exercise.id);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: exercise.name, comment: exercise.comment ?? "", description: exercise.description ?? "" },
  });

  return (
    <Card>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit((values) =>
          update.mutate(
            { name: values.name.trim(), comment: values.comment.trim() || null, description: values.description.trim() || null },
            {
              onSuccess: () => {
                toast.success("Exercise updated");
                onDone();
              },
            },
          ),
        )}
      >
        <FormError error={update.error} />
        <Input label="Name" error={errors.name?.message} {...register("name")} />
        <Textarea label="Description" error={errors.description?.message} {...register("description")} />
        <Textarea label="Comment" error={errors.comment?.message} {...register("comment")} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" loading={update.isPending}>
            Save
          </Button>
        </div>
      </form>
    </Card>
  );
}
