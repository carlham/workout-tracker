import type { Metadata } from "next";
import { EditTemplate } from "@/features/templates/template-pages";

export const metadata: Metadata = { title: "Edit template" };

export default function EditTemplatePage() {
  return <EditTemplate />;
}
