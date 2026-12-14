"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { useTheme } from "@/lib/theme";
import { useTokenColors } from "@/lib/useTokenColors";
import { screenRect } from "@/lib/screenRect";
import { makeGlow } from "./glow";

/**
 * The hero's home desk: monitor, keyboard, mouse, lamp, mug, plant and a notebook (with "atom." on its page), built from simple
 * shapes in the theme's colours. As the visitor scrolls, the camera moves in until the monitor sits
 * big in the middle of the window, still in its frame on the desk, and the story plays on its screen
 * (an HTML layer placed exactly over it: see screenRect and Opening.tsx). On phones it fills the window.
 */

const TOKENS = {
  desk: "--color-desk", device: "--color-device", panel: "--color-panel", ink: "--color-ink", dim: "--color-dim",
  rule: "--color-rule", pop: "--color-pop", onPop: "--color-on-pop", sage: "--color-sage", accent: "--color-accent",
  hl: "--color-hl", mark: "--color-mark", deep: "--color-deep",
};
type Colors = Record<keyof typeof TOKENS, string>;

/** The screen: its centre and size, in scene units. The camera ends square on to it. */
const SCREEN = { w: 1.6, h: 0.9, y: 0.8, z: -0.304 };
const FOV = 35;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

// Area lights (the monitor's glow) need their lookup tables set up once.
if (typeof window !== "undefined") RectAreaLightUniformsLib.init();

/**
 * The notebook's open page: ruled lines, "atom." written at the top, a small sketch of an atom and a few
 * notes in the margin, so the notebook reads as mine at a glance. Change the words here.
 */
const PAGE_NOTES = ["Semantic HTML", "Core Web Vitals", "SEO + schema"];

function drawPage(ctx: CanvasRenderingContext2D, c: Colors, display: string, body: string) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = c.panel; ctx.fillRect(0, 0, W, H);
  // Ruled lines and the margin line.
  ctx.fillStyle = c.rule;
  for (let y = 120; y < H - 20; y += 34) ctx.fillRect(24, y, W - 48, 2);
  ctx.fillStyle = c.pop; ctx.fillRect(58, 0, 3, H);
  // "atom." at the top.
  ctx.fillStyle = c.ink; ctx.textAlign = "left";
  ctx.font = `700 ${W * 0.2}px ${display}`; ctx.fillText("atom", 76, 96);
  const tw = ctx.measureText("atom").width;
  ctx.fillStyle = c.pop; ctx.beginPath(); ctx.arc(76 + tw + 12, 88, 9, 0, Math.PI * 2); ctx.fill();
  // An atom sketch: three orbits round an orange nucleus.
  const cx = W * 0.66, cy = H * 0.55;
  ctx.strokeStyle = c.ink; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, 78, 26, (i * Math.PI) / 3, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = c.pop; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.ink; [[0.35, 78], [2.4, 78], [4.4, 78]].forEach(([a], i) => { const r = 78, k = (i * Math.PI) / 3; const x = Math.cos(a) * r, y = Math.sin(a) * 26; ctx.beginPath(); ctx.arc(cx + x * Math.cos(k) - y * Math.sin(k), cy + x * Math.sin(k) + y * Math.cos(k), 6, 0, Math.PI * 2); ctx.fill(); });
  // A short checklist down the left of the page.
  ctx.font = `500 ${W * 0.055}px ${body}`;
  PAGE_NOTES.forEach((t, i) => { const y = H * 0.82 + i * 34 - 34; ctx.fillStyle = c.pop; ctx.fillText("\u2713", 74, y); ctx.fillStyle = c.dim; ctx.fillText(t, 100, y); });
}

/** The sticky note on the monitor's bezel: an orange note with two short lines. Change the words here. */
const NOTE = { top: "always:", name: "Fast", bottom: "& found  \u2713" };

function drawNote(ctx: CanvasRenderingContext2D, c: Colors, display: string, body: string) {
  const S = ctx.canvas.width;
  ctx.fillStyle = c.pop; ctx.fillRect(0, 0, S, S);
  // A slightly darker strip along the top, where a real note's glue is.
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(0, 0, S, S * 0.12);
  ctx.fillStyle = c.onPop; ctx.textAlign = "left";
  ctx.font = `500 ${S * 0.1}px ${body}`; ctx.fillText(NOTE.top, S * 0.1, S * 0.3);
  ctx.font = `700 ${S * 0.24}px ${display}`; ctx.fillText(NOTE.name, S * 0.08, S * 0.57);
  ctx.fillRect(S * 0.1, S * 0.63, S * 0.62, S * 0.018);
  ctx.font = `500 ${S * 0.1}px ${body}`; ctx.fillText(NOTE.bottom, S * 0.1, S * 0.79);
}

/** Draws the monitor's picture: the same layout the story screen opens with, so the hand-off is seamless. */
function drawScreen(ctx: CanvasRenderingContext2D, c: Colors, font: string) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = c.panel; ctx.fillRect(0, 0, W, H);
  // Top bar
  ctx.fillStyle = c.deep; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = c.rule; ctx.fillRect(0, 64, W, 2);
  ctx.fillStyle = c.panel; ctx.beginPath(); ctx.roundRect(W / 2 - 190, 16, 380, 32, 16); ctx.fill();
  ctx.fillStyle = c.dim; ctx.font = `500 18px ${font}`; ctx.textAlign = "center"; ctx.fillText("dhanamoorthi.com", W / 2, 38);
  ctx.textAlign = "left";
  // Left: the first beat
  ctx.fillStyle = c.accent; ctx.font = `600 22px ${font}`; ctx.fillText("The idea", 150, 200);
  ctx.fillStyle = c.ink; ctx.font = `600 96px ${font}`; ctx.fillText("A button.", 146, 300);
  ctx.fillStyle = c.dim; ctx.font = `400 26px ${font}`; ctx.fillText("Anyone can add a button.", 150, 360); ctx.fillText("It takes a minute.", 150, 396);
  // Right: the preview card with its button
  ctx.fillStyle = c.deep; ctx.beginPath(); ctx.roundRect(W * 0.54, 150, W * 0.34, 380, 28); ctx.fill();
  ctx.fillStyle = c.pop; ctx.beginPath(); ctx.roundRect(W * 0.71 - 110, 310, 220, 64, 32); ctx.fill();
  ctx.fillStyle = c.onPop; ctx.font = `600 26px ${font}`; ctx.textAlign = "center"; ctx.fillText("Book now", W * 0.71, 351);
  ctx.textAlign = "left";
}

function Desk({ progress }: { progress: MotionValue<number> }) {
  const gl = useThree((s) => s.gl);
  const c = useTokenColors(gl.domElement, TOKENS, "#888888") as Colors;
  const dark = useTheme() === "ember";
  const rig = useRef<THREE.Group>(null);
  const steam = useRef<THREE.Group>(null);
  const keys = useRef<THREE.InstancedMesh>(null);
  const wipe = useRef<THREE.MeshBasicMaterial>(null);

  // The screen picture, redrawn when the theme (and so the colours) change, once the web font is ready.
  const tex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280; canvas.height = 720;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  const page = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 360; canvas.height = 510;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const note = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 256;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => {
    let live = true;
    const font = getComputedStyle(document.body).fontFamily || "sans-serif";
    const display = getComputedStyle(document.querySelector(".font-display") ?? document.body).fontFamily || font;
    document.fonts.ready.then(() => {
      if (!live) return;
      const ctx = (tex.image as HTMLCanvasElement).getContext("2d");
      const nctx = (page.image as HTMLCanvasElement).getContext("2d");
      if (!ctx || !nctx) return;
      drawScreen(ctx, c, font);
      drawPage(nctx, c, display, font);
      const sctx = (note.image as HTMLCanvasElement).getContext("2d");
      if (sctx) { drawNote(sctx, c, display, font); note.needsUpdate = true; }
      tex.needsUpdate = true;
      page.needsUpdate = true;
    });
    return () => { live = false; };
  }, [tex, page, note, c]);
  useEffect(() => () => { tex.dispose(); page.dispose(); note.dispose(); }, [tex, page, note]);

  const glow = useMemo(() => makeGlow(), []);
  useEffect(() => () => glow.dispose(), [glow]);
  // The lamp's spot points down at the desk beside the mug.
  const lampTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0.85, 0, 0.05); return o; }, []);

  // Keyboard keys: one instanced mesh, 14 × 4.
  useEffect(() => {
    const m = keys.current;
    if (!m) return;
    const o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) {
      o.position.set(-0.4 + k * 0.0615, 0.036, 0.11 + r * 0.064);
      o.scale.set(r === 3 && k > 3 && k < 10 ? (k === 4 ? 6 : 0.0001) : 1, 1, 1);
      if (r === 3 && k === 4) o.position.x += 0.0615 * 2.5;
      o.updateMatrix(); m.setMatrixAt(i++, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);

  const v = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), p0: new THREE.Vector3(), t0: new THREE.Vector3(0, 0.42, -0.1), p1: new THREE.Vector3(), t1: new THREE.Vector3(0, SCREEN.y, SCREEN.z) }), []);

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = state.size;
    const narrow = w < 768;
    const e = smooth(clamp01(progress.get()));
    const idle = 1 - e;

    // The end pose: square on to the screen, at the distance that makes it exactly the size of the
    // HTML screen (framed), or just covering the window (phones). View offset then moves it into place.
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const r = screenRect(w, h);
    const d = r.framed ? (SCREEN.w * h) / (r.w * 2 * tan) : (Math.min(SCREEN.h, SCREEN.w / (w / h)) / (2 * tan)) * 0.97;
    const fx = r.framed ? w / 2 - (r.x + r.w / 2) : 0;
    const fy = r.framed ? h / 2 - (r.y + r.h / 2) : 0;
    v.p0.set(narrow ? 0.9 : 2.15, narrow ? 1.5 : 1.6, narrow ? 4.9 : 4.6);
    v.p1.set(0, SCREEN.y, SCREEN.z + d);
    v.p.lerpVectors(v.p0, v.p1, e);
    v.t.lerpVectors(v.t0, v.t1, e);
    // Before the zoom, the desk leans gently toward the pointer.
    v.p.set(v.p.x + state.pointer.x * 0.25 * idle, v.p.y + state.pointer.y * 0.12 * idle, v.p.z);
    cam.position.copy(v.p);
    cam.lookAt(v.t);
    // At rest the desk sits to the right of the text (below it on phones); it slides into place as it zooms.
    const sx = narrow ? 0 : -w * 0.27, sy = narrow ? -h * 0.36 : 0;
    cam.setViewOffset(w, h, sx + (fx - sx) * e, sy + (fy - sy) * e, w, h);

    // Near the end of the zoom the picture clears to the plain screen colour, so the HTML screen that
    // takes over (Opening.tsx) never shows on top of a different layout: no doubled heading or button.
    if (wipe.current) wipe.current.opacity = smooth(clamp01((e - 0.8) / 0.15));
    if (rig.current) rig.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.04 * idle;
    if (steam.current) steam.current.children.forEach((s, i) => {
      const k = (state.clock.elapsedTime * 0.35 + i / 3) % 1;
      s.position.y = 0.2 + k * 0.3;
      s.position.x = Math.sin(k * 6 + i) * 0.02;
      s.scale.setScalar(0.5 + k);
      ((s as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.sin(k * Math.PI) * (dark ? 0.22 : 0.4) * idle;
    });
    void delta;
  });

  return (
    <>
      {/* Soft studio reflections, built locally (no HDR download): a big key panel, a rim strip and a
          warm bounce, so metal and gloss pick up highlights instead of looking flat. */}
      <Environment resolution={128} frames={1} environmentIntensity={dark ? 0.35 : 0.6}>
        <Lightformer form="rect" intensity={2.4} position={[3, 4, 3]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 2, -2]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={0.8} color="#FFD2A8" position={[0, -3, 3]} scale={4} target={[0, 0, 0]} />
      </Environment>
      <ambientLight intensity={dark ? 0.25 : 0.7} />
      <directionalLight position={[3, 4, 3]} intensity={dark ? 1.1 : 2.0} />
      <hemisphereLight args={[c.panel, c.desk, dark ? 0.3 : 0.5]} />
      {/* The monitor lights the desk in front of it, strongest in the dark theme. */}
      <rectAreaLight position={[0, SCREEN.y, SCREEN.z + 0.02]} width={SCREEN.w} height={SCREEN.h} intensity={dark ? 7 : 2} color="#EAF0FF" ref={(l: THREE.RectAreaLight | null) => l?.lookAt(0, 0.1, 0.6)} />
      <group ref={rig}>
        {/* Desk */}
        <RoundedBox args={[2.8, 0.07, 1.25]} radius={0.025} position={[0, -0.035, 0]}><meshStandardMaterial color={c.desk} roughness={0.6} envMapIntensity={0.6} /></RoundedBox>
        {[[-1.3, -0.55], [1.3, -0.55], [-1.3, 0.55], [1.3, 0.55]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.47, z]}><boxGeometry args={[0.05, 0.8, 0.05]} /><meshStandardMaterial color={c.device} roughness={0.5} metalness={0.3} /></mesh>
        ))}

        {/* Monitor */}
        <RoundedBox args={[0.44, 0.025, 0.26]} radius={0.01} position={[0, 0.0125, -0.36]}><meshStandardMaterial color={c.device} roughness={0.4} metalness={0.4} /></RoundedBox>
        <mesh position={[0, 0.2, -0.4]}><boxGeometry args={[0.07, 0.38, 0.04]} /><meshStandardMaterial color={c.device} roughness={0.4} metalness={0.4} /></mesh>
        <RoundedBox args={[1.7, 0.99, 0.05]} radius={0.02} position={[0, SCREEN.y, -0.33]}><meshPhysicalMaterial color={c.device} roughness={0.3} metalness={0.2} clearcoat={0.8} clearcoatRoughness={0.25} /></RoundedBox>
        <mesh position={[0, SCREEN.y, SCREEN.z]}><planeGeometry args={[SCREEN.w, SCREEN.h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <mesh position={[0, SCREEN.y, SCREEN.z + 0.001]}><planeGeometry args={[SCREEN.w, SCREEN.h]} /><meshBasicMaterial ref={wipe} color={c.panel} toneMapped={false} transparent opacity={0} depthWrite={false} /></mesh>


        {/* A sticky note on the bezel corner, just clear of the screen so the story steps never cover it */}
        <mesh position={[0.905, 1.15, -0.3]} rotation={[0, 0, 0.1]}><planeGeometry args={[0.17, 0.17]} /><meshStandardMaterial map={note} roughness={0.9} /></mesh>

        {/* Keyboard and mouse */}
        <RoundedBox args={[0.95, 0.03, 0.3]} radius={0.012} position={[0, 0.015, 0.2]}><meshStandardMaterial color={c.device} roughness={0.5} /></RoundedBox>
        <group position={[0, 0, 0]}>
          <instancedMesh ref={keys} args={[undefined, undefined, 56]}>
            <boxGeometry args={[0.05, 0.014, 0.05]} />
            <meshStandardMaterial color={c.panel} roughness={0.6} />
          </instancedMesh>
        </group>
        <mesh position={[0.64, 0.02, 0.22]} scale={[0.055, 0.03, 0.09]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={c.panel} roughness={0.4} /></mesh>

        {/* Mug with steam */}
        <group position={[0.98, 0, -0.02]}>
          <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.07, 0.062, 0.17, 32]} /><meshPhysicalMaterial color={c.pop} roughness={0.35} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
          <mesh position={[0.075, 0.09, 0]}><torusGeometry args={[0.04, 0.012, 12, 24]} /><meshPhysicalMaterial color={c.pop} roughness={0.35} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
          <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.062, 32]} /><meshStandardMaterial color="#3A2416" roughness={0.15} /></mesh>
          <group ref={steam}>
            {[0, 1, 2].map((i) => (
              <sprite key={i} scale={0.09}><spriteMaterial map={glow} color={dark ? "#FFE9D6" : "#FFFFFF"} transparent opacity={0} depthWrite={false} /></sprite>
            ))}
          </group>
        </group>

        {/* Plant */}
        <group position={[-1.12, 0, -0.32]}>
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.11, 0.085, 0.2, 32]} /><meshStandardMaterial color={c.panel} roughness={0.7} /></mesh>
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.06, 0.3 + (i % 3) * 0.05, Math.sin(a) * 0.06]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]} scale={[0.05, 0.16, 0.025]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color={c.sage} roughness={0.5} envMapIntensity={0.5} />
              </mesh>
            );
          })}
        </group>

        {/* Lamp */}
        <group position={[1.1, 0, -0.42]}>
          <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.1, 0.11, 0.025, 32]} /><meshStandardMaterial color={c.device} metalness={0.4} roughness={0.4} /></mesh>
          <mesh position={[-0.06, 0.3, 0]} rotation={[0, 0, 0.35]}><cylinderGeometry args={[0.012, 0.012, 0.6, 12]} /><meshStandardMaterial color={c.device} metalness={0.4} roughness={0.4} /></mesh>
          <mesh position={[-0.26, 0.58, 0]} rotation={[0, 0, 1.25]}><cylinderGeometry args={[0.012, 0.012, 0.42, 12]} /><meshStandardMaterial color={c.device} metalness={0.4} roughness={0.4} /></mesh>
          <mesh position={[-0.46, 0.6, 0]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.1, 0.16, 32, 1, true]} /><meshStandardMaterial color={c.accent} side={THREE.DoubleSide} roughness={0.5} /></mesh>
          <mesh position={[-0.44, 0.55, 0]}><sphereGeometry args={[0.035, 16, 16]} /><meshBasicMaterial color="#FFE2C4" toneMapped={false} /></mesh>
          <sprite position={[-0.44, 0.53, 0]} scale={dark ? 0.7 : 0.25}><spriteMaterial map={glow} color="#FFB877" transparent opacity={dark ? 0.8 : 0.12} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
          <pointLight position={[-0.42, 0.5, 0]} intensity={dark ? 0.8 : 0.4} distance={1.2} color="#FFC48A" />
          <primitive object={lampTarget} position={[-0.25, 0, 0.45]} />
          <spotLight position={[-0.44, 0.52, 0]} target={lampTarget} angle={0.75} penumbra={0.9} intensity={dark ? 6 : 2.5} distance={2.2} decay={1.6} color="#FFC48A" />
        </group>

        {/* Notebook and pen */}
        <group position={[-0.82, 0, 0.24]} rotation={[0, 0.25, 0]}>
          <RoundedBox args={[0.3, 0.022, 0.4]} radius={0.006} position={[0, 0.011, 0]}><meshStandardMaterial color={c.accent} roughness={0.8} /></RoundedBox>
          <mesh position={[0.02, 0.024, 0]}><boxGeometry args={[0.24, 0.002, 0.34]} /><meshStandardMaterial color={c.panel} roughness={0.9} /></mesh>
          <mesh position={[0.02, 0.0256, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.24, 0.34]} /><meshStandardMaterial map={page} roughness={0.9} /></mesh>
          <mesh position={[0.2, 0.012, 0]} rotation={[Math.PI / 2, 0, 0.1]}><cylinderGeometry args={[0.008, 0.008, 0.32, 12]} /><meshStandardMaterial color={c.ink} /></mesh>
        </group>
        {/* Soft shadows under everything on the desk top, so nothing looks like it floats. */}
        <ContactShadows position={[0, 0.002, 0]} scale={[2.76, 1.21]} resolution={512} opacity={dark ? 0.75 : 0.45} blur={1.6} far={0.6} frames={1} color={dark ? "#000000" : "#3A2416"} />
      </group>
      <ContactShadows position={[0, -0.87, 0]} opacity={dark ? 0.6 : 0.3} scale={6} blur={2.6} far={1.4} frames={1} />
    </>
  );
}

export default function DeskScene({ active, progress, onReady }: { active: boolean; progress: MotionValue<number>; onReady?: () => void }) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [1.75, 1.35, 3.75], fov: FOV, near: 0.05, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      // Tell the page once the first frames are on screen, so the still underneath can fade away.
      onCreated={() => { if (onReady) setTimeout(onReady, 250); }}
    >
      <Desk progress={progress} />
    </Canvas>
  );
}
