import * as THREE from "three";

/** A soft round glow (white centre fading to clear), for halos on lamps, electrons and map points. */
export function makeGlow() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const ctx = cv.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * A light rim around a sphere. "inner" brightens the sphere's own edge (put it on a sphere just over
 * the body); "halo" is a haze just outside the edge that fades to nothing (a slightly bigger sphere,
 * drawn from the inside). `edge` is the body's radius divided by the halo sphere's radius.
 */
export function makeRim(mode: "inner" | "halo", strength = 1, edge = 0.88) {
  const nzEdge = Math.sqrt(1 - edge * edge);
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color("#ffffff") }, uStrength: { value: strength } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      void main() {
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vN;
      void main() {
        float nz = abs(vN.z);
        ${mode === "inner"
          ? "float a = pow(1.0 - nz, 3.0);"
          : `float a = pow(clamp(nz / ${nzEdge.toFixed(4)}, 0.0, 1.0), 2.2);`}
        gl_FragColor = vec4(uColor, a * uStrength);
      }`,
    side: mode === "inner" ? THREE.FrontSide : THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
