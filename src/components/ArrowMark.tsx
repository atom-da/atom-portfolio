/**
 * The site's one arrow, with one hover everywhere: when the link or button around it is hovered or
 * focused, the arrow flies off in the direction it points and a fresh one draws itself in, stroke by
 * stroke. With `circle` it sits in a round button whose orange fill grows from the centre.
 * CSS only (globals.css, .am). Decorative: the link's own text says where it goes.
 *
 * dir: "out" (↗, leaves the page), "right" (→, next), "down" (↓, download).
 */
const PATHS = {
  out: "M7 17 17 7M8 7h9v9",
  right: "M5 12h14M13 6l6 6-6 6",
  down: "M12 5v14M6 13l6 6 6-6",
} as const;

export function ArrowMark({ dir = "out", size = 16, circle = false, className = "" }: { dir?: keyof typeof PATHS; size?: number; circle?: boolean; className?: string }) {
  const svg = (cls: string) => (
    <svg className={cls} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[dir]} pathLength={1} />
    </svg>
  );
  return (
    <span aria-hidden="true" className={`am am-${dir} ${circle ? "am-c" : ""} ${className}`}>
      {svg("am-a")}
      {svg("am-b")}
    </span>
  );
}
