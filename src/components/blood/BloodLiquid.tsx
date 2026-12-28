import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import { ACESFilmicToneMapping, MathUtils, SRGBColorSpace, type Group, type Mesh } from 'three';

/** Blood red, from blood-lang.org (fills); the deeper tone is its shadow side. */
const RED = '#dc1f3a';
const DEEP = '#7a0b1c';

export interface BloodLiquidProps {
  /** Draw frames only while the canvas is on screen. */
  active: boolean;
  /** False under prefers-reduced-motion: a single still frame. */
  animate: boolean;
  /** Increments on every splash (click, tap, Enter/Space or the Splash button). */
  splash: number;
  onReady: () => void;
}

type DistortImpl = { distort: number; speed: number };

function Blob({ animate, splash }: { animate: boolean; splash: number }) {
  const group = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const material = useRef<DistortImpl>(null);
  const kick = useRef(0);
  const { pointer } = useThree();

  useEffect(() => {
    // with no animation there are no frames to settle the splash, so it would stay frozen mid-splash
    if (splash > 0 && animate) kick.current = 1;
  }, [splash, animate]);

  useFrame((_, delta) => {
    const g = group.current;
    const m = material.current;
    if (!g || !m) return;
    const d = Math.min(delta, 0.05);
    // the blob leans towards the pointer and drifts on its own
    g.rotation.y = MathUtils.damp(g.rotation.y, pointer.x * 0.6, 3, d) + (animate ? d * 0.15 : 0);
    g.rotation.x = MathUtils.damp(g.rotation.x, -pointer.y * 0.35, 3, d);
    g.position.x = MathUtils.damp(g.position.x, pointer.x * 0.25, 2.5, d);
    g.position.y = MathUtils.damp(g.position.y, pointer.y * 0.15, 2.5, d);
    // a splash throws the surface around, then it settles
    kick.current = Math.max(0, kick.current - d * 0.9);
    m.distort = 0.52 + kick.current * 0.4;
    m.speed = 1.6 + kick.current * 5;
    if (body.current) {
      const s = 1 + kick.current * 0.12;
      body.current.scale.set(s * 1.55, s * 0.92, s);
    }
  });

  return (
    <group ref={group}>
      <mesh ref={body} rotation={[0, 0, -0.42]} scale={[1.55, 0.92, 1]}>
        <icosahedronGeometry args={[1, 64]} />
        <MeshDistortMaterial
          ref={material as never}
          color={RED}
          emissive={DEEP}
          emissiveIntensity={0.25}
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.05}
          distort={0.52}
          speed={animate ? 1.6 : 0}
        />
      </mesh>
      <Droplets animate={animate} />
    </group>
  );
}

/** A few red drops orbiting the body, like the spray on blood-lang.org. */
function Droplets({ animate }: { animate: boolean }) {
  const ref = useRef<Group>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const r = 1.9 + (i % 3) * 0.28;
        return { a, r, y: Math.sin(i * 1.7) * 0.7, s: 0.05 + ((i * 37) % 7) / 100 };
      }),
    [],
  );
  useFrame((_, delta) => {
    if (ref.current && animate) ref.current.rotation.y += Math.min(delta, 0.05) * 0.25;
  });
  return (
    <group ref={ref}>
      {drops.map((p, i) => (
        <mesh key={i} position={[Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r * 0.6]}>
          <sphereGeometry args={[p.s, 24, 24]} />
          <meshPhysicalMaterial color={RED} roughness={0.1} clearcoat={1} emissive={DEEP} emissiveIntensity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

export default function BloodLiquid({ active, animate, splash, onReady }: BloodLiquidProps) {
  const dpr = useMemo<[number, number]>(() => [1, 2], []);
  return (
    <Canvas
      frameloop={!active ? 'never' : animate ? 'always' : 'demand'}
      dpr={dpr}
      camera={{ fov: 30, position: [0, 0, 7.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.outputColorSpace = SRGBColorSpace;
        gl.domElement.style.touchAction = 'pan-y';
      }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-4, -2, -3]} intensity={0.8} color="#ff8a9a" />
      {/* Studio reflections built locally from light panels (no HDR file is fetched) */}
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} form="rect" />
        <Lightformer intensity={1.6} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} form="rect" />
        <Lightformer intensity={1.2} position={[5, -1, 1]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} form="ring" color="#ffd6dc" />
      </Environment>
      <Blob animate={animate} splash={splash} />
      <Sparkles count={90} scale={[7, 4, 3]} size={1.6} speed={animate ? 0.25 : 0} opacity={0.55} color="#edece7" />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
