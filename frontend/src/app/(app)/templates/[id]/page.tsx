import type { Metadata } from "next";
import { TemplateDetail } from "@/features/templates/template-detail";

export const metadata: Metadata = { title: "Template" };

export default function TemplatePage() {
  return <TemplateDetail />;
}
