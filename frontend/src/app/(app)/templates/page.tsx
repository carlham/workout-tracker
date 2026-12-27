import type { Metadata } from "next";
import { TemplateList } from "@/features/templates/template-list";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return <TemplateList />;
}
