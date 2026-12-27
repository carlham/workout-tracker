"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/field";
import { ErrorState, FormError, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useExercises } from "@/features/exercises/queries";
import { useTemplate } from "@/features/templates/queries";
import { isApiError } from "@/lib/api/errors";
import type { Session } from "@/lib/api/types";
import { formatDateTime, fromDateTimeLocal, optionalNumber, toDateTimeLocal } from "@/lib/utils";
import { formatVolume, groupSets, sessionStats } from "./grouping";
import { useDeleteSession, useSession, useUpdateSession } from "./queries";
import { ExerciseSection } from "./set-logger";

export function SessionDetail() {
  const params = useParams<{ id: string }>();
  const session = useSession(Number(params.id));

  if (session.isPending) return <LoadingState />;
  if (session.isError) {
    return isApiError(session.error) && session.error.status === 404 ? (
      <ErrorState error={new Error("This workout doesn't exist.")} />
    ) : (
      <ErrorState error={session.error} onRetry={() => session.refetch()} />
    );
  }
  return <SessionView session={session.data} />;
}

function SessionView({ session }: { session: Session }) {
  const router = useRouter();
  const toast = useToast();
  const template = useTemplate(session.templateId);
  const exercises = useExercises();
  const remove = useDeleteSession();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [added, setAdded] = useState<{ id: number; name: string }[]>([]);
  const [pick, setPick] = useState("");

  // The template may have been deleted since the session started; then it's just a free-form session.
  const groups = useMemo(() => groupSets(session.sets, template.data, added), [session.sets, template.data, added]);
  const stats = sessionStats(session);
  const title = session.name || template.data?.name || "Workout";

  const available = (exercises.data ?? []).filter((exercise) => !groups.some((group) => group.exerciseId === exercise.id));

  return (
    <>
      <PageHeader
        title={title}
        description={[formatDateTime(session.performedAt), session.durationMinutes ? `${session.durationMinutes} min` : null].filter(Boolean).join(" · ")}
        actions={
          <>
            <Link href="/sessions">
              <Button variant="secondary">Back</Button>
            </Link>
            <Button variant="secondary" onClick={() => setEditing(true)}>
              Edit details
            </Button>
            <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
              Delete
            </Button>
          </>
        }
      />

      {session.comment && <p className="mb-4 whitespace-pre-wrap text-sm text-muted">{session.comment}</p>}

      <dl className="mb-6 grid grid-cols-3 gap-3">
        {[
          ["Sets", String(stats.sets)],
          ["Exercises", String(stats.exercises)],
          ["Volume", formatVolume(stats.volumeKg)],
        ].map(([label, value]) => (
          <Card key={label} className="text-center">
            <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
            <dd className="text-xl font-semibold">{value}</dd>
          </Card>
        ))}
      </dl>

      <div className="flex flex-col gap-4">
        {groups.map((group) => (
          <ExerciseSection key={group.exerciseId} sessionId={session.id} group={group} />
        ))}
      </div>

      <Card className="mt-4">
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const exercise = exercises.data?.find((candidate) => String(candidate.id) === pick);
            if (exercise) setAdded((current) => [...current, { id: exercise.id, name: exercise.name }]);
            setPick("");
          }}
        >
          <Select label="Add another exercise" className="flex-1" value={pick} onChange={(event) => setPick(event.target.value)}>
            <option value="">Choose an exercise…</option>
            {available.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </Select>
          <Button type="submit" variant="secondary" disabled={!pick}>
            Add
          </Button>
        </form>
      </Card>

      {editing && <EditSessionDialog session={session} open onClose={() => setEditing(false)} />}

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete workout?"
        message="This workout and all of its logged sets will be permanently deleted."
        loading={remove.isPending}
        error={<FormError error={remove.error} />}
        onClose={() => {
          setConfirmingDelete(false);
          remove.reset();
        }}
        onConfirm={() =>
          remove.mutate(session.id, {
            onSuccess: () => {
              toast.success("Workout deleted");
              router.replace("/sessions");
            },
          })
        }
      />
    </>
  );
}

function EditSessionDialog({ session, open, onClose }: { session: Session; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const update = useUpdateSession(session.id);
  const [name, setName] = useState(session.name ?? "");
  const [comment, setComment] = useState(session.comment ?? "");
  const [duration, setDuration] = useState(session.durationMinutes?.toString() ?? "");
  const [performedAt, setPerformedAt] = useState(toDateTimeLocal(session.performedAt));

  const durationValue = optionalNumber(duration);
  const durationInvalid = duration !== "" && (durationValue === undefined || !Number.isInteger(durationValue) || durationValue < 1);

  return (
    <Dialog open={open} onClose={onClose} title="Edit workout details">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate(
            {
              name: name.trim() || null,
              comment: comment.trim() || null,
              durationMinutes: durationValue ?? null,
              performedAt: fromDateTimeLocal(performedAt),
            },
            {
              onSuccess: () => {
                toast.success("Workout updated");
                onClose();
              },
            },
          )
        }}
      >
        <FormError error={update.error} />
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
        <Input label="Date and time" type="datetime-local" value={performedAt} onChange={(e) => setPerformedAt(e.target.value)} required />
        <Input
          label="Duration (minutes)"
          inputMode="numeric"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          error={durationInvalid ? "Whole minutes, at least 1" : undefined}
        />
        <Textarea label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={update.isPending} disabled={durationInvalid || !performedAt}>
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
