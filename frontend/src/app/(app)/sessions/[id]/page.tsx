import type { Metadata } from "next";
import { SessionDetail } from "@/features/sessions/session-detail";

export const metadata: Metadata = { title: "Workout" };

export default function SessionPage() {
  return <SessionDetail />;
}
