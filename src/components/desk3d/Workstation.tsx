import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { AdditiveBlending, DoubleSide, type Group, type PointLight } from 'three';
import { createFloorAlphaTexture, createGlowTexture, createRingHaloTexture, createScreenTexture } from './textures';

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
        <meshStandardMaterial color={PALETTE.chair} roughness={0.65} />
      </RoundedBox>
      <RoundedBox args={[0.67, 0.025, 0.65]} radius={0.012} smoothness={2} position={[0, 0.462, 0]}>
        <meshStandardMaterial color={PALETTE.piping} roughness={0.55} />
      </RoundedBox>
      {/* seat side bolsters */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.09, 0.1, 0.6]} radius={0.04} smoothness={3} position={[s * 0.3, 0.58, -0.01]} castShadow>
          <meshStandardMaterial color={PALETTE.chairDark} roughness={0.65} />
        </RoundedBox>
      ))}

      {/* backrest */}
      <group position={[0, 1.13, 0.3]} rotation={[0.1, 0, 0]}>
        <RoundedBox args={[0.64, 1.1, 0.14]} radius={0.06} smoothness={3} castShadow>
          <meshStandardMaterial color={PALETTE.chair} roughness={0.65} />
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
            <meshStandardMaterial color={PALETTE.chairDark} roughness={0.65} />
          </RoundedBox>
        ))}
        {/* headrest pillow */}
        <RoundedBox args={[0.34, 0.2, 0.1]} radius={0.045} smoothness={3} position={[0, 0.5, -0.1]} castShadow>
          <meshStandardMaterial color={PALETTE.chairDark} roughness={0.65} />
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

  const keys = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) out.push([-0.215 + c * 0.0355, -0.055 + r * 0.037]);
    return out;
  }, []);

  return (
    <group>
      {/* desk top and thin black legs */}
      <RoundedBox args={[2.0, 0.055, 0.9]} radius={0.022} smoothness={3} position={[0, 0.75, -0.9]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.deskTop} roughness={0.5} />
      </RoundedBox>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 0.93, 0.36, -0.9 + sz * 0.38]} castShadow>
            <boxGeometry args={[0.04, 0.72, 0.04]} />
            <meshStandardMaterial color={PALETTE.deskLeg} roughness={0.5} />
          </mesh>
        )),
      )}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.93, 0.5, -0.9]} castShadow>
          <boxGeometry args={[0.03, 0.03, 0.76]} />
          <meshStandardMaterial color={PALETTE.deskLeg} roughness={0.5} />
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
            <meshStandardMaterial color={PALETTE.monitor} roughness={0.45} />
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
        <RoundedBox args={[0.52, 0.03, 0.19]} radius={0.012} smoothness={2} castShadow>
          <meshStandardMaterial color="#232830" roughness={0.5} />
        </RoundedBox>
        {keys.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.021, z]}>
            <boxGeometry args={[0.03, 0.014, 0.03]} />
            <meshStandardMaterial color="#e9edf2" roughness={0.55} />
          </mesh>
        ))}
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
          <cylinderGeometry args={[0.04, 0.036, 0.09, 20]} />
          <meshStandardMaterial color="#fb7185" roughness={0.45} />
        </mesh>
        <mesh position={[0.045, 0.045, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.022, 0.008, 8, 16]} />
          <meshStandardMaterial color="#fb7185" roughness={0.45} />
        </mesh>
      </group>
      {/* plant */}
      <group position={[-0.8, 0.778, -1.15]}>
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.05, 0.1, 18]} />
          <meshStandardMaterial color="#f2a541" roughness={0.6} />
        </mesh>
        {[
          [0, 0.17, 0, 0.075],
          [0.045, 0.13, 0.02, 0.055],
          [-0.045, 0.14, -0.015, 0.06],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 14, 12]} />
            <meshStandardMaterial color="#4cc77f" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Floor disc, glowing teal/purple ring under the chair, and the soft halo around it. */
export function Floor({ animate }: { animate: boolean }) {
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
        <meshStandardMaterial color={PALETTE.floor} roughness={0.85} transparent alphaMap={alpha} />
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
