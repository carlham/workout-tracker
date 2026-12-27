import type { Session, SessionSet, Template, TemplateExercise } from "@/lib/api/types";

export interface ExerciseGroup {
  exerciseId: number;
  exerciseName: string;
  /** The template's target for this exercise, when the session follows a template. */
  target: TemplateExercise | null;
  sets: SessionSet[];
}

/**
 * Arranges a session's sets per exercise for the logging screen: template exercises first, in
 * template order (even when nothing is logged yet), then other exercises that have sets, then
 * exercises the user just added and hasn't logged yet.
 */
export function groupSets(
  sets: SessionSet[],
  template: Template | null | undefined,
  added: { id: number; name: string }[] = [],
): ExerciseGroup[] {
  const groups = new Map<number, ExerciseGroup>();

  const ensure = (exerciseId: number, exerciseName: string, target: TemplateExercise | null = null) => {
    let group = groups.get(exerciseId);
    if (!group) {
      group = { exerciseId, exerciseName, target, sets: [] };
      groups.set(exerciseId, group);
    }
    return group;
  };

  for (const item of [...(template?.exercises ?? [])].sort((a, b) => a.position - b.position)) {
    ensure(item.exerciseId, item.exerciseName, item);
  }
  for (const set of [...sets].sort((a, b) => a.id - b.id)) {
    ensure(set.exerciseId, set.exerciseName).sets.push(set);
  }
  for (const exercise of added) {
    ensure(exercise.id, exercise.name);
  }

  for (const group of groups.values()) {
    group.sets.sort((a, b) => a.setNumber - b.setNumber);
  }
  return [...groups.values()];
}

export interface SessionStats {
  sets: number;
  exercises: number;
  /** Sum of reps × weight over sets that have both. */
  volumeKg: number;
}

export function sessionStats(session: Pick<Session, "sets">): SessionStats {
  let volumeKg = 0;
  for (const set of session.sets) {
    if (set.reps != null && set.weightKg != null) volumeKg += set.reps * Number(set.weightKg);
  }
  return {
    sets: session.sets.length,
    exercises: new Set(session.sets.map((set) => set.exerciseId)).size,
    volumeKg,
  };
}

export function formatVolume(kg: number): string {
  return `${Math.round(kg).toLocaleString()} kg`;
}
