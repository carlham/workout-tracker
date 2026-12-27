"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/field";
import { ErrorState, FormError, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-provider";
import { useCreateMuscleGroup, useExercises, useMuscleGroups } from "./queries";
import { MuscleBadges } from "./muscle-badges";

type Scope = "all" | "preset" | "mine";

export function ExerciseList() {
  const { user } = useAuth();
  const exercises = useExercises();
  const muscleGroups = useMuscleGroups();
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [addingGroup, setAddingGroup] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (exercises.data ?? []).filter(
      (exercise) =>
        (!term || exercise.name.toLowerCase().includes(term)) &&
        (!muscle || exercise.muscleGroups.some((group) => String(group.id) === muscle)) &&
        (scope === "all" || (scope === "preset" ? exercise.preset : !exercise.preset)),
    );
  }, [exercises.data, search, muscle, scope]);

  return (
    <>
      <PageHeader
        title="Exercises"
        description="Preset exercises plus your own custom ones."
        actions={
          <>
            {user?.role === "ADMIN" && (
              <Button variant="secondary" onClick={() => setAddingGroup(true)}>
                Add muscle group
              </Button>
            )}
            <Link href="/exercises/new">
              <Button>New exercise</Button>
            </Link>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input label="Search" type="search" placeholder="Bench press…" value={search} onChange={(event) => setSearch(event.target.value)} />
        <Select label="Muscle group" value={muscle} onChange={(event) => setMuscle(event.target.value)}>
          <option value="">All muscle groups</option>
          {muscleGroups.data?.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </Select>
        <Select label="Show" value={scope} onChange={(event) => setScope(event.target.value as Scope)}>
          <option value="all">All exercises</option>
          <option value="preset">Presets</option>
          <option value="mine">My exercises</option>
        </Select>
      </div>

      {exercises.isPending ? (
        <LoadingState />
      ) : exercises.isError ? (
        <ErrorState error={exercises.error} onRetry={() => exercises.refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No exercises found"
          description="Try a different search, or create your own exercise."
          action={
            <Link href="/exercises/new">
              <Button>New exercise</Button>
            </Link>
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((exercise) => (
            <li key={exercise.id}>
              <Link href={`/exercises/${exercise.id}`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
                <Card className="h-full transition hover:border-primary">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h2 className="font-medium">{exercise.name}</h2>
                    {!exercise.preset && <Badge tone="success">Mine</Badge>}
                  </div>
                  <MuscleBadges exercise={exercise} />
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <AddMuscleGroupDialog open={addingGroup} onClose={() => setAddingGroup(false)} />
    </>
  );
}

function AddMuscleGroupDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const create = useCreateMuscleGroup();
  const toast = useToast();

  return (
    <Dialog open={open} onClose={onClose} title="Add muscle group">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate(name.trim(), {
            onSuccess: () => {
              toast.success(`Added ${name.trim()}`);
              setName("");
              onClose();
            },
          });
        }}
      >
        <FormError error={create.error} />
        <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required autoFocus />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending} disabled={!name.trim()}>
            Add
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
