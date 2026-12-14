/**
 * A hint written on an orange sticky note, stuck on slightly crooked: the same note as the one on the
 * desk's monitor. Real text (read by screen readers), short, and never the only way to say something.
 */
export function Sticker({ children, href, tilt = -3, className = "" }: { children: React.ReactNode; href?: string; tilt?: number; className?: string }) {
  const body = <><span aria-hidden="true" className="sticker-glue" />{children}</>;
  const cls = `sticker ${className}`;
  const style = { "--tilt": `${tilt}deg` } as React.CSSProperties;
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} sticker-link`} style={style}>{body}<span className="sr-only"> (opens in a new tab)</span></a>
    : <p className={cls} style={style}>{body}</p>;
}
