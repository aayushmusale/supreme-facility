import { z } from "zod";

/** Server-side validation for the job application form. Client-side checks are only a convenience. */
export const applicationSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100, "Name is too long."),
  email: z.string().trim().max(254, "Email is too long.").email("Enter a valid email address, like name@example.com."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s()-]{7,20}$/, "Enter a valid phone number, digits only, with country code if outside India."),
  currentLocation: z.string().trim().max(120, "Location is too long.").optional().or(z.literal("")),
  totalExperience: z.string().trim().max(60, "Keep this short, for example 3 years.").optional().or(z.literal("")),
  noticePeriod: z.string().trim().max(60, "Keep this short, for example 30 days.").optional().or(z.literal("")),
  message: z.string().trim().max(2000, "Message is too long (2,000 characters maximum).").optional().or(z.literal("")),
  consent: z.literal("on", { message: "Confirm that we can use your details to process this application." }),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ApplicationField = keyof ApplicationInput | "resume";

export type ApplicationState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Partial<Record<ApplicationField, string>>;
  values?: Partial<Record<keyof ApplicationInput, string>>;
};
