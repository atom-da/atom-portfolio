"use server";
import { headers } from "next/headers";
import { enquirySchema, INTENTS, type EnquiryState, type FieldErrors } from "@/lib/enquiry-schema";

/**
 * The contact form: honeypot → minimum fill time → validation → rate limit → delivery.
 * Secrets are read from the server environment only. "Sent" is only ever shown when the
 * delivery service confirms it.
 */

const KEYS = ["intent", "name", "email", "company", "message"] as const;
const MIN_FILL_MS = 3000; // a person takes longer than this; most bots don't
const recent = new Map<string, number[]>(); // per instance: 5 messages per 10 minutes per address

function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  // Forget addresses that have gone quiet, so the list can't grow without end.
  if (recent.size > 500) for (const [k, v] of recent) if (now - v[v.length - 1] > 10 * 60_000) recent.delete(k);
  return hits.length > 5;
}

async function deliver(subject: string, replyTo: string, fields: [string, string][]): Promise<"sent" | "not-configured" | "failed"> {
  const text = fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, CONTACT_WEBHOOK_URL } = process.env;
  try {
    if (RESEND_API_KEY && CONTACT_TO_EMAIL && CONTACT_FROM_EMAIL) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: CONTACT_FROM_EMAIL, to: CONTACT_TO_EMAIL, reply_to: replyTo, subject, text }),
      });
      return res.ok ? "sent" : "failed";
    }
    if (CONTACT_WEBHOOK_URL) {
      const res = await fetch(CONTACT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, replyTo, fields: Object.fromEntries(fields), text, receivedAt: new Date().toISOString() }),
      });
      return res.ok ? "sent" : "failed";
    }
    return "not-configured";
  } catch {
    return "failed";
  }
}

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = Object.fromEntries(KEYS.map((k) => [k, String(form.get(k) ?? "")]));

  // A hidden field people never see. Bots that fill it get a neutral reply; nothing is sent.
  if (String(form.get("website") ?? "") !== "") return { status: "sent", name: "" };

  const startedAt = Number(form.get("started_at") ?? 0);
  if (!startedAt || Date.now() - startedAt < MIN_FILL_MS) return { status: "too-fast", values };

  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "invalid", errors, values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return { status: "too-many", values };

  const d = parsed.data;
  const intent = INTENTS.find((i) => i.value === d.intent)!;
  const result = await deliver(
    `Portfolio · ${intent.subject} · ${d.company || d.name}`,
    d.email,
    [["Type", intent.label], ["Name", d.name], ["Email", d.email], ["Company", d.company], ["Message", d.message]],
  );
  if (result === "sent") return { status: "sent", name: d.name.split(" ")[0] };
  return { status: result, values };
}
