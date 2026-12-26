
import { z } from "zod";

const registerSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(120, "Name cannot exceed 120 characters"),

    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password is too long"),

    phone: z
      .string()
      .trim()
      .min(11,"Phone number must be 11 characters")
      .max(11,"Phone number must be 11 characters"),
  }).strict(),
});

const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(1, "Password is required"),
  }).strict(),
});

export const AuthValidation = {
  registerSchema,
  loginSchema,
};

export type RegisterInput = z.infer<
  typeof registerSchema
>["body"];

export type LoginInput = z.infer<
  typeof loginSchema
>["body"];
