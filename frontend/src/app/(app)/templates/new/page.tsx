import type { Metadata } from "next";
import { NewTemplate } from "@/features/templates/template-pages";

export const metadata: Metadata = { title: "New template" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function NewTemplatePage() {
  return <NewTemplate />;
}
