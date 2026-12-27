import type { Metadata } from "next";
import { SessionList } from "@/features/sessions/session-list";

export const metadata: Metadata = { title: "Workouts" };

export default function SessionsPage() {
  return <SessionList />;
}
