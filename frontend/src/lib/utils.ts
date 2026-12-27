import clsx, { type ClassValue } from "clsx";
import type { Template, TemplateExercise } from "./api/types";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Converts an ISO instant to the value format of <input type="datetime-local"> in local time. */
export function toDateTimeLocal(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

/** Converts an <input type="datetime-local"> value back to an ISO instant. */
export function fromDateTimeLocal(value: string): string {
  return new Date(value).toISOString();
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

/** "3 × 8–12" or "3 × 60 s" */
export function formatTarget(item: Pick<TemplateExercise, "targetSets" | "targetRepsMin" | "targetRepsMax" | "targetSeconds">): string {
  if (item.targetSeconds != null) return `${item.targetSets} × ${formatDuration(item.targetSeconds)}`;
  if (item.targetRepsMin === item.targetRepsMax) return `${item.targetSets} × ${item.targetRepsMin}`;
  return `${item.targetSets} × ${item.targetRepsMin}–${item.targetRepsMax}`;
}

export function formatWeight(kg: number | null): string {
  return kg == null ? "" : `${Number(kg)} kg`;
}

export function isOwner(template: Template, userId: number | undefined): boolean {
  return userId !== undefined && template.ownerId === userId;
}

/** Parses an optional numeric form field: empty means "not set". */
export function optionalNumber(value: unknown): number | undefined {
  if (value === "" || value === null || value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}
