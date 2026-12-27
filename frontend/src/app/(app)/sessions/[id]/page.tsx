import type { Metadata } from "next";
import { SessionDetail } from "@/features/sessions/session-detail";

export const metadata: Metadata = { title: "Workout" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function SessionPage() {
  return <SessionDetail />;
}
