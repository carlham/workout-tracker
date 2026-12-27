import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Enter your username"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    username: z.string().trim().min(3, "At least 3 characters").max(50, "At most 50 characters"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .max(72, "At most 72 characters")
      // BCrypt limit: æ, ø and å take two bytes each
      .refine((value) => new TextEncoder().encode(value).length <= 72, "Too long (at most 72 bytes)"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
