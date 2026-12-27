import type { Metadata } from "next";
import { ExerciseList } from "@/features/exercises/exercise-list";

export const metadata: Metadata = { title: "Exercises" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function ExercisesPage() {
  return <ExerciseList />;
}
