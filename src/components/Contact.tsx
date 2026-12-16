"use client";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { sendEnquiry } from "@/app/actions";
import { INTENTS, enquirySchema, type EnquiryState, type FieldErrors, type Intent } from "@/lib/enquiry-schema";
import { person } from "@/content";
import { LocalTime } from "./LocalTime";
import { Sticker } from "./Sticker";
import { SplitText } from "./SplitText";
import { Roll } from "./Roll";
import { ArrowMark } from "./ArrowMark";

const field = "mt-2 block w-full rounded-md border border-rule bg-night px-4 py-3 text-[16px] text-ink transition-colors placeholder:text-dim/70 focus:border-accent focus:outline-none aria-[invalid=true]:border-danger";

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="text-sm font-medium">{label}</label>
      {children}
      {/* A line is kept for the error, so showing one never moves the fields or the Send button. */}
      <p id={`e-${name}`} aria-live="polite" className="mt-1.5 min-h-5 text-sm leading-5 text-danger">{error}</p>
    </div>
  );
}

const DRAFT = "atom-contact-draft";
const FIELDS = ["name", "email", "company", "message"] as const;
type Field = (typeof FIELDS)[number];

/** The same rules the server uses, run on one field when the visitor leaves it. */
function check(k: Field, v: string, intent: Intent): string | undefined {
  if (k === "company") {
    if (intent === "hiring" && v.trim().length < 2) return "Please enter the company you're hiring for.";
    return enquirySchema.shape.company.safeParse(v).error?.issues[0]?.message;
  }
  return enquirySchema.shape[k].safeParse(v).error?.issues[0]?.message;
}

function ContactForm() {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, { status: "idle" });
  const [intent, setIntent] = useState<Intent>("hiring");
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const group = useId();
  const current = INTENTS.find((i) => i.value === intent)!;
  const values = "values" in state ? state.values : {};
  const serverErrors = state.status === "invalid" ? state.errors : {};

  // Errors shown on screen: the server's answer, then whatever the visitor's own edits change.
  const [errs, setErrs] = useState<FieldErrors>(serverErrors);
  const [seen, setSeen] = useState(state);
  if (seen !== state) { setSeen(state); setErrs(serverErrors); }
  const [restored, setRestored] = useState(false);

  const err = (k: string) => ({ "aria-invalid": errs[k] ? true : undefined, "aria-describedby": errs[k] ? `e-${k}` : undefined });
  const input = (k: Field) => formRef.current?.elements.namedItem(k) as HTMLInputElement | null;
  const focusFirst = (e: FieldErrors) => { const k = FIELDS.find((f) => e[f]); if (k) input(k)?.focus(); };

  // Validate on leaving a field (never while typing); clear an error the moment the field is edited.
  const onBlur = (k: Field) => (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const m = check(k, e.currentTarget.value, intent);
    if (m) setErrs((x) => ({ ...x, [k]: m }));
  };
  const onEdit = (k: Field) => () => { if (errs[k]) setErrs((x) => ({ ...x, [k]: undefined })); };

  const saveDraft = () => {
    const f = formRef.current;
    if (!f) return;
    const d: Record<string, string> = { intent };
    FIELDS.forEach((k) => { d[k] = input(k)?.value ?? ""; });
    try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch {}
  };
  const discardDraft = () => {
    try { localStorage.removeItem(DRAFT); } catch {}
    formRef.current?.reset();
    FIELDS.forEach((k) => { const el = input(k); if (el) el.value = ""; });
    setRestored(false);
    setErrs({});
  };

  // The timer starts when the visitor arrives, and an unsent draft comes back after a refresh.
  useEffect(() => {
    startedAt.current = Date.now();
    let d: Record<string, string> | null = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT) ?? "null"); } catch {}
    if (!d || !FIELDS.some((k) => d![k])) return;
    const id = requestAnimationFrame(() => {
      FIELDS.forEach((k) => { const el = input(k); if (el && d![k]) el.value = d![k]; });
      if (INTENTS.some((i) => i.value === d!.intent)) setIntent(d!.intent as Intent);
      setRestored(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Read the result out and move focus to it, so keyboard and screen reader users hear what happened.
  useEffect(() => {
    if (state.status === "sent") {
      try { localStorage.removeItem(DRAFT); } catch {}
      // Counted in Analytics as a lead, only for visitors who said yes to it: the dataLayer exists
      // only once Tag Manager has loaded (Consent.tsx). No names, emails or message text are sent.
      (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "generate_lead", form_type: intent });
    }
    if (state.status === "invalid") {
      const k = FIELDS.find((f) => state.errors[f]);
      if (k) (formRef.current?.elements.namedItem(k) as HTMLElement | null)?.focus();
    }
    else if (state.status !== "idle") statusRef.current?.focus();
  }, [state, intent]);

  if (state.status === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-[10px] border border-rule bg-panel p-8 md:p-10">
        <p className="label text-sage">Message sent</p>
        <p className="mt-4 font-heading tracking-[-0.03em] font-semibold text-[40px] leading-[1.1]">Thank you{state.name ? `, ${state.name}` : ""}.</p>
        <p className="mt-3 leading-relaxed text-dim">It&rsquo;s in my inbox and I read every message myself. You&rsquo;ll hear back from {person.email}.</p>
      </div>
    );
  }

  const notice =
    state.status === "too-fast" ? "That arrived very quickly, so it was held back as possible spam. Press Send message once more to send it." :
    state.status === "too-many" ? `That's several messages in a few minutes, so this one was held back. Try again in ten minutes, or email ${person.email}.` :
    state.status === "not-configured" ? `The form isn't connected yet, so nothing was sent. Email ${person.email} instead: the message is still in the form to copy.` :
    state.status === "failed" ? `The message wasn't sent because of a problem on my side. Press Send message to try again, or email ${person.email}.` : "";

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onInput={saveDraft}
      onSubmit={(e) => {
        // The button stays clickable; a second press while sending does nothing.
        if (pending) { e.preventDefault(); return; }
        const found: FieldErrors = {};
        FIELDS.forEach((k) => { const m = check(k, input(k)?.value ?? "", intent); if (m) found[k] = m; });
        if (Object.keys(found).length) { e.preventDefault(); setErrs(found); focusFirst(found); return; }
        // Written at the moment of sending, so React's form reset after each attempt can't clear it.
        (e.currentTarget.elements.namedItem("started_at") as HTMLInputElement).value = String(startedAt.current);
      }}
      className="rounded-[10px] border border-rule bg-panel p-6 md:p-9"
    >
      {restored && (
        <p className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md bg-deep px-4 py-2 text-sm text-dim">
          Your unsent message was kept from last time.
          <button type="button" onClick={discardDraft} className="min-h-11 font-semibold text-accent underline-offset-4 hover:underline">Discard draft</button>
        </p>
      )}
      <fieldset>
        <legend className="text-sm font-medium">I&rsquo;m writing because…</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {INTENTS.map((i) => (
            <label key={i.value} className="relative flex min-h-12 cursor-pointer items-center justify-center rounded-md border border-rule px-3 text-center text-[15px] font-medium transition-colors duration-150 has-[:checked]:border-pop has-[:checked]:bg-pop has-[:checked]:text-on-pop has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
              <input type="radio" name="intent" value={i.value} checked={intent === i.value} onChange={() => { setIntent(i.value); setErrs((x) => ({ ...x, company: undefined })); }} className="sr-only" aria-describedby={`${group}-hint`} />
              {i.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-x-5 gap-y-2 sm:grid-cols-2">
        <Field name="name" label="Your name" error={errs.name}>
          <input id="f-name" name="name" autoComplete="name" required defaultValue={values.name} onBlur={onBlur("name")} onChange={onEdit("name")} className={field} {...err("name")} />
        </Field>
        <Field name="email" label="Email" error={errs.email}>
          <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" required defaultValue={values.email} onBlur={onBlur("email")} onChange={onEdit("email")} className={field} {...err("email")} />
        </Field>
      </div>
      <div className="mt-2">
        <Field name="company" label={current.companyLabel} error={errs.company}>
          <input id="f-company" name="company" autoComplete="organization" required={intent === "hiring"} defaultValue={values.company} onBlur={onBlur("company")} onChange={onEdit("company")} className={field} {...err("company")} />
        </Field>
      </div>
      <div className="mt-2">
        <Field name="message" label="Message" error={errs.message}>
          <p id={`${group}-hint`} className="mt-1 text-sm text-dim">{current.messageHint}</p>
          <textarea id="f-message" name="message" rows={5} required defaultValue={values.message} onBlur={onBlur("message")} onChange={onEdit("message")} className={`${field} resize-y`} {...err("message")} />
        </Field>
      </div>

      {/* Spam protection: a field people never see, and the time the form was opened. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="started_at" />

      {notice && <div ref={statusRef} tabIndex={-1} role="alert" className="mt-6 rounded-md border border-accent/40 bg-accent/5 p-4 text-[15px] leading-relaxed">{notice}</div>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-dim">I read every message myself, and use your details only to reply. <a href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy notice</a></p>
        <button type="submit" aria-disabled={pending || undefined} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pop px-7 text-[15px] font-semibold text-on-pop transition-[background-color,transform] duration-100 ease-out hover:bg-pop-soft active:scale-[0.98] aria-disabled:opacity-70">
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-h" data-bp="<Contact />" className="section border-t border-rule bg-deep">
      {/* The sign-off: one big, still title. */}
      <div className="wrap mb-14 md:mb-20">
        <p className="label">Contact</p>
        <SplitText id="contact-h" text="Let’s talk." className="mt-3 font-display text-[clamp(72px,13vw,200px)] font-semibold leading-[0.85] tracking-[-0.06em]" />
      </div>
      <div className="wrap grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="max-w-[16ch] font-heading text-[clamp(28px,3.4vw,44px)] font-semibold leading-[1.1] tracking-[-0.03em]">Tell me about the role or the project</p>
          <div className="mt-8"><LocalTime /></div>
          <p className="lede mt-8">Hiring, or have a site to build or fix? A few lines are enough to start.</p>
          <Sticker className="mt-6" tilt={-2}>Full-time role or freelance project: both welcome</Sticker>
          {/* Ways to reach me. data-cursor-plain: the pointer ring stays a ring here; the row answers the hover itself. */}
          <ul data-cursor-plain className="mt-10 divide-y divide-rule border-y border-rule">
            {[
              ["Email", person.email, `mailto:${person.email}`, "out"],
              ["LinkedIn", "linkedin.com/in/dhanamoorthi", person.linkedin, "out"],
              ["Discord", "Join the atom.ark server", person.discord, "out"],
              ["Resume", "Download PDF", person.resume, "down"],
            ].map(([k, v, href, dir]) => (
              <li key={k}>
                <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : href.endsWith(".pdf") ? { download: true } : {})} className={`contact-row contact-${dir} group relative grid min-h-16 grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-4 px-3 py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] md:px-5`}>
                  <span className="label relative">{k}</span>
                  <span className="relative truncate text-[15px] font-medium sm:text-[17px]"><Roll text={v} /></span>
                  <ArrowMark dir={dir === "down" ? "down" : "out"} circle />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
