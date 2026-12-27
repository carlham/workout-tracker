import type { Metadata } from "next";
import { EditTemplate } from "@/features/templates/template-pages";

export const metadata: Metadata = { title: "Edit template" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function EditTemplatePage() {
  return <EditTemplate />;
}
