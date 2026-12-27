import type { Metadata } from "next";
import { ExerciseList } from "@/features/exercises/exercise-list";

export const metadata: Metadata = { title: "Exercises" };

export default function ExercisesPage() {
  return <ExerciseList />;
}
