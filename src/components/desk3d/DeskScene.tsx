import { useEffect, useMemo, useRef, useState, type ElementRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { ACESFilmicToneMapping, SRGBColorSpace, Vector3 } from 'three';
import { Avatar } from './Avatar';
import { Desk, Floor, GamingChair } from './Workstation';

export interface DeskSceneProps {
  /** Rendering is paused (frameloop "never") while the card is off-screen. */
  active: boolean;
  /** Idle animation + auto-rotate. False under prefers-reduced-motion or when the user paused it. */
  animate: boolean;
  /** Wheel zoom is only offered with a fine pointer, after the visitor engaged with the scene. */
  allowZoom: boolean;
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

function Studio({ animate }: { animate: boolean }) {
  return (
    <>
      <hemisphereLight args={['#e8f0ff', '#1f3a4d', 0.75]} />
      <directionalLight
        position={[3.2, 5.4, 3.4]}
        intensity={1.9}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      {/* soft cool rim from behind and a warm fill from the front: a calm, neutral studio */}
      <directionalLight position={[-4, 2.8, -3]} intensity={0.9} color="#cfe0ff" />
      <pointLight position={[3.4, 2.4, 1.2]} intensity={3.2} color="#ffe6cf" distance={8} decay={2} />
      <pointLight position={[-2.2, 1.4, 2.4]} intensity={1.4} color="#d9e8ff" distance={6} decay={2} />
      {/* grounds the desk and chair: a soft contact shadow, rendered once */}
      <ContactShadows position={[0, 0.002, -0.1]} scale={5.5} blur={2.6} far={1.6} opacity={0.55} resolution={512} frames={1} color="#0f1b2d" />
      <Floor animate={animate} />
      <GamingChair />
      <Desk animate={animate} />
      <Avatar animate={animate} />
    </>
  );
}

export default function DeskScene({ active, animate, allowZoom, onEngage, onReady }: DeskSceneProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const [resting, setResting] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const autoRotate = animate && resting;
  const frameloop = !active ? 'never' : animate ? 'always' : 'demand';
  const dpr = useMemo<[number, number]>(() => [1, 2], []);

  return (
    <Canvas
      frameloop={frameloop}
      dpr={dpr}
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
      <Studio animate={animate} />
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
