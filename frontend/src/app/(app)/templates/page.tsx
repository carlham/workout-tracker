import type { Metadata } from "next";
import { TemplateList } from "@/features/templates/template-list";

export const metadata: Metadata = { title: "Templates" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function TemplatesPage() {
  return <TemplateList />;
}
