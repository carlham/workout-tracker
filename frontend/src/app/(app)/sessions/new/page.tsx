import type { Metadata } from "next";
import { NewSession } from "@/features/sessions/session-new";

export const metadata: Metadata = { title: "Start a workout" };

export default function NewSessionPage() {
  return <NewSession />;
}
