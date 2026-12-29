import { useCallback, useEffect, useMemo, useRef, useState, type ElementRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ACESFilmicToneMapping, SRGBColorSpace, Vector3, type DirectionalLight } from 'three';
import { Avatar } from './Avatar';
import { DustMotes } from './DustMotes';
import { FrameWatchdog, decideTier, qualitySettings, readQualitySignals, type QualitySettings, type QualityTier } from './quality';
import { Desk, Floor, GamingChair } from './Workstation';

export interface DeskSceneProps {
  /** Rendering is paused (frameloop "never") while the card is off-screen. */
  active: boolean;
  /** Idle animation + auto-rotate. False under prefers-reduced-motion or when the user paused it. */
  animate: boolean;
  /** Wheel zoom is only offered with a fine pointer, after the visitor engaged with the scene. */
  allowZoom: boolean;
  /** The visitor's OS asks for reduced motion: no particles at all. */
  reducedMotion: boolean;
  onEngage: () => void;
  onReady: () => void;
}

type OrbitControlsImpl = ElementRef<typeof OrbitControls>;

const TARGET = new Vector3(-0.05, 0.86, -0.15);
const HOME = new Vector3(4.4, 2.25, 2.1).sub(TARGET).normalize();

/** Keeps the whole scene in frame on narrow (portrait) canvases by moving the camera back. */
function FitCamera({ controls }: { controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera, size } = useThree();
  const first = useRef(true);
  const bucket = Math.round((size.width / Math.max(size.height, 1)) * 10) / 10;
  useEffect(() => {
    const distance = Math.min(Math.max(3.4 / (0.574 * Math.max(bucket, 0.3)), 5.2), 11);
    const offset = first.current ? HOME.clone() : camera.position.clone().sub(TARGET).normalize();
    camera.position.copy(TARGET).addScaledVector(offset, distance);
    camera.lookAt(TARGET);
    if (controls.current) {
      controls.current.minDistance = distance * 0.72;
      controls.current.maxDistance = distance * 1.25;
      controls.current.update();
    }
    first.current = false;
  }, [bucket, camera, controls]);
  return null;
}

/** Signals once the first frame has been drawn (the static fallback then fades out). */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 1) onReady(); // also true in demand mode, which draws a single frame
  });
  return null;
}

/** Drops to the low tier when frames stay slower than ~35 fps for about two seconds. */
function Watchdog({ onDegrade }: { onDegrade: () => void }) {
  const dog = useMemo(() => new FrameWatchdog(), []);
  const fired = useRef(false);
  useFrame((_, delta) => {
    if (!fired.current && dog.push(delta * 1000)) {
      fired.current = true;
      onDegrade();
    }
  });
  return null;
}

/**
 * Studio reflections for the PBR materials, built locally from a few light panels and rendered
 * once into a small cube map (no HDR file is fetched).
 */
function StudioEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1} environmentIntensity={0.45}>
      <Lightformer intensity={2.2} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} form="rect" color="#fff4e6" />
      <Lightformer intensity={1.2} position={[-5, 1.5, -1]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} form="rect" color="#cfe0ff" />
      <Lightformer intensity={0.9} position={[5, 1, 3]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} form="rect" color="#9be8d6" />
      <Lightformer intensity={0.5} position={[0, -2, 0]} rotation-x={-Math.PI / 2} scale={[6, 6, 1]} form="circle" color="#a78bfa" />
    </Environment>
  );
}

function Studio({ animate, settings }: { animate: boolean; settings: QualitySettings }) {
  const key = useRef<DirectionalLight>(null);
  const mapSize = settings.shadowMapSize;
  useEffect(() => {
    // A new size needs a new shadow render target; three only allocates one when the map is null.
    const shadow = key.current?.shadow;
    if (shadow?.map) {
      shadow.map.dispose();
      shadow.map = null;
    }
  }, [mapSize]);
  return (
    <>
      <StudioEnvironment resolution={settings.envResolution} />
      <hemisphereLight args={['#e8f0ff', '#1f3a4d', 0.6]} />
      <directionalLight
        ref={key}
        position={[3.2, 5.4, 3.4]}
        intensity={1.9}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        // normalBias pushes the lookup along the surface normal (no acne on the curved RoundedBoxes);
        // the depth bias stays tiny so feet and chair legs do not float (peter-panning).
        shadow-bias={-0.0002}
        shadow-normalBias={mapSize > 512 ? 0.022 : 0.035}
        shadow-radius={5}
      />
      {/* soft cool rim from behind and a warm fill from the front: a calm, neutral studio */}
      <directionalLight position={[-4, 2.8, -3]} intensity={0.9} color="#cfe0ff" />
      <pointLight position={[3.4, 2.4, 1.2]} intensity={3.2} color="#ffe6cf" distance={8} decay={2} />
      <pointLight position={[-2.2, 1.4, 2.4]} intensity={1.4} color="#d9e8ff" distance={6} decay={2} />
      {/* grounds the desk and chair: a soft contact shadow, rendered once */}
      <ContactShadows position={[0, 0.002, -0.1]} scale={5.5} blur={2.6} far={1.6} opacity={0.55} resolution={512} frames={1} color="#0f1b2d" />
      <Floor animate={animate} reflections={settings.reflections} />
      <GamingChair />
      <Desk animate={animate} />
      <Avatar animate={animate} />
      {settings.particles > 0 && <DustMotes count={settings.particles} animate={animate} />}
    </>
  );
}

export default function DeskScene({ active, animate, allowZoom, reducedMotion, onEngage, onReady }: DeskSceneProps) {
  // Decided here, inside the lazy chunk, so the main bundle carries none of it.
  const [tier, setTier] = useState<QualityTier>(() => decideTier(readQualitySignals()));
  const onDegrade = useCallback(() => setTier('low'), []);
  const settings = useMemo(() => qualitySettings(tier, reducedMotion), [tier, reducedMotion]);
  const controls = useRef<OrbitControlsImpl>(null);
  const [resting, setResting] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const autoRotate = animate && resting;
  const frameloop = !active ? 'never' : animate ? 'always' : 'demand';
  const dpr = useMemo<[number, number]>(() => [1, settings.maxDpr], [settings.maxDpr]);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={dpr}
      data-tier={tier}
      shadows="soft"
      camera={{ fov: 32, near: 0.1, far: 60, position: [4.4, 2.25, 2.1] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = SRGBColorSpace;
        // Vertical swipes keep scrolling the page; horizontal drags rotate the scene.
        gl.domElement.style.touchAction = 'pan-y';
      }}
    >
      <Studio animate={animate} settings={settings} />
      {animate && tier === 'high' && <Watchdog onDegrade={onDegrade} />}
      <FitCamera controls={controls} />
      <ReadySignal onReady={onReady} />
      <OrbitControls
        ref={controls}
        makeDefault
        target={TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minPolarAngle={0.6}
        maxPolarAngle={1.47}
        enableZoom={allowZoom}
        zoomSpeed={0.6}
        autoRotate={autoRotate}
        autoRotateSpeed={1.1}
        onStart={() => {
          window.clearTimeout(timer.current);
          setResting(false);
          onEngage();
        }}
        onEnd={() => {
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setResting(true), 4500);
        }}
      />
    </Canvas>
  );
}
