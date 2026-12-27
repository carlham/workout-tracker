import type { Metadata } from "next";
import { SessionList } from "@/features/sessions/session-list";

export const metadata: Metadata = { title: "Workouts" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function SessionsPage() {
  return <SessionList />;
}
