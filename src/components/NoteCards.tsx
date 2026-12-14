import Image from "next/image";
import Link from "next/link";
import type { Note } from "@/notes";
import { ArrowMark } from "./ArrowMark";

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Meta({ n, i }: { n: Note; i: number }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] uppercase tracking-[0.06em] text-dim">
      <span className="text-pop">{String(i + 1).padStart(2, "0")}</span>
      <span>{n.tags[0]}</span>
      <span aria-hidden="true">·</span>
      <span>{n.minutes} min read</span>
    </span>
  );
}

const Arrow = () => <ArrowMark dir="out" circle />;

/**
 * The notes as picture cards: the first one large, picture beside the words; the rest in a row of
 * three. The whole card is one link. Headings are h3 on the home page and h2 on /notes.
 */
export function NoteCards({ notes, heading = "h3" }: { notes: Note[]; heading?: "h2" | "h3" }) {
  const H = heading;
  const [first, ...rest] = notes;
  return (
    <div className="grid gap-5 md:gap-6">
      <Link href={`/notes/${first.slug}`} data-cursor="Read" className="note-card group grid overflow-hidden rounded-[22px] border border-rule bg-panel md:grid-cols-[1.25fr_1fr]">
        <span className="note-pic zoom-pic relative block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[26rem]">
          <Image src={first.cover} alt={first.coverAlt} fill sizes="(min-width: 768px) 56vw, 100vw" className="zp-img object-cover" />
        </span>
        <span className="flex flex-col gap-5 p-6 md:p-10">
          <Meta n={first} i={0} />
          <H className="font-display text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.02] tracking-[-0.04em]"><span className="note-title">{first.title}</span></H>
          <span className="max-w-[46ch] leading-relaxed text-dim">{first.description}</span>
          <span className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-5 text-[13px] text-dim">
            <time dateTime={first.updated}>{date(first.updated)}</time>
            <Arrow />
          </span>
        </span>
      </Link>

      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
        {rest.map((n, k) => (
          <Link key={n.slug} href={`/notes/${n.slug}`} data-cursor="Read" className="note-card group flex flex-col overflow-hidden rounded-[22px] border border-rule bg-panel">
            <span className="note-pic zoom-pic relative block aspect-[16/10] overflow-hidden">
          <Image src={n.cover} alt={n.coverAlt} fill sizes="(min-width: 768px) 32vw, 100vw" className="zp-img object-cover" />
            </span>
            <span className="flex flex-1 flex-col gap-4 p-6">
              <Meta n={n} i={k + 1} />
              <H className="font-display text-[clamp(22px,2vw,27px)] font-semibold leading-[1.1] tracking-[-0.03em]"><span className="note-title">{n.title}</span></H>
              <span className="text-[15px] leading-relaxed text-dim">{n.description}</span>
              <span className="mt-auto flex items-center justify-between gap-4 pt-2 text-[13px] text-dim">
                <time dateTime={n.updated}>{date(n.updated)}</time>
                <Arrow />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
