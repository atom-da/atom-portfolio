"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useTokenColors } from "@/lib/useTokenColors";
import { makeGlow, makeRim } from "./glow";

const R = 1.35;
const BODY = R * 0.975; // the solid globe sits just under the dots, so the far side's dots are hidden
const HALO = R * 1.12;
const REGIONS = 23; // one Next.js codebase, 23 regions (résumé). Points mark the count, not real map positions.

function fib(n: number, radius: number) {
  const out: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = golden * i;
    out.push(new THREE.Vector3(Math.cos(t) * r * radius, y * radius, Math.sin(t) * r * radius));
  }
  return out;
}

const TOKENS = { arcA: "--color-accent", arcB: "--color-pop", base: "--color-dim", hub: "--color-pop", dot: "--color-pop", body: "--color-panel" };

/**
 * Colours come from the tokens around the canvas, so inside the dark band it uses the band's colours.
 * Lit like the hero desk: soft studio reflections on a glossy dark body, a warm light from the hub
 * (where the code ships from), a bright rim and a haze around the edge, and glowing region points.
 */
function Globe() {
  const group = useRef<THREE.Group>(null);
  const dots = useRef<THREE.InstancedMesh>(null);
  const halos = useRef<THREE.Group>(null);
  const t0 = useRef<number | null>(null);
  const el = useThree((s) => s.gl.domElement);
  const c = useTokenColors(el, TOKENS, "#FF5A1F");

  const { base, hub, targets, curves } = useMemo(() => {
    const base = fib(1800, R);
    const hub = new THREE.Vector3(0.35, 0.9, 0.95).normalize().multiplyScalar(R);
    const pool = fib(REGIONS * 7, R);
    const targets = Array.from({ length: REGIONS }, (_, i) => pool[(i * 37 + 11) % pool.length]);
    const curves = targets.map((t) => {
      const mid = hub.clone().add(t).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(R + 0.25 + hub.distanceTo(t) * 0.35);
      return new THREE.QuadraticBezierCurve3(hub, mid, t).getPoints(48);
    });
    return { base, hub, targets, curves };
  }, []);

  const lines = useMemo(() => curves.map((pts, i) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    g.setDrawRange(0, 0);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: i % 3 === 0 ? c.arcA : c.arcB, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  }), [curves, c.arcA, c.arcB]);
  useEffect(() => () => lines.forEach((l) => { l.geometry.dispose(); (l.material as THREE.Material).dispose(); }), [lines]);

  const glow = useMemo(() => makeGlow(), []);
  const rim = useMemo(() => makeRim("inner", 0.7), []);
  const haze = useMemo(() => makeRim("halo", 0.32, BODY / HALO), []);
  useEffect(() => () => { glow.dispose(); rim.dispose(); haze.dispose(); }, [glow, rim, haze]);
  useEffect(() => { rim.uniforms.uColor.value.set(c.arcA); haze.uniforms.uColor.value.set(c.arcB); }, [rim, haze, c.arcA, c.arcB]);

  const basePositions = useMemo(() => new Float32Array(base.flatMap((v) => [v.x, v.y, v.z])), [base]);
  const hubLight = useMemo(() => hub.clone().multiplyScalar(1.12), [hub]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const hubGlow = useRef<THREE.Sprite>(null);
  const wp = useMemo(() => new THREE.Vector3(), []);
  /** 1 when a point faces the camera, 0 once it is round the back. */
  const facing = (o: THREE.Object3D) => THREE.MathUtils.smoothstep(o.getWorldPosition(wp).normalize().z, -0.05, 0.3);

  useFrame((state, delta) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - t0.current;
    if (group.current) {
      // A slow sway, not a full spin: the hub and most arcs stay on the side facing the visitor
      // (a full turn would hide them behind the solid globe for half of every lap).
      group.current.rotation.y = -0.6 + Math.sin(t * 0.16) * 0.55;
      group.current.rotation.x += (state.pointer.y * 0.2 - group.current.rotation.x) * Math.min(1, delta * 2);
      group.current.updateMatrixWorld();
    }
    if (hubGlow.current) hubGlow.current.scale.setScalar(0.55 * facing(hubGlow.current));
    lines.forEach((line, i) => {
      const p = THREE.MathUtils.clamp((t - 0.3 - i * 0.09) / 0.8, 0, 1);
      line.geometry.setDrawRange(0, Math.floor(p * 49));
    });
    if (dots.current) {
      targets.forEach((v, i) => {
        const on = THREE.MathUtils.clamp((t - 1.0 - i * 0.09) / 0.3, 0, 1);
        const pulse = 1 + Math.sin(t * 2.4 + i) * 0.18;
        dummy.position.copy(v);
        dummy.scale.setScalar(on * pulse);
        dummy.updateMatrix();
        dots.current!.setMatrixAt(i, dummy.matrix);
        // Each region's glow swells as its arc lands, then breathes with the dot.
        // Glows draw over the globe (not cut by it), so they fade out as their point turns away.
        const h = halos.current?.children[i];
        if (h) h.scale.setScalar(0.26 * on * (0.85 + (pulse - 1) * 1.6) * facing(h));
      });
      dots.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {/* Built locally like the desk's (no HDR download): a wide key, a cool strip and a warm low bounce. */}
      <Environment resolution={64} frames={1} environmentIntensity={0.3}>
        <Lightformer form="rect" intensity={1.6} position={[-5, 3, 1]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#C9D6FF" position={[4, 1, -2]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={0.9} color="#FFB98A" position={[0, -3, 3]} scale={4} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={0.15} />
      <directionalLight position={[-3, 3.5, 4]} intensity={0.9} />

      <group ref={group} rotation={[0.2, -0.6, 0]}>
        <mesh>
          <sphereGeometry args={[BODY, 64, 48]} />
          <meshPhysicalMaterial color={c.body} roughness={0.6} metalness={0.2} clearcoat={0.35} clearcoatRoughness={0.6} envMapIntensity={0.8} />
        </mesh>
        <mesh material={rim}><sphereGeometry args={[BODY * 1.002, 64, 48]} /></mesh>
        {/* The hub lights the globe around it, so the place everything ships from reads warm. */}
        <pointLight position={hubLight} intensity={2.4} distance={1.6} decay={1.5} color={c.hub} />

        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[basePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.018} color={c.base} sizeAttenuation transparent opacity={0.6} depthWrite={false} />
        </points>
        {lines.map((l, i) => <primitive key={i} object={l} />)}
        <mesh position={hub}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color={c.hub} toneMapped={false} />
        </mesh>
        <sprite ref={hubGlow} position={hub} scale={0.55}><spriteMaterial map={glow} color={c.hub} transparent opacity={0.9} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
        <instancedMesh ref={dots} args={[undefined, undefined, REGIONS]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={c.dot} toneMapped={false} />
        </instancedMesh>
        <group ref={halos}>
          {targets.map((v, i) => (
            <sprite key={i} position={v} scale={0}><spriteMaterial map={glow} color={c.dot} transparent opacity={0.75} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
          ))}
        </group>
      </group>
      <mesh material={haze}><sphereGeometry args={[HALO, 64, 48]} /></mesh>
    </>
  );
}

export default function RegionGlobe({ active }: { active: boolean }) {
  return (
    <Canvas aria-hidden="true" dpr={[1, 2]} resize={{ offsetSize: true }} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 4.9], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <Globe />
    </Canvas>
  );
}
