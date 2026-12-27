import type { Metadata } from "next";
import { ExerciseDetail } from "@/features/exercises/exercise-detail";

export const metadata: Metadata = { title: "Exercise" };

export default function ExercisePage() {
  return <ExerciseDetail />;
}
