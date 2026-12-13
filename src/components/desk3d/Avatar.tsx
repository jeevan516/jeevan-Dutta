import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Euler, Quaternion, Vector3, type Group, type Mesh } from 'three';

const SKIN = '#efb48e';
const HOODIE = '#f7f8fa';
const HOODIE_SHADE = '#dfe3e9';
const TROUSERS = '#8cb8e6';
const HAIR = '#5a3a24';
const BLACK = '#14171c';

const Y_AXIS = new Vector3(0, 1, 0);
const _dir = new Vector3();
const _q = new Quaternion();

/** Place a capsule (axis = Y) so it spans a to b. */
function placeSegment(mesh: Mesh | null, a: Vector3, b: Vector3) {
  if (!mesh) return;
  _dir.copy(b).sub(a);
  mesh.position.copy(a).addScaledVector(_dir, 0.5);
  mesh.quaternion.copy(_q.setFromUnitVectors(Y_AXIS, _dir.normalize()));
}

/** Static two-bone limb between three fixed joints (legs). */
function Leg({ side }: { side: 1 | -1 }) {
  const { thigh, shin, kneePos, footPos } = useMemo(() => {
    const hip = new Vector3(side * 0.13, 0.66, 0.2);
    const knee = new Vector3(side * 0.14, 0.64, -0.26);
    const ankle = new Vector3(side * 0.14, 0.16, -0.36);
    const t = { len: hip.distanceTo(knee), mid: hip.clone().add(knee).multiplyScalar(0.5), q: new Quaternion() };
    t.q.setFromUnitVectors(Y_AXIS, knee.clone().sub(hip).normalize());
    const s = { len: knee.distanceTo(ankle), mid: knee.clone().add(ankle).multiplyScalar(0.5), q: new Quaternion() };
    s.q.setFromUnitVectors(Y_AXIS, ankle.clone().sub(knee).normalize());
    return { thigh: t, shin: s, kneePos: knee, footPos: ankle };
  }, [side]);

  return (
    <group>
      <mesh position={thigh.mid} quaternion={thigh.q} castShadow>
        <capsuleGeometry args={[0.105, thigh.len, 6, 16]} />
        <meshStandardMaterial color={TROUSERS} roughness={0.8} />
      </mesh>
      <mesh position={kneePos}>
        <sphereGeometry args={[0.105, 16, 14]} />
        <meshStandardMaterial color={TROUSERS} roughness={0.8} />
      </mesh>
      <mesh position={shin.mid} quaternion={shin.q} castShadow>
        <capsuleGeometry args={[0.085, shin.len - 0.1, 6, 16]} />
        <meshStandardMaterial color={TROUSERS} roughness={0.8} />
      </mesh>
      {/* sneaker: white upper, black sole and stripe */}
      <group position={[footPos.x, 0.07, footPos.z - 0.06]}>
        <RoundedBox args={[0.17, 0.11, 0.32]} radius={0.05} smoothness={3} position={[0, 0.02, 0]} castShadow>
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[0.18, 0.035, 0.335]} radius={0.016} smoothness={2} position={[0, -0.045, 0]}>
          <meshStandardMaterial color={BLACK} roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[0.178, 0.05, 0.1]} radius={0.02} smoothness={2} position={[0, 0.03, -0.1]}>
          <meshStandardMaterial color={BLACK} roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0.085, 0.07]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.1, 0.012, 0.09]} />
          <meshStandardMaterial color={BLACK} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

const L1 = 0.33;
const L2 = 0.33;
const ARM_R = 0.075;

/** Arm with two-bone IK from the shoulder to a typing hand that bobs up and down. */
function Arm({ side, torsoLean, animateRef }: { side: 1 | -1; torsoLean: number; animateRef: React.RefObject<boolean> }) {
  const upper = useRef<Mesh>(null);
  const lower = useRef<Mesh>(null);
  const hand = useRef<Mesh>(null);
  const cuff = useRef<Mesh>(null);
  const elbowBall = useRef<Mesh>(null);
  const shoulder = useMemo(
    () => new Vector3(side * 0.27, 0.54, 0).applyEuler(new Euler(torsoLean, 0, 0)).add(new Vector3(0, 0.66, 0.14)),
    [side, torsoLean],
  );
  const tmp = useMemo(() => ({ hand: new Vector3(), elbow: new Vector3(), dir: new Vector3(), hint: new Vector3(), perp: new Vector3() }), []);

  useFrame(({ clock }) => {
    const t = animateRef.current ? clock.elapsedTime : 0;
    const phase = side === 1 ? 0 : 1.9;
    const bob = animateRef.current ? Math.max(0, Math.sin(t * 9.5 + phase)) * 0.02 + Math.sin(t * 3.1 + phase) * 0.004 : 0;
    const { hand: h, elbow: e, dir, hint, perp } = tmp;
    h.set(side * 0.13, 0.83 + bob, -0.6 + (animateRef.current ? Math.sin(t * 2.2 + phase) * 0.012 : 0));
    dir.copy(h).sub(shoulder);
    const dist = Math.min(Math.max(dir.length(), 0.25), L1 + L2 - 0.01);
    dir.normalize();
    const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
    const hh = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
    hint.set(side * 0.7, -0.8, 0.25);
    perp.copy(hint).addScaledVector(dir, -hint.dot(dir)).normalize();
    e.copy(shoulder).addScaledVector(dir, a).addScaledVector(perp, hh);
    placeSegment(upper.current, shoulder, e);
    placeSegment(lower.current, e, h);
    elbowBall.current?.position.copy(e);
    hand.current?.position.copy(h);
    if (hand.current) hand.current.position.y -= 0.004;
    cuff.current?.position.copy(h).addScaledVector(_dir.copy(h).sub(e).normalize(), -0.065);
    if (cuff.current) cuff.current.quaternion.copy(_q.setFromUnitVectors(Y_AXIS, _dir.copy(h).sub(e).normalize()));
  });

  return (
    <group>
      <mesh ref={upper} castShadow>
        <capsuleGeometry args={[ARM_R, L1 - 0.1, 6, 14]} />
        <meshStandardMaterial color={HOODIE} roughness={0.85} />
      </mesh>
      <mesh ref={elbowBall} castShadow>
        <sphereGeometry args={[ARM_R * 0.98, 14, 12]} />
        <meshStandardMaterial color={HOODIE} roughness={0.85} />
      </mesh>
      <mesh ref={lower} castShadow>
        <capsuleGeometry args={[ARM_R * 0.92, L2 - 0.12, 6, 14]} />
        <meshStandardMaterial color={HOODIE} roughness={0.85} />
      </mesh>
      <mesh ref={cuff}>
        <torusGeometry args={[ARM_R * 0.9, 0.018, 8, 18]} />
        <meshStandardMaterial color={HOODIE_SHADE} roughness={0.9} />
      </mesh>
      <mesh ref={hand} castShadow>
        <sphereGeometry args={[0.058, 16, 14]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Stylised developer avatar (generic, toy-like), seated and typing. */
export function Avatar({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null);
  const animateRef = useRef(animate);
  animateRef.current = animate;
  const lean = -0.13;

  useFrame(({ clock }) => {
    if (!head.current) return;
    const t = animateRef.current ? clock.elapsedTime : 0;
    head.current.rotation.x = Math.sin(t * 1.4) * 0.045 + Math.sin(t * 3.6) * 0.014 + 0.03;
    head.current.rotation.y = -0.95 + Math.sin(t * 0.55) * 0.09;
    head.current.rotation.z = Math.sin(t * 0.8) * 0.02;
  });

  return (
    <group>
      {/* hips */}
      <mesh position={[0, 0.64, 0.17]} castShadow>
        <sphereGeometry args={[0.24, 20, 16]} />
        <meshStandardMaterial color={TROUSERS} roughness={0.8} />
      </mesh>
      <Leg side={1} />
      <Leg side={-1} />

      {/* torso: white hoodie */}
      <group position={[0, 0.66, 0.14]} rotation={[lean, 0, 0]}>
        <mesh position={[0, 0.34, 0]} scale={[1.12, 1, 0.86]} castShadow>
          <capsuleGeometry args={[0.2, 0.34, 8, 20]} />
          <meshStandardMaterial color={HOODIE} roughness={0.85} />
        </mesh>
        {/* hem */}
        <mesh position={[0, 0.02, 0]} scale={[1.1, 1, 0.9]}>
          <torusGeometry args={[0.2, 0.025, 8, 24]} />
          <meshStandardMaterial color={HOODIE_SHADE} roughness={0.9} />
        </mesh>
        {/* kangaroo pocket */}
        <RoundedBox args={[0.3, 0.14, 0.05]} radius={0.04} smoothness={3} position={[0, 0.13, -0.165]} rotation={[0.12, 0, 0]}>
          <meshStandardMaterial color={HOODIE_SHADE} roughness={0.9} />
        </RoundedBox>
        {/* hood around the neck */}
        <mesh position={[0, 0.64, 0.045]} rotation={[1.35, 0, 0]} scale={[1, 1, 1.2]} castShadow>
          <torusGeometry args={[0.145, 0.065, 12, 28]} />
          <meshStandardMaterial color={HOODIE} roughness={0.85} />
        </mesh>
        {/* drawstrings */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.05, 0.5, -0.17]}>
            <capsuleGeometry args={[0.009, 0.16, 4, 8]} />
            <meshStandardMaterial color="#c3c9d2" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.72, -0.02]}>
          <cylinderGeometry args={[0.07, 0.08, 0.12, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
      </group>

      <Arm side={1} torsoLean={lean} animateRef={animateRef} />
      <Arm side={-1} torsoLean={lean} animateRef={animateRef} />

      {/* head, turned a little toward the viewer's side */}
      <group ref={head} position={[0, 1.6, 0.05]}>
        <mesh scale={[1, 1.04, 1]} castShadow>
          <sphereGeometry args={[0.235, 32, 24]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>
        {/* ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.228, -0.01, 0.01]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.04, 12, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.7} />
          </mesh>
        ))}
        {/* hair: cap, back volume and a fringe */}
        <mesh position={[0, 0.025, 0.015]} rotation={[0.18, 0, 0]} castShadow>
          <sphereGeometry args={[0.252, 32, 20, 0, Math.PI * 2, 0, 1.78]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.01, 0.1]} scale={[1, 0.95, 0.85]}>
          <sphereGeometry args={[0.2, 20, 16]} />
          <meshStandardMaterial color={HAIR} roughness={0.8} />
        </mesh>
        {[-0.14, -0.07, 0, 0.07, 0.14].map((x, i) => (
          <mesh key={i} position={[x, 0.14 - Math.abs(x) * 0.25, -0.19 + Math.abs(x) * 0.35]} scale={[1, 0.8, 0.9]} castShadow>
            <sphereGeometry args={[0.068, 14, 12]} />
            <meshStandardMaterial color={HAIR} roughness={0.8} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.088, 0.0, -0.205]} scale={[1, 1.25, 0.6]}>
            <sphereGeometry args={[0.024, 12, 10]} />
            <meshStandardMaterial color={BLACK} roughness={0.3} />
          </mesh>
        ))}
        {/* round glasses */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.088, 0.0, -0.215]}>
              <torusGeometry args={[0.062, 0.0095, 10, 28]} />
              <meshStandardMaterial color={BLACK} roughness={0.35} />
            </mesh>
            <mesh position={[s * 0.088, 0.0, -0.213]}>
              <circleGeometry args={[0.06, 24]} />
              <meshStandardMaterial color="#cfe9ff" transparent opacity={0.16} roughness={0.1} side={2} />
            </mesh>
            <mesh position={[s * 0.205, 0.0, -0.1]} rotation={[0, 0.6 * s, 0]}>
              <boxGeometry args={[0.008, 0.008, 0.2]} />
              <meshStandardMaterial color={BLACK} roughness={0.4} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.012, -0.22]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.006, 0.05, 3, 8]} />
          <meshStandardMaterial color={BLACK} roughness={0.4} />
        </mesh>
        {/* nose, cheeks, smile */}
        <mesh position={[0, -0.04, -0.226]} scale={[1, 1, 0.8]}>
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshStandardMaterial color="#e8aa86" roughness={0.7} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.13, -0.062, -0.175]} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[0.03, 10, 8]} />
            <meshStandardMaterial color="#f29a8c" roughness={0.8} transparent opacity={0.55} />
          </mesh>
        ))}
        <mesh position={[0, -0.09, -0.212]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.04, 0.0075, 8, 18, Math.PI]} />
          <meshStandardMaterial color="#8a4a3a" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
