import type { Metadata } from "next";
import { ExerciseDetail } from "@/features/exercises/exercise-detail";

export const metadata: Metadata = { title: "Exercise" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function ExercisePage() {
  return <ExerciseDetail />;
}
