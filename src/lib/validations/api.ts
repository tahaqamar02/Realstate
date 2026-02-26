import { z } from "zod";

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email("Please enter a valid email address.").max(254),
  phone: z.string().trim().max(32).optional().nullable(),
  message: z.string().trim().min(1).max(4000),
  purpose: z.enum(["COMPLAIN", "DEAL_DONE", "OTHER"]).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2),
});
