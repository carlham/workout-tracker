import { Badge } from "@/components/ui/card";
import type { Exercise } from "@/lib/api/types";

export function MuscleBadges({ exercise }: { exercise: Pick<Exercise, "muscleGroups"> }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {exercise.muscleGroups.map((group) => (
        <Badge key={group.id} tone={group.role === "PRIMARY" ? "primary" : "neutral"} title={group.role === "PRIMARY" ? "Primary" : "Secondary"}>
          {group.name}
          {group.role === "SECONDARY" && " (2°)"}
        </Badge>
      ))}
    </div>
  );
}
