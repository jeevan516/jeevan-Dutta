import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, Vector3 } from 'three';
import { seededRandom } from './Workstation';

/** The volume the motes live in: the warm key light's path over the desk and chair. */
const BOX_MIN = new Vector3(-1.1, 0.35, -1.35);
const BOX_SIZE = new Vector3(2.2, 1.6, 1.8);
/** Share of the points drawn a little larger and brighter, catching the light. */
const GLINT_SHARE = 0.05;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uBoxMin;
uniform vec3 uBoxSize;
attribute vec4 aSeed; // x: phase, y: speed, z: size, w: 1 for a brighter mote that twinkles
varying float vAlpha;
varying float vGlint;

void main() {
  float t = uTime * aSeed.y;
  vec3 p = position;
  // slow updraft that wraps around the box, plus a lazy sideways sway
  p.y = uBoxMin.y + mod(p.y - uBoxMin.y + t * 0.05, uBoxSize.y);
  p.x += sin(t * 0.6 + aSeed.x * 6.2831) * 0.07;
  p.z += cos(t * 0.45 + aSeed.x * 4.0) * 0.07;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aSeed.z * uPixelRatio / max(-mv.z, 0.1);

  // fade in at the bottom and out at the top so the wrap is never seen
  float h = (p.y - uBoxMin.y) / uBoxSize.y;
  vAlpha = smoothstep(0.0, 0.18, h) * (1.0 - smoothstep(0.75, 1.0, h));
  // glints twinkle
  vAlpha *= mix(1.0, 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 1.7 + aSeed.x * 40.0), 3.0), aSeed.w);
  vGlint = aSeed.w;
}
`;

const fragmentShader = /* glsl */ `
uniform float uOpacity;
varying float vAlpha;
varying float vGlint;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 dust = vec3(1.0, 0.93, 0.82);  // warm white
  vec3 glint = vec3(1.0, 0.8, 0.52);  // pale amber, like dust in lamp light
  gl_FragColor = vec4(mix(dust, glint, vGlint), a * vAlpha * uOpacity);
}
`;

/**
 * GPU particles: every point's motion is computed in the vertex shader from one time uniform, so
 * the CPU never touches the position buffer after it is built.
 */
export function DustMotes({ count, animate }: { count: number; animate: boolean }) {
  const pixelRatio = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = seededRandom(1984);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = BOX_MIN.x + rand() * BOX_SIZE.x;
      pos[i * 3 + 1] = BOX_MIN.y + rand() * BOX_SIZE.y;
      pos[i * 3 + 2] = BOX_MIN.z + rand() * BOX_SIZE.z;
      const glint = rand() < GLINT_SHARE ? 1 : 0;
      seed[i * 4] = rand();
      seed[i * 4 + 1] = 0.5 + rand() * 0.9;
      seed[i * 4 + 2] = glint ? 1.4 + rand() * 0.6 : 0.6 + rand() * 0.9;
      seed[i * 4 + 3] = glint;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new BufferAttribute(seed, 4));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 11 },
          uOpacity: { value: 0.32 },
          uBoxMin: { value: BOX_MIN },
          uBoxSize: { value: BOX_SIZE },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );
  material.uniforms.uPixelRatio.value = pixelRatio;

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    // advance only while animating, so pausing freezes the motes where they are
    if (animate) material.uniforms.uTime.value += Math.min(delta, 0.1);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />;
}
