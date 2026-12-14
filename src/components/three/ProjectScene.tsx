"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useTokenColors } from "@/lib/useTokenColors";

/**
 * A small live picture for each project, drawn from what the project is (the 23-region one uses the
 * globe in RegionGlobe.tsx instead):
 *   quickie-divorce  an application moving through its steps
 *   prenup-online    the Lighthouse score as a ring, 98 out of 100
 *   storefronts      twenty shop tiles, one per storefront themed
 * Simple shapes in the theme's colours, two lights, no downloads. Each leans toward the pointer.
 */

const TOKENS = { pop: "--color-pop", sage: "--color-sage", stone: "--color-stone", rule: "--color-rule", ink: "--color-ink" };
type Colors = Record<keyof typeof TOKENS, string>;
const o = new THREE.Object3D(); // scratch object for placing the tiles

function Lean({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    if (!g.current) return;
    const k = Math.min(1, d * 3);
    g.current.rotation.y += (s.pointer.x * 0.35 - g.current.rotation.y) * k;
    g.current.rotation.x += (-s.pointer.y * 0.25 - g.current.rotation.x) * k;
  });
  return <group ref={g}>{children}</group>;
}

/** Four steps on a line. A dot travels along it, and each step fills in as the dot passes. */
function Tracker({ c }: { c: Colors }) {
  const xs = [-1.8, -0.6, 0.6, 1.8];
  const dot = useRef<THREE.Mesh>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const [on, off] = useMemo(() => [new THREE.Color(c.pop), new THREE.Color(c.stone)], [c.pop, c.stone]);
  useFrame(({ clock }) => {
    const x = -2.5 + ((clock.elapsedTime * 0.28) % 1) * 5;
    if (dot.current) dot.current.position.x = x;
    rings.current.forEach((r, i) => {
      if (!r) return;
      const passed = x > xs[i];
      (r.material as THREE.MeshStandardMaterial).color.copy(passed ? on : off);
      const near = Math.max(0, 1 - Math.abs(x - xs[i]) * 2.5);
      r.scale.setScalar(1 + near * 0.25);
    });
  });
  return (
    <>
      <mesh><boxGeometry args={[4.4, 0.03, 0.03]} /><meshStandardMaterial color={c.rule} /></mesh>
      {xs.map((x, i) => (
        <mesh key={x} ref={(r) => { rings.current[i] = r; }} position={[x, 0, 0]}>
          <torusGeometry args={[0.32, 0.06, 16, 48]} />
          <meshStandardMaterial roughness={0.4} />
        </mesh>
      ))}
      <mesh ref={dot}><sphereGeometry args={[0.13, 24, 24]} /><meshStandardMaterial color={c.pop} roughness={0.3} /></mesh>
    </>
  );
}

/** A full ring for 100, and a brighter arc over it that stops at 98. */
function Score({ c }: { c: Colors }) {
  const g = useRef<THREE.Group>(null);
  const dot = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (g.current) g.current.rotation.y = Math.sin(t * 0.5) * 0.3;
    if (dot.current) dot.current.position.set(Math.cos(t * 0.8) * 1.5, Math.sin(t * 0.8) * 1.5, 0);
  });
  return (
    <group ref={g}>
      <mesh><torusGeometry args={[1.1, 0.06, 16, 96]} /><meshStandardMaterial color={c.rule} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.1, 0.09, 16, 96, Math.PI * 2 * 0.98]} /><meshStandardMaterial color={c.pop} roughness={0.35} /></mesh>
      <mesh ref={dot}><sphereGeometry args={[0.07, 16, 16]} /><meshStandardMaterial color={c.sage} /></mesh>
    </group>
  );
}

/** Twenty tiles in a 5 × 4 grid, moving in a slow wave. One mesh, drawn twenty times. */
function Shelves({ c }: { c: Colors }) {
  const m = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!m.current) return;
    const cols = [c.pop, c.sage, c.stone].map((x) => new THREE.Color(x));
    for (let i = 0; i < 20; i++) m.current.setColorAt(i, cols[i % 3]);
    if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true;
  }, [c.pop, c.sage, c.stone]);
  useFrame(({ clock }) => {
    if (!m.current) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < 20; i++) {
      const x = i % 5, y = Math.floor(i / 5);
      o.position.set((x - 2) * 0.62, (1.5 - y) * 0.62, Math.sin(t * 1.2 + x * 0.7 + y * 0.5) * 0.18);
      o.rotation.y = Math.sin(t * 0.8 + i) * 0.25;
      o.updateMatrix();
      m.current.setMatrixAt(i, o.matrix);
    }
    m.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={m} args={[undefined, undefined, 20]}>
      <boxGeometry args={[0.46, 0.46, 0.08]} />
      <meshStandardMaterial roughness={0.45} />
    </instancedMesh>
  );
}

function Scene({ slug }: { slug: string }) {
  const el = useThree((s) => s.gl.domElement);
  const c = useTokenColors(el, TOKENS, "#FF5A1F") as Colors;
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2.5, 3, 4]} intensity={2} />
      <Lean>{slug === "quickie-divorce" ? <Tracker c={c} /> : slug === "prenup-online" ? <Score c={c} /> : <Shelves c={c} />}</Lean>
    </>
  );
}

export default function ProjectScene({ slug, active }: { slug: string; active: boolean }) {
  return (
    <Canvas aria-hidden="true" dpr={[1, 1.75]} resize={{ offsetSize: true }} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 5.2], fov: 35 }} gl={{ antialias: true, alpha: true }}>
      <Scene slug={slug} />
    </Canvas>
  );
}
