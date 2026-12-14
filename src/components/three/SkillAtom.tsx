"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { skillGroups, skillNodes, skillTargets } from "@/content";
import { useTheme } from "@/lib/theme";
import { useTokenColors } from "@/lib/useTokenColors";
import { makeGlow } from "./glow";

/**
 * The skills atom. The nucleus is me; each orbit is a group of skills and each electron one skill.
 * Around it sit the projects. The chosen skill is joined to the projects that used it, with lines
 * that carry a small pulse: connect the dots. Picking happens in the list beside it (or by hovering
 * an electron); the canvas itself is decorative for screen readers.
 */

const TOKENS = { pop: "--color-pop", sage: "--color-sage", stone: "--color-stone", mark: "--color-mark", ink: "--color-ink", dim: "--color-dim", rule: "--color-rule", accent: "--color-accent" };
const A = 1.5, B = 0.56;
const TILT = 0.32; // a slight lean, so the orbits read as the classic atom symbol with some depth
const groupIndex = Object.fromEntries(skillGroups.map((g, i) => [g.id, i])) as Record<string, number>;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Where each project sits on the outer ring (fixed, facing the camera). */
const TARGET_POS = skillTargets.map((_, i) => {
  const a = Math.PI / 2 + (i / skillTargets.length) * Math.PI * 2;
  return new THREE.Vector3(Math.cos(a) * 1.85, Math.sin(a) * 1.6, 0.3);
});

/** Each skill's place on its orbit: evenly spaced within the group. */
const NODES = skillNodes.map((s) => {
  const g = groupIndex[s.group];
  const peers = skillNodes.filter((n) => n.group === s.group);
  const k = peers.findIndex((n) => n.id === s.id);
  return { ...s, g, phase: (k / peers.length) * Math.PI * 2 + g * 0.7 };
});

type Labels = React.RefObject<(HTMLElement | null)[]>;

function Scene({ selected, onPick, labels }: { selected: string; onPick: (id: string) => void; labels: Labels }) {
  const el = useThree((s) => s.gl.domElement);
  const c = useTokenColors(el, TOKENS, "#FF5A1F") as Record<keyof typeof TOKENS, string>;
  const dark = useTheme() === "ember";
  const tone = (g: number) => c[skillGroups[g].tone as "pop" | "sage" | "stone" | "ink"];
  const atom = useRef<THREE.Group>(null);
  const orbits = useRef<(THREE.Group | null)[]>([]);
  const electrons = useRef<(THREE.Group | null)[]>([]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const sel = NODES.find((n) => n.id === selected) ?? NODES[0];
  const used = new Set<string>(sel.used);

  const rings = useMemo(() => {
    const pts = Array.from({ length: 129 }, (_, k) => { const t = (k / 128) * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * A, Math.sin(t) * B, 0); });
    return skillGroups.map(() => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false })));
  }, []);
  const links = useMemo(() => skillTargets.map(() => {
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    return new THREE.Line(g, new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false }));
  }), []);
  useEffect(() => {
    rings.forEach((r, i) => (r.material as THREE.LineBasicMaterial).color.set(tone(i)));
    links.forEach((l) => (l.material as THREE.LineBasicMaterial).color.set(c.pop));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rings, links, c]);
  useEffect(() => () => { rings.forEach((r) => r.geometry.dispose()); links.forEach((l) => l.geometry.dispose()); }, [rings, links]);

  const nucleons = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const n = 12, y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = Math.PI * (3 - Math.sqrt(5)) * i, s = 0.17 + hash(i) * 0.04;
    return { p: [Math.cos(t) * r * s, y * s, Math.sin(t) * r * s] as [number, number, number], proton: i % 2 === 0 };
  }), []);

  const glow = useMemo(() => makeGlow(), []);
  useEffect(() => () => glow.dispose(), [glow]);

  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3() }), []);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    // Step back a little on narrow screens so the project labels on the ring stay inside.
    const z = state.size.width < 520 ? 6.6 : 5.4;
    if (Math.abs(state.camera.position.z - z) > 0.01) state.camera.position.setZ(z);
    const g = atom.current;
    if (g) {
      g.rotation.y += delta * 0.08;
      g.rotation.x += (state.pointer.y * 0.25 - g.rotation.x) * Math.min(1, delta * 2);
    }
    NODES.forEach((n, i) => {
      const e = electrons.current[i];
      if (!e) return;
      const u = t * 0.22 + n.phase;
      e.position.set(Math.cos(u) * A, Math.sin(u) * B, 0);
      const s = n.id === selected ? 1.7 : 1;
      e.scale.setScalar(e.scale.x + (s - e.scale.x) * Math.min(1, delta * 8));
    });
    // The links: from the chosen electron to each project that used it, with a pulse running along.
    const ei = NODES.findIndex((n) => n.id === selected);
    const from = electrons.current[ei];
    if (from) from.getWorldPosition(tmp.a);
    // Labels are plain page elements (in Skills.tsx), placed over their 3D points every frame.
    const { width: w, height: h } = state.size;
    const place = (el: HTMLElement | null | undefined, p: THREE.Vector3, dy: number) => {
      if (!el) return;
      tmp.b.copy(p).project(state.camera);
      el.style.setProperty("transform", `translate(-50%, -50%) translate(${((tmp.b.x + 1) / 2) * w}px, ${((1 - tmp.b.y) / 2) * h + dy}px)`);
    };
    place(labels.current?.[0], tmp.a, -24);
    TARGET_POS.forEach((p, i) => place(labels.current?.[i + 1], p, 22));
    skillTargets.forEach((tg, i) => {
      const line = links[i];
      const on = used.has(tg.id);
      line.visible = on;
      const pulse = pulses.current[i];
      if (pulse) pulse.visible = on;
      if (!on) return;
      const attr = line.geometry.getAttribute("position") as THREE.BufferAttribute;
      attr.setXYZ(0, tmp.a.x, tmp.a.y, tmp.a.z);
      attr.setXYZ(1, TARGET_POS[i].x, TARGET_POS[i].y, TARGET_POS[i].z);
      attr.needsUpdate = true;
      line.geometry.computeBoundingSphere();
      if (pulse) {
        const k = (t * 0.6 + i * 0.2) % 1;
        // The pulse lives inside the project's group (placed at TARGET_POS), so work relative to it.
        pulse.position.lerpVectors(tmp.a, TARGET_POS[i], k).sub(TARGET_POS[i]);
      }
    });
  });

  // Glows add light on the dark theme; on the light themes they are a soft tint instead (adding light
  // to a near-white page would vanish).
  const blend = dark ? THREE.AdditiveBlending : THREE.NormalBlending;

  return (
    <>
      {/* Lit like the hero desk: soft studio reflections built locally, a key light, and a warm rim
          from behind so the nucleus has an edge against the page. */}
      <Environment resolution={64} frames={1} environmentIntensity={dark ? 0.5 : 0.75}>
        <Lightformer form="rect" intensity={2.4} position={[3, 4, 3]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 2, -2]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={0.8} color="#FFD2A8" position={[0, -3, 3]} scale={4} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={dark ? 0.35 : 0.7} />
      <directionalLight position={[2.5, 3, 4]} intensity={dark ? 1.8 : 2.2} />
      <directionalLight position={[-2.5, 1.5, -3]} intensity={dark ? 3 : 1.6} color={c.pop} />
      <group ref={atom} scale={0.9}>
        <group>
          {nucleons.map((n, i) => (
            <mesh key={i} position={n.p}>
              <sphereGeometry args={[0.085, 32, 24]} />
              <meshPhysicalMaterial color={n.proton ? c.pop : c.ink} roughness={0.3} metalness={0.1} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.9} emissive={n.proton ? c.pop : "#000000"} emissiveIntensity={n.proton ? (dark ? 0.35 : 0.08) : 0} />
            </mesh>
          ))}
          <sprite scale={dark ? 1.25 : 1.05}><spriteMaterial map={glow} color={c.pop} transparent opacity={dark ? 0.55 : 0.22} depthWrite={false} blending={blend} toneMapped={false} /></sprite>
        </group>
        {skillGroups.map((sg, gi) => (
          <group key={sg.id} ref={(r) => { orbits.current[gi] = r; }} rotation={[TILT, 0.12 * gi, (gi / skillGroups.length) * Math.PI]}>
            <primitive object={rings[gi]} />
            {NODES.map((n, i) => n.g !== gi ? null : (
              <group key={n.id} ref={(r) => { electrons.current[i] = r; }}>
                <mesh onPointerOver={(e) => { e.stopPropagation(); onPick(n.id); }}>
                  <sphereGeometry args={[0.06, 20, 20]} />
                  <meshBasicMaterial color={tone(gi)} toneMapped={false} />
                </mesh>
                <sprite scale={0.36} raycast={() => null}><spriteMaterial map={glow} color={tone(gi)} transparent opacity={n.id === selected ? (dark ? 1 : 0.6) : (dark ? 0.45 : 0.25)} depthWrite={false} blending={blend} toneMapped={false} /></sprite>
              </group>
            ))}
          </group>
        ))}
      </group>

      {links.map((l, i) => <primitive key={i} object={l} />)}
      {skillTargets.map((tg, i) => (
        <group key={tg.id} position={TARGET_POS[i]}>
          <mesh><sphereGeometry args={[used.has(tg.id) ? 0.075 : 0.05, 20, 20]} /><meshBasicMaterial color={used.has(tg.id) ? c.pop : c.dim} toneMapped={false} /></mesh>
          {used.has(tg.id) && <sprite scale={0.34} raycast={() => null}><spriteMaterial map={glow} color={c.pop} transparent opacity={dark ? 0.7 : 0.3} depthWrite={false} blending={blend} toneMapped={false} /></sprite>}
          <mesh ref={(r) => { pulses.current[i] = r; }}><sphereGeometry args={[0.03, 12, 12]} /><meshBasicMaterial color={c.pop} toneMapped={false} /></mesh>
        </group>
      ))}
    </>
  );
}

export default function SkillAtom({ active, selected, onPick, labels }: { active: boolean; selected: string; onPick: (id: string) => void; labels: Labels }) {
  return (
    <Canvas aria-hidden="true" dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 5.4], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <Scene selected={selected} onPick={onPick} labels={labels} />
    </Canvas>
  );
}
