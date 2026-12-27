import type { Metadata } from "next";
import { NewSession } from "@/features/sessions/session-new";

export const metadata: Metadata = { title: "Start a workout" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function NewSessionPage() {
  return <NewSession />;
}
