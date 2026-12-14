"use client";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

/**
 * The site's own consent manager, wired to Google Consent Mode v2.
 *
 * Nothing here exists unless NEXT_PUBLIC_GTM_ID or NEXT_PUBLIC_GA_ID is set (see .env.example).
 * With one set:
 * - A first-time visitor is asked once. "Yes" and "No" are equally easy, and nothing is pre-selected.
 * - No Google script is loaded and no cookie is set before a yes (the strictest reading of GDPR,
 *   the UK's PECR and India's DPDP Act). "No" means Google is never contacted.
 * - On a yes, Tag Manager receives the full Consent Mode v2 state before it starts: everything denied
 *   by default, then analytics granted. Advertising signals are always denied; this site has no ads.
 * - The answer is kept as a dated record (localStorage) with the notice version it was given under.
 *   It expires after 12 months, or when CONSENT_VERSION changes, and the visitor is asked again.
 * - "Cookie settings" in the footer withdraws as easily as it was given: the record is cleared, the
 *   Google Analytics cookies are deleted, and the page reloads so the scripts stop.
 */
const KEY = "atom-consent";
const EVT = "atom-consent";
/** Raise this when the privacy notice changes in a way people should agree to again. */
const CONSENT_VERSION = 1;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

type Answer = "yes" | "no" | "ask" | "wait";
type Record_ = { v: number; analytics: boolean; at: string };

const subscribe = (f: () => void) => {
  addEventListener(EVT, f);
  addEventListener("storage", f);
  return () => { removeEventListener(EVT, f); removeEventListener("storage", f); };
};

const read = (): Answer => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return "ask";
    const r = JSON.parse(raw) as Partial<Record_>;
    if (r.v !== CONSENT_VERSION || typeof r.analytics !== "boolean" || !r.at) return "ask";
    if (Date.now() - Date.parse(r.at) > MAX_AGE_MS) return "ask";
    return r.analytics ? "yes" : "no";
  } catch {
    // An old plain "yes"/"no", a broken value, or storage that is switched off: ask again.
    return "ask";
  }
};

const save = (analytics: boolean | null) => {
  try {
    if (analytics === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ v: CONSENT_VERSION, analytics, at: new Date().toISOString() } satisfies Record_));
  } catch { /* private mode: nothing is kept, so the question comes back next visit */ }
  dispatchEvent(new Event(EVT));
};

/** Deletes Google Analytics' own cookies (_ga, _ga_<id>, and the older _gid / _gat) on every domain level. */
function clearAnalyticsCookies() {
  const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga($|_)|^_gid$|^_gat/.test(n));
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join(".")).filter((d) => d.includes("."));
  for (const n of names) {
    document.cookie = `${n}=; Max-Age=0; path=/`;
    for (const d of domains) document.cookie = `${n}=; Max-Age=0; path=/; domain=.${d}`;
  }
}

let loaded = false;
function load(id: string) {
  if (loaded) return;
  loaded = true;
  const w = window as unknown as { dataLayer: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // Google's tags read the dataLayer's entries as `arguments` objects, so this must stay a plain function.
  function gtag(..._args: unknown[]) { w.dataLayer.push(arguments); } // eslint-disable-line prefer-rest-params, @typescript-eslint/no-unused-vars
  // Consent Mode v2: everything off by default, then only what the visitor agreed to.
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", functionality_storage: "denied", personalization_storage: "denied",
    security_storage: "granted",
  });
  gtag("consent", "update", { analytics_storage: "granted" });
  // Even with consent, Google may not use this data for adverts or personalisation.
  gtag("set", "ads_data_redaction", true);
  gtag("set", "allow_google_signals", false);
  gtag("set", "allow_ad_personalization_signals", false);
  w.dataLayer.push({ event: "consent_ready", consent_analytics: "granted", consent_version: CONSENT_VERSION });

  const s = document.createElement("script");
  s.async = true;
  if (id.startsWith("GTM-")) {
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  } else {
    gtag("js", new Date());
    gtag("config", id);
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  }
  document.head.appendChild(s);
}

export function Consent({ id }: { id: string }) {
  const state = useSyncExternalStore<Answer>(subscribe, read, () => "wait");
  useEffect(() => {
    if (state === "yes") load(id);
    // A "no", or a yes that has expired: make sure no Analytics cookie is left behind.
    if (state === "no" || state === "ask") clearAnalyticsCookies();
  }, [state, id]);
  if (state !== "ask") return null;
  return (
    <section aria-label="Cookie choice" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-[26rem] rounded-2xl border border-rule bg-panel p-4 shadow-[0_18px_50px_rgb(0_0_0/.22)] md:inset-x-auto md:bottom-5 md:right-5 md:mx-0">
      <p className="text-[14.5px] leading-relaxed text-ink">
        May I count visits with Google Analytics? It sets a cookie and tells me which pages get read. Nothing is used for adverts, and you can change your mind any time.{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-accent">Privacy notice</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => save(true)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-night transition-colors hover:bg-accent-soft">Yes, that&rsquo;s fine</button>
        <button type="button" onClick={() => save(false)} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-rule px-4 text-sm font-semibold text-ink transition-colors hover:border-ink">No thanks</button>
      </div>
    </section>
  );
}

/** Footer link: withdraw and ask again. Clears the record and the Analytics cookies; reloads if scripts ran. */
export function CookieLink() {
  return (
    <button type="button" onClick={() => { save(null); clearAnalyticsCookies(); if (loaded) location.reload(); }} className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-ink">
      Cookie settings
    </button>
  );
}
