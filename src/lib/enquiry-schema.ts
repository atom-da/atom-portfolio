import { z } from "zod";

/** Who is writing. Each choice changes the labels a little, and the email subject. */
export const INTENTS = [
  { value: "hiring", label: "I'm hiring", subject: "A role", companyLabel: "Company", messageHint: "The role, the team, and where the job description lives." },
  { value: "project", label: "I have a project", subject: "A project", companyLabel: "Business (optional)", messageHint: "What's not working, or what you'd like to build. Rough is fine." },
  { value: "hello", label: "Just saying hello", subject: "Hello", companyLabel: "Company (optional)", messageHint: "Anything at all." },
] as const;
export type Intent = (typeof INTENTS)[number]["value"];

export const enquirySchema = z.object({
  intent: z.enum(["hiring", "project", "hello"], { message: "Please choose one of the options." }),
  name: z.string().trim().min(2, "Please enter your name.").max(120, "Please keep this under 120 characters."),
  email: z.string().trim().email("Please enter an email address I can reply to.").max(200),
  company: z.string().trim().max(120, "Please keep this under 120 characters."),
  message: z.string().trim().min(20, "A couple of sentences helps: at least 20 characters.").max(4000, "Please keep it under 4,000 characters."),
}).refine((d) => d.intent !== "hiring" || d.company.length >= 2, { path: ["company"], message: "Please enter the company you're hiring for." });

export type FieldErrors = Partial<Record<string, string>>;
export type FieldValues = Record<string, string>;
export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; name: string }
  | { status: "invalid"; errors: FieldErrors; values: FieldValues }
  | { status: "too-fast" | "too-many" | "not-configured" | "failed"; values: FieldValues };
