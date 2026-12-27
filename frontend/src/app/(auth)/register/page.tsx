import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return <RegisterForm />;
}
