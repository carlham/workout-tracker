import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <LoginForm />;
}
