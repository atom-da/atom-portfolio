"use client";
import dynamic from "next/dynamic";
import type { Project } from "@/content";
import { useSceneGate } from "../three/useSceneGate";
import { ProjectArt } from "./ProjectArt";

const ProjectScene = dynamic(() => import("../three/ProjectScene"), { ssr: false });
const RegionGlobe = dynamic(() => import("../three/RegionGlobe"), { ssr: false });

/**
 * The live picture for a project, where there is room for one (the project dialog and the case-study
 * page). It starts as the drawn picture, which is also what reduced motion and browsers without WebGL
 * keep; the 3D scene takes over once it is near the viewport. Decorative: the text carries the meaning.
 */
export function ProjectPreview({ p }: { p: Project }) {
  const [ref, g] = useSceneGate<HTMLDivElement>("100px");
  const live = g.supported && g.near;
  return (
    <div ref={ref} className="relative h-full w-full">
      {live
        ? p.slug === "fields-data-recovery" ? <RegionGlobe active={g.active} /> : <ProjectScene slug={p.slug} active={g.active} />
        : <div className="flex h-full w-full items-center justify-center"><ProjectArt p={p} /></div>}
      {live && p.slug === "prenup-online" && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center font-heading text-[44px] font-semibold tracking-[-0.03em]">98</span>
      )}
    </div>
  );
}
