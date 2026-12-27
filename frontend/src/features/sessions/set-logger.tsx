"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { FormError } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import type { SessionSet } from "@/lib/api/types";
import { cn, formatDuration, formatTarget, formatWeight } from "@/lib/utils";
import type { ExerciseGroup } from "./grouping";
import { parseSetInput, type SetInput, type SetMode } from "./set-input";
import { useSessionSets } from "./queries";

function describeSet(set: SessionSet): string {
  const effort = set.durationSeconds != null ? formatDuration(set.durationSeconds) : `${set.reps} reps`;
  return set.weightKg != null ? `${effort} × ${formatWeight(set.weightKg)}` : effort;
}

/** The input mode for a group: a template's target decides, then existing sets, otherwise reps. */
function inferMode(group: ExerciseGroup): SetMode {
  if (group.target) return group.target.targetSeconds != null ? "time" : "reps";
  const last = group.sets.at(-1);
  return last?.durationSeconds != null ? "time" : "reps";
}

function SetFields({
  mode,
  value,
  errors,
  onChange,
}: {
  mode: SetMode;
  value: SetInput;
  errors: Partial<Record<keyof SetInput, string>>;
  onChange: (value: SetInput) => void;
}) {
  return (
    <div className="grid flex-1 grid-cols-2 gap-2">
      {mode === "reps" ? (
        <Input label="Reps" inputMode="numeric" value={value.reps} error={errors.reps} onChange={(e) => onChange({ ...value, reps: e.target.value })} />
      ) : (
        <Input label="Seconds" inputMode="numeric" value={value.seconds} error={errors.seconds} onChange={(e) => onChange({ ...value, seconds: e.target.value })} />
      )}
      <Input
        label="Weight (kg)"
        inputMode="decimal"
        placeholder="Optional"
        value={value.weight}
        error={errors.weight}
        onChange={(e) => onChange({ ...value, weight: e.target.value })}
      />
    </div>
  );
}

function AddSetForm({ sessionId, group, mode }: { sessionId: number; group: ExerciseGroup; mode: SetMode }) {
  const { add } = useSessionSets(sessionId);
  const last = group.sets.at(-1);
  const [input, setInput] = useState<SetInput>({
    reps: last?.reps?.toString() ?? group.target?.targetRepsMax?.toString() ?? "",
    seconds: last?.durationSeconds?.toString() ?? group.target?.targetSeconds?.toString() ?? "",
    weight: last?.weightKg?.toString() ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SetInput, string>>>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseSetInput(mode, input);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    add.mutate({ exerciseId: group.exerciseId, ...parsed.value });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2 border-t border-rule pt-3" aria-label={`Log a set of ${group.exerciseName}`}>
      <FormError error={add.error} />
      <div className="flex items-end gap-2">
        <SetFields mode={mode} value={input} errors={errors} onChange={setInput} />
        <Button type="submit" loading={add.isPending} className="mb-px">
          Log set
        </Button>
      </div>
    </form>
  );
}

function SetRow({ sessionId, set }: { sessionId: number; set: SessionSet }) {
  const { update, remove } = useSessionSets(sessionId);
  const toast = useToast();
  const mode: SetMode = set.durationSeconds != null ? "time" : "reps";
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState<SetInput>({
    reps: set.reps?.toString() ?? "",
    seconds: set.durationSeconds?.toString() ?? "",
    weight: set.weightKg?.toString() ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SetInput, string>>>({});

  if (editing) {
    return (
      <li>
        <form
          noValidate
          aria-label={`Edit set ${set.setNumber}`}
          className="flex flex-col gap-2 border border-dashed border-border bg-rule p-3"
          onSubmit={(event) => {
            event.preventDefault();
            const parsed = parseSetInput(mode, input);
            if (!parsed.ok) {
              setErrors(parsed.errors);
              return;
            }
            setErrors({});
            update.mutate({ setId: set.id, request: parsed.value }, { onSuccess: () => setEditing(false) });
          }}
        >
          <FormError error={update.error} />
          <div className="flex items-end gap-2">
            <SetFields mode={mode} value={input} errors={errors} onChange={setInput} />
            <Button type="submit" size="sm" loading={update.isPending} className="mb-px">
              Save
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)} className="mb-px">
              Cancel
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-2 py-1.5">
      <span>
        <span className="label mr-3 inline-block w-14">Set {set.setNumber}</span>
        <span className="font-mono font-medium">{describeSet(set)}</span>
      </span>
      <span className="flex gap-1">
        <Button variant="ghost" size="sm" aria-label={`Edit set ${set.setNumber}`} onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Delete set ${set.setNumber}`}
          loading={remove.isPending}
          onClick={() => remove.mutate(set.id, { onError: () => toast.error("Could not delete the set") })}
        >
          Delete
        </Button>
      </span>
    </li>
  );
}

export function ExerciseSection({ sessionId, group }: { sessionId: number; group: ExerciseGroup }) {
  const inferred = inferMode(group);
  // Ad-hoc exercises without sets yet can be logged either way; otherwise the mode is fixed.
  const [chosen, setChosen] = useState<SetMode | null>(null);
  const canChooseMode = !group.target && group.sets.length === 0;
  const mode = canChooseMode ? (chosen ?? inferred) : inferred;
  const target = group.target;
  const done = target ? group.sets.length >= target.targetSets : false;

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">{group.exerciseName}</h2>
        <p className={cn("font-mono text-xs uppercase tracking-wider", done ? "font-semibold text-success" : "text-muted")}>
          {target ? `Target ${formatTarget(target)} · ${group.sets.length}/${target.targetSets} sets` : `${group.sets.length} ${group.sets.length === 1 ? "set" : "sets"}`}
        </p>
      </div>

      {group.sets.length > 0 && (
        <ul className="divide-y divide-rule" aria-label={`${group.exerciseName} sets`}>
          {group.sets.map((set) => (
            <SetRow key={set.id} sessionId={sessionId} set={set} />
          ))}
        </ul>
      )}

      {canChooseMode && (
        <div role="group" aria-label="Set type" className="flex gap-1">
          {(["reps", "time"] as const).map((value) => (
            <Button key={value} size="sm" variant={mode === value ? "primary" : "secondary"} aria-pressed={mode === value} onClick={() => setChosen(value)}>
              {value === "reps" ? "Reps" : "Timed"}
            </Button>
          ))}
        </div>
      )}

      {/* Keyed by mode and set count so the fields re-seed from the latest set after each log */}
      <AddSetForm key={`${mode}-${group.sets.length}`} sessionId={sessionId} group={group} mode={mode} />
    </Card>
  );
}
