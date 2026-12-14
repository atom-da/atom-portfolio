"use client";
import dynamic from "next/dynamic";
import { useSceneGate } from "./useSceneGate";

const RegionGlobe = dynamic(() => import("./RegionGlobe"), { ssr: false });

/** Still stand-ins: shown for reduced motion, missing WebGL, and while the scene loads. */
function StillField() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="h-full w-full opacity-70">
      {Array.from({ length: 140 }, (_, i) => {
        const a = i * 2.39996, r = 150 * Math.sqrt((i + 0.5) / 140);
        return <circle key={i} cx={240 + Math.cos(a) * r} cy={200 + Math.sin(a) * r} r={i % 7 === 0 ? 2.2 : 1.2} style={{ fill: i % 3 ? "var(--color-accent)" : "var(--color-mark)" }} opacity={0.5} />;
      })}
    </svg>
  );
}

export function GlobeScene() {
  const [ref, g] = useSceneGate<HTMLDivElement>("300px");
  return (
    <div ref={ref} className="absolute inset-0">
      {g.supported && g.near ? <RegionGlobe active={g.active} /> : g.checked ? <StillField /> : null}
    </div>
  );
}
