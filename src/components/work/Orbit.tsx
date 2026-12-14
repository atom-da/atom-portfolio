import type { Tone } from "@/content";

// "sun" draws in the mark colour, which stays visible on light paper.
const c = (t: Tone) => `var(--color-${t === "sun" ? "mark" : t})`;

/** A generative mark per project in two theme colours: an orbit, not a fake screenshot. */
export function Orbit({ hue, size = "md" }: { hue: [Tone, Tone]; size?: "md" | "lg" }) {
  const [a, b] = [c(hue[0]), c(hue[1])];
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className={size === "lg" ? "h-56 w-56" : "h-32 w-32"}>
      <g className="orbit-spin" style={{ transformOrigin: "100px 100px" }}>
        <circle cx="100" cy="100" r="70" fill="none" style={{ stroke: a }} strokeOpacity=".35" strokeDasharray="2 6" />
        <circle cx="170" cy="100" r="6" style={{ fill: b }} />
      </g>
      <g className="orbit-spin-rev" style={{ transformOrigin: "100px 100px" }}>
        <circle cx="100" cy="100" r="44" fill="none" style={{ stroke: b }} strokeOpacity=".7" />
        <circle cx="100" cy="56" r="4.5" style={{ fill: a }} />
      </g>
      <circle cx="100" cy="100" r="16" style={{ fill: a }} opacity=".9" />
      <circle cx="100" cy="100" r="28" fill="none" style={{ stroke: a }} strokeOpacity=".25" />
    </svg>
  );
}
