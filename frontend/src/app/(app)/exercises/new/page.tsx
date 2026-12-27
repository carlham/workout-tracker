import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/card";
import { CreateExerciseForm } from "@/features/exercises/exercise-form";

export const metadata: Metadata = { title: "New exercise" };

export default function NewExercisePage() {
  return (
    <>
      <PageHeader title="New exercise" description="Custom exercises are private to you." />
      <CreateExerciseForm />
    </>
  );
}
