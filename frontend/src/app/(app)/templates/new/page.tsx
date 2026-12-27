import type { Metadata } from "next";
import { NewTemplate } from "@/features/templates/template-pages";

export const metadata: Metadata = { title: "New template" };

export default function NewTemplatePage() {
  return <NewTemplate />;
}
