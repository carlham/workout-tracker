"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { FormError } from "@/components/ui/states";
import { isApiError } from "@/lib/api/errors";
import { useAuth } from "./auth-provider";
import { loginSchema, registerSchema, type LoginValues, type RegisterValues } from "./schemas";

function useRedirectWhenSignedIn() {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);
}

export function LoginForm() {
  const { login } = useAuth();
  useRedirectWhenSignedIn();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  return (
    <Card className="w-full max-w-sm border-2 p-6 shadow-[6px_6px_0_var(--primary)]">
      <h1 className="mb-1 text-5xl">Log in</h1>
      <p className="mb-6 text-sm text-muted">Welcome back. Pick up where you left off.</p>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            await login(values);
          } catch (error) {
            const message = isApiError(error) && error.status === 401 ? "Wrong username or password" : "Could not log in. Try again.";
            setError("root", { message });
          }
        })}
      >
        <FormError error={errors.root?.message && new Error(errors.root.message)} />
        <Input label="Username" autoComplete="username" autoFocus error={errors.username?.message} {...register("username")} />
        <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
        <Button type="submit" loading={isSubmitting}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </Card>
  );
}

export function RegisterForm() {
  const { register: registerUser } = useAuth();
  useRedirectWhenSignedIn();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  return (
    <Card className="w-full max-w-sm border-2 p-6 shadow-[6px_6px_0_var(--primary)]">
      <h1 className="mb-1 text-5xl">Create an account</h1>
      <p className="mb-6 text-sm text-muted">Plan your training and log every set.</p>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit(async ({ username, password }) => {
          try {
            await registerUser({ username, password });
          } catch (error) {
            if (isApiError(error) && error.status === 409) {
              setError("username", { message: "That username is taken" });
            } else if (isApiError(error) && error.status === 400) {
              for (const [field, message] of Object.entries(error.fieldErrors)) {
                if (field === "username" || field === "password") setError(field, { message });
              }
            } else {
              setError("root", { message: "Could not create the account. Try again." });
            }
          }
        })}
      >
        <FormError error={errors.root?.message && new Error(errors.root.message)} />
        <Input label="Username" autoComplete="username" autoFocus error={errors.username?.message} {...register("username")} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        <Button type="submit" loading={isSubmitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </Card>
  );
}
