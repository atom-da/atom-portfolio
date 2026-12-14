"use client";
import { useEffect, useSyncExternalStore } from "react";

/**
 * Analytics, asked for first. Nothing here exists unless NEXT_PUBLIC_GTM_ID or NEXT_PUBLIC_GA_ID is
 * set (see .env.example). With one set, a first-time visitor gets one small question; Google's script
 * is added to the page only after they accept, so nobody is measured and no cookie is set before a
 * yes. The answer is kept in this browser (localStorage), and "Cookie settings" in the footer asks
 * again. Only analytics is ever switched on; the advertising signals stay denied.
 */
const KEY = "atom-consent";
const EVT = "atom-consent";
type Answer = "yes" | "no" | "ask" | "wait";

const subscribe = (f: () => void) => {
  addEventListener(EVT, f);
  addEventListener("storage", f);
  return () => { removeEventListener(EVT, f); removeEventListener("storage", f); };
};
const read = (): Answer => {
  try { const v = localStorage.getItem(KEY); return v === "yes" || v === "no" ? v : "ask"; }
  catch { return "no"; }
};
const answer = (v: "yes" | "no" | null) => {
  try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* private mode: nothing is kept */ }
  dispatchEvent(new Event(EVT));
};

let loaded = false;
function load(id: string) {
  if (loaded) return;
  loaded = true;
  const w = window as unknown as { dataLayer: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // Google's tags read the dataLayer's entries as `arguments` objects, so this must stay a plain function.
  function gtag(..._args: unknown[]) { w.dataLayer.push(arguments); } // eslint-disable-line prefer-rest-params, @typescript-eslint/no-unused-vars
  gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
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
  useEffect(() => { if (state === "yes") load(id); }, [state, id]);
  if (state !== "ask") return null;
  return (
    <section aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-[26rem] rounded-2xl border border-rule bg-panel p-4 shadow-[0_18px_50px_rgb(0_0_0/.22)] md:inset-x-auto md:bottom-5 md:right-5 md:mx-0">
      <p className="text-[14.5px] leading-relaxed text-ink">
        May I count visits with Google Analytics? It sets a cookie, and tells me which pages get read. Nothing is used for adverts.
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => answer("yes")} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-night transition-colors hover:bg-accent-soft">Yes, that&rsquo;s fine</button>
        <button type="button" onClick={() => answer("no")} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-rule px-4 text-sm font-semibold text-ink transition-colors hover:border-ink">No thanks</button>
      </div>
    </section>
  );
}

/** Footer link: forget the answer and ask again. If analytics was already running, reload to stop it. */
export function CookieLink() {
  return (
    <button type="button" onClick={() => { answer(null); if (loaded) location.reload(); }} className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-ink">
      Cookie settings
    </button>
  );
}
