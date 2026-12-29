import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, RoundedBox } from '@react-three/drei';
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  MeshDepthMaterial,
  Object3D,
  PlaneGeometry,
  RGBADepthPacking,
  type Group,
  type InstancedMesh,
  type PointLight,
} from 'three';
import { createFloorAlphaTexture, createGlowTexture, createLeafTexture, createRingHaloTexture, createScreenTexture } from './textures';

export const PALETTE = {
  floor: '#13233f',
  deskTop: '#f4f6f8',
  deskLeg: '#15191f',
  chair: '#16181d',
  chairDark: '#0d0f13',
  piping: '#b6e02b',
  monitor: '#1c4a3a',
  monitorBack: '#143a2d',
  teal: '#2dd4bf',
  purple: '#a78bfa',
};

const CHAIR_Z = 0.12;

/** Small seeded PRNG (mulberry32): the procedural props look the same on every load. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Instance {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: [number, number, number];
  color: string;
}

/** Writes matrices and colours into an InstancedMesh once (one draw call for the whole group). */
function useInstances(ref: React.RefObject<InstancedMesh | null>, items: Instance[]) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    const c = new Color();
    items.forEach((it, i) => {
      o.position.set(...it.position);
      o.rotation.set(...(it.rotation ?? [0, 0, 0]));
      o.scale.set(...it.scale);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(it.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [ref, items]);
}

/** Keycaps generated in code: 13-key rows, a space bar row, two teal accent keys. One draw call. */
function KeyboardKeys() {
  const ref = useRef<InstancedMesh>(null);
  const items = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    const pitch = 0.0355;
    const x0 = -0.215;
    const cap = (col: number, row: number, units = 1, color = '#e9edf2') =>
      out.push({
        position: [x0 + (col + (units - 1) / 2) * pitch, 0.021, -0.055 + row * 0.037],
        scale: [0.03 + (units - 1) * pitch, 0.014, 0.03],
        color,
      });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 13; c++) cap(c, r, 1, (r === 0 && c === 0) || (r === 2 && c === 12) ? '#2dd4bf' : '#e9edf2');
    // bottom row: three modifiers, a six-unit space bar, three modifiers
    [0, 1, 2].forEach((c) => cap(c, 3, 1, '#c9d0d9'));
    cap(3, 3, 7);
    [10, 11, 12].forEach((c) => cap(c, 3, 1, '#c9d0d9'));
    return out;
  }, []);
  useInstances(ref, items);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      {/* PBT-like keycaps: matte plastic */}
      <meshStandardMaterial roughness={0.62} metalness={0} />
    </instancedMesh>
  );
}

const BOOK_COLOURS = ['#1e3a5f', '#2dd4bf', '#e8e4da', '#f2a541', '#3a414c', '#a78bfa', '#c9b79c', '#2a3a5c'];

/** A row of books with seeded heights, thicknesses and calm JD colours. */
function BookRow() {
  const ref = useRef<InstancedMesh>(null);
  const items = useMemo<Instance[]>(() => {
    const rand = seededRandom(20261229);
    const out: Instance[] = [];
    let z = -1.3;
    for (let i = 0; i < 8; i++) {
      const thick = 0.026 + rand() * 0.02;
      const h = 0.15 + rand() * 0.08;
      const d = 0.12 + rand() * 0.035;
      // the last book leans on its neighbour
      const lean = i === 7 ? -0.32 : (rand() - 0.5) * 0.03;
      out.push({
        position: [0.84 + (d - 0.15) / 2, h / 2 + (i === 7 ? -0.008 : 0), z + thick / 2 + (i === 7 ? 0.035 : 0)],
        rotation: [lean, 0, 0],
        scale: [d, h, thick],
        color: BOOK_COLOURS[i % BOOK_COLOURS.length],
      });
      z += thick + 0.002;
    }
    return out;
  }, []);
  useInstances(ref, items);
  return (
    <group position={[0, 0.778, 0]}>
      <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        {/* cloth-bound covers: rough, a faint sheen */}
        <meshPhysicalMaterial roughness={0.72} sheen={0.4} sheenRoughness={0.6} sheenColor="#ffffff" />
      </instancedMesh>
    </group>
  );
}

const LEAF_COUNT = 16;

/**
 * Potted plant made of leaf cards. The cards are alpha-tested (no blending, no sorting), and a
 * matching depth material makes the shadow follow the leaf outline instead of the rectangle.
 */
function Plant() {
  const ref = useRef<InstancedMesh>(null);
  const leafTex = useMemo(() => createLeafTexture(), []);
  const geometry = useMemo(() => new PlaneGeometry(1, 1).translate(0, 0.5, 0), []); // pivot at the stem
  const depth = useMemo(
    () => new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: leafTex, alphaTest: 0.5, side: DoubleSide }),
    [leafTex],
  );
  useEffect(
    () => () => {
      leafTex.dispose();
      geometry.dispose();
      depth.dispose();
    },
    [leafTex, geometry, depth],
  );
  const items = useMemo<Instance[]>(() => {
    const rand = seededRandom(7);
    return Array.from({ length: LEAF_COUNT }, (_, i) => {
      const yaw = (i / LEAF_COUNT) * Math.PI * 2 * 2.618 + rand() * 0.4; // golden-angle-ish spiral
      const tilt = 0.25 + (i / LEAF_COUNT) * 0.75 + rand() * 0.15; // outer leaves lean further out
      const len = 0.15 + rand() * 0.07 - (i / LEAF_COUNT) * 0.03;
      const shade = ['#ffffff', '#e6f5ea', '#d2ead9'][i % 3];
      return {
        position: [Math.cos(yaw) * 0.012, 0.09, Math.sin(yaw) * 0.012] as [number, number, number],
        rotation: [tilt, -yaw + Math.PI / 2, 0] as [number, number, number],
        scale: [len * 0.48, len, 1] as [number, number, number],
        color: shade,
      };
    });
  }, []);
  useLayoutEffect(() => {
    // Euler order YXZ: turn around the stem first, then tip the leaf outwards
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    o.rotation.order = 'YXZ';
    const c = new Color();
    items.forEach((it, i) => {
      o.position.set(...it.position);
      const [tilt, yaw] = it.rotation!;
      o.rotation.set(tilt, yaw, 0);
      o.scale.set(...it.scale);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(it.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return (
    <group position={[-0.8, 0.778, -1.15]}>
      {/* terracotta pot and soil */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.065, 0.05, 0.1, 24]} />
        <meshStandardMaterial color="#f2a541" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.094, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.058, 20]} />
        <meshStandardMaterial color="#3b2a1f" roughness={1} />
      </mesh>
      <instancedMesh ref={ref} args={[geometry, undefined, LEAF_COUNT]} customDepthMaterial={depth} castShadow receiveShadow>
        <meshStandardMaterial map={leafTex} alphaTest={0.5} side={DoubleSide} shadowSide={DoubleSide} roughness={0.55} />
      </instancedMesh>
    </group>
  );
}

/** Gaming chair in black with yellow-green piping. */
export function GamingChair() {
  const legs = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2), []);
  return (
    <group position={[0, 0, CHAIR_Z]}>
      {/* base: five arms, casters, gas lift */}
      {legs.map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.2, 0.1, 0]} castShadow>
            <boxGeometry args={[0.4, 0.045, 0.06]} />
            <meshStandardMaterial color={PALETTE.chair} roughness={0.5} />
          </mesh>
          <mesh position={[0.4, 0.045, 0]} castShadow>
            <sphereGeometry args={[0.045, 14, 12]} />
            <meshStandardMaterial color={PALETTE.chairDark} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.13, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.07, 20]} />
        <meshStandardMaterial color={PALETTE.chair} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.3, 14]} />
        <meshStandardMaterial color="#8a9099" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* seat with piping */}
      <RoundedBox args={[0.66, 0.13, 0.64]} radius={0.05} smoothness={3} position={[0, 0.5, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={PALETTE.chair} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.67, 0.025, 0.65]} radius={0.012} smoothness={2} position={[0, 0.462, 0]}>
        <meshStandardMaterial color={PALETTE.piping} roughness={0.55} />
      </RoundedBox>
      {/* seat side bolsters */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.09, 0.1, 0.6]} radius={0.04} smoothness={3} position={[s * 0.3, 0.58, -0.01]} castShadow>
          <meshPhysicalMaterial color={PALETTE.chairDark} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.45} />
        </RoundedBox>
      ))}

      {/* backrest */}
      <group position={[0, 1.13, 0.3]} rotation={[0.1, 0, 0]}>
        <RoundedBox args={[0.64, 1.1, 0.14]} radius={0.06} smoothness={3} castShadow>
          <meshPhysicalMaterial color={PALETTE.chair} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.45} />
        </RoundedBox>
        {/* piping stripes */}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.045, 0.96, 0.02]} radius={0.01} smoothness={2} position={[s * 0.17, -0.02, -0.075]}>
            <meshStandardMaterial color={PALETTE.piping} roughness={0.55} />
          </RoundedBox>
        ))}
        {/* wing bolsters */}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.1, 0.6, 0.17]} radius={0.045} smoothness={3} position={[s * 0.3, -0.12, -0.03]} castShadow>
            <meshPhysicalMaterial color={PALETTE.chairDark} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.45} />
          </RoundedBox>
        ))}
        {/* headrest pillow */}
        <RoundedBox args={[0.34, 0.2, 0.1]} radius={0.045} smoothness={3} position={[0, 0.5, -0.1]} castShadow>
          <meshPhysicalMaterial color={PALETTE.chairDark} roughness={0.6} clearcoat={0.3} clearcoatRoughness={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.36, 0.035, 0.11]} radius={0.015} smoothness={2} position={[0, 0.5, -0.1]}>
          <meshStandardMaterial color={PALETTE.piping} roughness={0.55} />
        </RoundedBox>
      </group>

      {/* armrests */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.38, 0.62, 0.02]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.04, 0.2, 0.05]} />
            <meshStandardMaterial color={PALETTE.chair} roughness={0.5} />
          </mesh>
          <RoundedBox args={[0.09, 0.04, 0.3]} radius={0.018} smoothness={2} position={[0, 0.2, -0.02]} castShadow>
            <meshStandardMaterial color={PALETTE.chairDark} roughness={0.6} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

/** White desk with thin black legs, a big dark-green monitor, keyboard, mouse, mug and a plant. */
export function Desk({ animate }: { animate: boolean }) {
  const screen = useMemo(() => createScreenTexture(), []);
  const glow = useRef<PointLight>(null);
  const animateRef = useRef(animate);
  animateRef.current = animate;
  useEffect(() => () => screen.dispose(), [screen]);

  useFrame(({ clock }) => {
    const t = animateRef.current ? clock.elapsedTime : 0;
    if (animateRef.current) screen.draw(t);
    if (glow.current) glow.current.intensity = 1.0 + (animateRef.current ? Math.sin(t * 7) * 0.1 + Math.sin(t * 2.3) * 0.15 : 0);
  });

  return (
    <group>
      {/* desk top and thin black legs */}
      <RoundedBox args={[2.0, 0.055, 0.9]} radius={0.022} smoothness={3} position={[0, 0.75, -0.9]} castShadow receiveShadow>
        {/* lacquered top: satin base under a glossy clear coat */}
        <meshPhysicalMaterial color={PALETTE.deskTop} roughness={0.5} clearcoat={0.7} clearcoatRoughness={0.18} />
      </RoundedBox>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 0.93, 0.36, -0.9 + sz * 0.38]} castShadow>
            <boxGeometry args={[0.04, 0.72, 0.04]} />
            <meshStandardMaterial color={PALETTE.deskLeg} roughness={0.32} metalness={0.85} />
          </mesh>
        )),
      )}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.93, 0.5, -0.9]} castShadow>
          <boxGeometry args={[0.03, 0.03, 0.76]} />
          <meshStandardMaterial color={PALETTE.deskLeg} roughness={0.32} metalness={0.85} />
        </mesh>
      ))}

      {/* monitor, angled slightly toward the right-hand viewer */}
      <group position={[0, 0.78, -1.14]} rotation={[0, 0.5, 0]}>
        <RoundedBox args={[0.42, 0.025, 0.24]} radius={0.01} smoothness={2} position={[0, 0.012, 0.02]} castShadow>
          <meshStandardMaterial color={PALETTE.monitorBack} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.17, -0.02]} castShadow>
          <boxGeometry args={[0.1, 0.34, 0.045]} />
          <meshStandardMaterial color={PALETTE.monitorBack} roughness={0.5} />
        </mesh>
        <group position={[0, 0.66, 0]}>
          <RoundedBox args={[1.3, 0.78, 0.07]} radius={0.035} smoothness={3} castShadow>
            {/* painted aluminium shell */}
            <meshStandardMaterial color={PALETTE.monitor} roughness={0.38} metalness={0.45} />
          </RoundedBox>
          {/* back panel details: logo dot and vent slots */}
          <mesh position={[0, 0.02, -0.0705]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.035, 20]} />
            <meshBasicMaterial color={PALETTE.teal} />
          </mesh>
          {[-0.2, -0.1, 0.1, 0.2].map((x) => (
            <mesh key={x} position={[x, -0.2, -0.0705]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.012, 0.12]} />
              <meshBasicMaterial color="#0a1f18" />
            </mesh>
          ))}
          <mesh position={[0, 0, -0.045]} castShadow>
            <boxGeometry args={[0.7, 0.5, 0.04]} />
            <meshStandardMaterial color={PALETTE.monitorBack} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.005, 0.0365]}>
            <planeGeometry args={[1.2, 0.7]} />
            <meshBasicMaterial map={screen.texture} toneMapped={false} />
          </mesh>
          {/* chin dot */}
          <mesh position={[0, -0.37, 0.036]}>
            <circleGeometry args={[0.012, 12]} />
            <meshBasicMaterial color={PALETTE.teal} />
          </mesh>
          <pointLight ref={glow} position={[0, 0, 0.9]} color="#9be8d6" intensity={1.0} distance={2.4} decay={2} />
        </group>
      </group>

      {/* keyboard */}
      <group position={[0, 0.7775, -0.64]}>
        <RoundedBox args={[0.52, 0.03, 0.19]} radius={0.012} smoothness={2} castShadow receiveShadow>
          {/* anodised aluminium case */}
          <meshStandardMaterial color="#2a3038" roughness={0.36} metalness={0.7} />
        </RoundedBox>
        <KeyboardKeys />
      </group>
      {/* mouse */}
      <RoundedBox args={[0.065, 0.03, 0.105]} radius={0.016} smoothness={3} position={[0.42, 0.7775, -0.62]} castShadow>
        <meshStandardMaterial color="#232830" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.008, 0.26]} radius={0.004} smoothness={2} position={[0.42, 0.7795, -0.62]}>
        <meshStandardMaterial color="#2a3a5c" roughness={0.9} />
      </RoundedBox>

      {/* mug */}
      <group position={[-0.72, 0.778, -0.7]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.09, 28]} />
          {/* glazed ceramic */}
          <meshPhysicalMaterial color="#2dd4bf" roughness={0.3} clearcoat={1} clearcoatRoughness={0.06} />
        </mesh>
        <mesh position={[0.045, 0.045, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.022, 0.008, 8, 16]} />
          <meshPhysicalMaterial color="#2dd4bf" roughness={0.3} clearcoat={1} clearcoatRoughness={0.06} />
        </mesh>
      </group>
      <Plant />
      <BookRow />
    </group>
  );
}

/** Floor disc, glowing teal/purple ring under the chair, and the soft halo around it. */
export function Floor({ animate, reflections }: { animate: boolean; reflections: boolean }) {
  const alpha = useMemo(() => createFloorAlphaTexture(), []);
  const glowTex = useMemo(() => createGlowTexture(), []);
  const haloTex = useMemo(() => createRingHaloTexture(), []);
  const halo = useRef<Group>(null);
  const animateRef = useRef(animate);
  animateRef.current = animate;
  useEffect(
    () => () => {
      alpha.dispose();
      glowTex.dispose();
      haloTex.dispose();
    },
    [alpha, glowTex, haloTex],
  );
  useFrame(({ clock }) => {
    if (halo.current && animateRef.current) halo.current.rotation.y = clock.elapsedTime * 0.25;
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, -0.1]} receiveShadow>
        <circleGeometry args={[2.9, 64]} />
        {reflections ? (
          // Glossy floor (desktop, high tier): a blurred planar reflection, mixed in lightly.
          <MeshReflectorMaterial
            color={PALETTE.floor}
            roughness={0.7}
            metalness={0.1}
            transparent
            alphaMap={alpha}
            resolution={256}
            blur={[300, 90]}
            mixBlur={1}
            mixStrength={0.9}
            mixContrast={1}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            mirror={0}
          />
        ) : (
          <meshStandardMaterial color={PALETTE.floor} roughness={0.85} transparent alphaMap={alpha} />
        )}
      </mesh>

      <group position={[0, 0.006, CHAIR_Z]}>
        {/* wide soft glow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshBasicMaterial map={glowTex} color={PALETTE.teal} transparent opacity={0.28} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        {/* conic teal -> purple halo, slowly turning */}
        <group ref={halo}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
            <planeGeometry args={[3.1, 3.1]} />
            <meshBasicMaterial map={haloTex} transparent opacity={0.6} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
          </mesh>
        </group>
        {/* bright core rings */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <torusGeometry args={[0.96, 0.012, 12, 96]} />
          <meshBasicMaterial color="#6ff3dd" transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[1.1, 0.007, 10, 96]} />
          <meshBasicMaterial color="#b79cff" transparent opacity={0.45} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.25, 0]} color="#7be8d6" intensity={1.2} distance={2.6} decay={2} />
        <pointLight position={[0.2, 0.3, 0.3]} color="#a78bfa" intensity={0.6} distance={2.4} decay={2} />
      </group>
    </group>
  );
}
