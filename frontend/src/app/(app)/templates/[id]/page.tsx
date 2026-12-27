import type { Metadata } from "next";
import { TemplateDetail } from "@/features/templates/template-detail";

export const metadata: Metadata = { title: "Template" };

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function TemplatePage() {
  return <TemplateDetail />;
}
