import { z } from "zod";

export const pakPhoneRegex = /^\+92\d{10}$/;

const normalizedEmailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.")
  .transform((value) => value.trim().toLowerCase());

export const registerSchema = z
  .object({
    profileType: z.enum(["USER", "AGENT"], {
      error: "Please select a profile type.",
    }),
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: normalizedEmailSchema,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password must be less than 64 characters."),
    phoneNo: z
      .string()
      .trim()
      .regex(pakPhoneRegex, "Phone must be in +92XXXXXXXXXX format."),
    realEstateAgencyName: z
      .string()
      .trim()
      .max(120, "Real estate name is too long.")
      .optional()
      .or(z.literal("")),
    termsAccepted: z.boolean().refine((value) => value === true, {
      message: "You must accept Terms & Conditions.",
    }),
  })
  .superRefine((values, context) => {
    if (values.profileType === "AGENT" && !values.realEstateAgencyName?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["realEstateAgencyName"],
        message: "Real estate name is required for agent profile.",
      });
    }
  });

export const loginSchema = z.object({
  email: normalizedEmailSchema,
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: normalizedEmailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password must be less than 64 characters."),
    confirmPassword: z.string().min(8, "Please confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
