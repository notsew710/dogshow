import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';

const C = {
  coat: '#C28E5C',
  coatDark: '#A6754A',
  coatLight: '#D9AF82',
  saddle: '#6B4A34',
  mask: '#33241E',
  muzzle: '#3B2A24',
  ear: '#4A2E22',
  earInner: '#7A5038',
  eye: '#221712',
  eyeWarm: '#6B4429',
  cream: '#F2E3CB',
  creamShade: '#E4D1B5',
  nose: '#1A1311',
  white: '#FFFAF0',
  collar: '#3A2A24',
  tag: '#C9C4BA',
  tagLight: '#EDE9E2',
  ball: '#C8783F',
  tongue: '#E98990',
  pedestal: '#F7EBDD',
  pedestalRim: '#E2CDB4',
  bone: '#FBF0DD',
  treat: '#C98A4F',
  treatIcing: '#F6E3C6',
};

const TREAT_TIME = 2.6;

function FrameControl({ paused }) {
  const setFrameloop = useThree((state) => state.setFrameloop);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    // Stop the hero render loop while the scroll companion carries Biscuit.
    setFrameloop?.(paused ? 'demand' : 'always');
    invalidate();
  }, [paused, setFrameloop, invalidate]);

  return null;
}

function CameraRig() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const z = Math.max(8.25, 7.9 / Math.max(aspect, 0.45));
    camera.position.set(0, 2.15, z);
    camera.lookAt(0, 1.45, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function TubeMesh({ geometry, color, ...props }) {
  return (
    <mesh geometry={geometry} {...props}>
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

export function Dog({ treatKey = 0, reducedMotion = false, gaitRef = null, mode = 'show' }) {
  const root = useRef();
  const head = useRef();
  const tail = useRef();
  const tailTip = useRef();
  const earL = useRef();
  const earR = useRef();
  const tongue = useRef();
  const legFL = useRef();
  const legFR = useRef();
  const legBL = useRef();
  const legBR = useRef();
  const excite = useRef(0);
  const prevTreat = useRef(treatKey);
  const treatT = useRef(-1);
  const treatRef = useRef();

  useEffect(() => {
    if (treatKey !== prevTreat.current) {
      prevTreat.current = treatKey;
      excite.current = 2.4;
      treatT.current = 0;
    }
  }, [treatKey]);

  const geometries = useMemo(() => {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.3, -0.03, -0.28),
      new THREE.Vector3(0.72, 0, -0.42),
      new THREE.Vector3(1.12, 0.26, -0.4),
      new THREE.Vector3(1.38, 0.68, -0.2),
      new THREE.Vector3(1.28, 1.06, 0),
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 36, 0.115, 14, false);
    const tipPoint = tailCurve.getPoint(1);

    const smileLeft = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.055, 1.155),
        new THREE.Vector3(-0.075, 0.005, 1.155),
        new THREE.Vector3(-0.17, 0.035, 1.115),
      ]),
      14,
      0.021,
      8,
      false,
    );
    const smileRight = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.055, 1.155),
        new THREE.Vector3(0.075, 0.005, 1.155),
        new THREE.Vector3(0.17, 0.035, 1.115),
      ]),
      14,
      0.021,
      8,
      false,
    );
    const smileStem = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.11, 1.16),
        new THREE.Vector3(0, 0.075, 1.162),
        new THREE.Vector3(0, 0.052, 1.156),
      ]),
      8,
      0.021,
      8,
      false,
    );
    return { tailGeo, tipPoint, smileLeft, smileRight, smileStem };
  }, []);

  useFrame((state, delta) => {
    if (!root.current || !head.current) return;
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    if (mode === 'runner') {
      const gait = gaitRef?.current ?? gaitRef ?? { phase: 0, intensity: 0 };
      const run = THREE.MathUtils.clamp(gait.intensity, 0, 1.2);
      const phase = gait.phase;
      const stride = run > 0.02 ? Math.min(run, 1) : 0;
      const bounce = Math.abs(Math.sin(phase));

      // Standing gallop: keep the back four-legged, swing the paws, and lift into a bound.
      const lean = 0.34 * stride + Math.sin(phase * 2) * 0.035 * stride;
      root.current.position.y = 0.06 + 0.22 * stride + bounce * 0.18 * stride;
      root.current.rotation.x = lean;
      root.current.rotation.z = Math.sin(phase) * 0.035 * stride;
      const squash = 1 - 0.045 * stride * (1 - bounce);
      root.current.scale.set(
        1 + (1 - squash) * 0.45,
        squash - 0.02 * stride,
        1 + (1 - squash) * 0.45 + 0.12 * stride,
      );

      if (legFL.current && legFR.current && legBL.current && legBR.current) {
        legFL.current.rotation.x = -lean * 0.92 + Math.sin(phase + 0.16) * 0.8 * stride;
        legFR.current.rotation.x = -lean * 0.92 + Math.sin(phase + 0.52) * 0.8 * stride;
        legBL.current.rotation.x = -lean * 0.96 + Math.sin(phase + Math.PI * 0.84) * 0.84 * stride;
        legBR.current.rotation.x =
          -lean * 0.96 + Math.sin(phase + Math.PI * 0.84 + 0.36) * 0.84 * stride;
      }

      // The head rides at the front of the standing body and looks ahead.
      head.current.position.set(0, 1.9 + bounce * 0.05 * stride, 0.78 + Math.sin(phase * 2) * 0.025 * stride);
      head.current.rotation.y = Math.sin(t * 1.2) * 0.02;
      head.current.rotation.x = -lean + 0.05 * stride + Math.sin(phase * 2) * 0.045 * stride;
      head.current.rotation.z = Math.sin(phase) * 0.05 * stride;

      // The tail streams behind the body and wags.
      const speed = 9 + run * 7;
      tail.current.position.set(0, 1.5 + bounce * 0.035 * stride, -0.85);
      tail.current.scale.setScalar(0.82);
      tail.current.rotation.x = -0.5 * stride - 0.08;
      tail.current.rotation.y = Math.PI / 2 + Math.sin(t * speed) * (0.2 + run * 0.18);
      tail.current.rotation.z = 0;

      earL.current.rotation.x = 0.34 * stride + Math.sin(phase * 2) * 0.1 * stride;
      earR.current.rotation.x = 0.34 * stride + Math.sin(phase * 2 + 0.6) * 0.1 * stride;
      earL.current.rotation.z = -0.22 + Math.sin(phase * 2) * 0.24 * stride;
      earR.current.rotation.z = 0.22 - Math.sin(phase * 2 + 0.4) * 0.24 * stride;

      if (tongue.current) {
        const pant = 1 - stride * 0.35;
        tongue.current.scale.set(0.001 + 0.085 * pant, 0.001 + 0.135 * pant, 0.001 + 0.058 * pant);
      }
      if (treatRef.current) treatRef.current.visible = false;
      return;
    }

    excite.current = Math.max(0, excite.current - d);
    const env = reducedMotion ? 0 : Math.min(1, excite.current / 0.28);

    // Treat sequence: the biscuit flies in, Biscuit crouches and jumps, then chomps it down.
    if (treatT.current >= 0) {
      treatT.current += d;
      if (treatT.current >= TREAT_TIME) treatT.current = -1;
    }
    const tt = treatT.current;
    const feeding = tt >= 0;
    const jumpT = feeding ? THREE.MathUtils.clamp((tt - 0.26) / 0.76, 0, 1) : 0;
    const jump = feeding && !reducedMotion ? Math.sin(Math.PI * jumpT) : 0;
    const crouch = feeding && !reducedMotion ? Math.max(0, 1 - Math.abs(tt - 0.15) / 0.15) : 0;
    const land = feeding && !reducedMotion ? Math.max(0, 1 - Math.abs(tt - 1.09) / 0.13) : 0;
    const eatEnv = feeding
      ? Math.min(1, Math.max(0, (tt - 0.5) / 0.06)) * Math.min(1, Math.max(0, (1.2 - tt) / 0.08))
      : 0;
    const chomp = Math.sin(Math.max(0, tt - 0.5) * 26) * eatEnv;

    // Full-body bounce, squash and gentle idle sway, plus the big jump for a treat.
    const bounce = Math.abs(Math.sin(t * 8.4));
    const hop = bounce * 0.25 * env * (feeding ? 0.4 : 1);
    root.current.position.y = (reducedMotion ? 0 : Math.sin(t * 1.6) * 0.024) + hop + jump * 0.68;
    root.current.rotation.x = reducedMotion ? 0 : -jump * 0.07;
    root.current.rotation.z = reducedMotion
      ? 0
      : Math.sin(t * 0.9) * 0.012 + env * Math.sin(t * 8.4) * 0.028 + jump * Math.sin(tt * 11) * 0.03;
    const squash =
      (1 - 0.035 * env * (1 - bounce) * (feeding ? 0.35 : 1)) *
      (1 - crouch * 0.055 - land * 0.07 + jump * 0.035);
    root.current.scale.set(1 + (1 - squash) * 0.65, squash, 1 + (1 - squash) * 0.65);

    // Head follows the pointer, tilts when excited, and nods while chewing.
    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;
    const lookY = THREE.MathUtils.clamp(pointerX * 0.24, -0.28, 0.28);
    const lookX = THREE.MathUtils.clamp(-pointerY * 0.11, -0.1, 0.14);
    head.current.rotation.y = THREE.MathUtils.damp(
      head.current.rotation.y,
      lookY + Math.sin(t * 0.7) * 0.03,
      4.5,
      d,
    );
    head.current.rotation.x = THREE.MathUtils.damp(
      head.current.rotation.x,
      0.02 + lookX - jump * 0.14 + chomp * 0.16,
      14,
      d,
    );
    head.current.rotation.z = THREE.MathUtils.damp(
      head.current.rotation.z,
      0.025 + env * Math.sin(t * 8.4) * 0.12 + jump * Math.sin(tt * 9) * 0.04,
      7,
      d,
    );
    head.current.position.y =
      1.92 +
      (reducedMotion ? 0 : Math.sin(t * 1.6 + 0.4) * 0.016) +
      env * 0.045 * bounce +
      jump * 0.04 +
      chomp * 0.03;

    // Tail wags faster for a treat.
    const speed = 5.5 + env * 9;
    tail.current.rotation.y = Math.sin(t * speed) * (0.2 + env * 0.3);
    tail.current.rotation.z = -0.04 + Math.cos(t * speed * 0.5) * 0.04;

    // Ears flop on the jump.
    earL.current.rotation.z =
      -0.22 + Math.sin(t * 2.2) * 0.03 + env * Math.sin(t * 8.4 + 1) * 0.28 + jump * 0.16;
    earR.current.rotation.z =
      0.22 - Math.sin(t * 2.2) * 0.03 - env * Math.sin(t * 8.4 + 1) * 0.28 - jump * 0.16;

    // Tongue stays tucked away while the treat is eaten, then pops out.
    if (tongue.current) {
      const tongueShow = feeding && tt < 1.16 ? 0 : 1;
      tongue.current.scale.set(
        0.001 + 0.082 * env * tongueShow,
        0.001 + 0.12 * env * tongueShow,
        0.001 + 0.052 * env * tongueShow,
      );
    }

    // The biscuit flies in from the side and is chomped away in the mouth.
    if (treatRef.current) {
      const showTreat = feeding && tt < 1.2;
      treatRef.current.visible = showTreat;
      if (showTreat) {
        const pop = 1 - Math.pow(1 - THREE.MathUtils.clamp(tt / 0.14, 0, 1), 3);
        const approach = THREE.MathUtils.clamp(tt / 0.5, 0, 1);
        const ease = approach * approach * (3 - 2 * approach);
        const eaten = THREE.MathUtils.clamp((tt - 0.52) / 0.64, 0, 1);
        const remain = 1 - eaten;
        const bite = eaten > 0 && eaten < 1 ? 1 - 0.16 * Math.abs(Math.sin((tt - 0.52) * 26)) : 1;
        treatRef.current.position.set(
          THREE.MathUtils.lerp(0.68, 0, ease),
          THREE.MathUtils.lerp(-0.42, 0.035, ease) + Math.sin(Math.PI * approach) * 0.14,
          THREE.MathUtils.lerp(1.18, 1.27, ease) - eaten * 0.2,
        );
        treatRef.current.rotation.set(
          0.3 + (1 - ease) * 0.9,
          (1 - ease) * 1.5,
          -0.2 + (1 - ease) * 1.1,
        );
        treatRef.current.scale.setScalar(Math.max(0.0001, 0.72 * pop * remain * bite));
      }
    }
  });

  return (
    <group ref={root}>
      {/* Sitting body used in the hero pose */}
      <group visible={mode !== 'runner'}>
      {/* ---------- Body ---------- */}
      <mesh position={[0, 1.22, -0.06]} scale={[0.86, 0.82, 0.76]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color={C.coat} roughness={0.78} />
      </mesh>

      {/* Dark saddle over the shoulders and back */}
      <mesh position={[0, 1.55, -0.2]} scale={[0.74, 0.62, 0.62]}>
        <sphereGeometry args={[1, 44, 44]} />
        <meshStandardMaterial color={C.saddle} roughness={0.82} />
      </mesh>

      {/* Haunches */}
      <mesh position={[-0.67, 0.45, -0.02]} scale={[0.5, 0.52, 0.68]} rotation={[0, 0.12, 0.1]}>
        <sphereGeometry args={[1, 36, 36]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.8} />
      </mesh>
      <mesh position={[0.67, 0.45, -0.02]} scale={[0.5, 0.52, 0.68]} rotation={[0, -0.12, -0.1]}>
        <sphereGeometry args={[1, 36, 36]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.8} />
      </mesh>

      {/* Rump behind the haunches, where the tail joins */}
      <mesh position={[0, 0.42, -0.38]} scale={[0.52, 0.46, 0.45]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.8} />
      </mesh>

      {/* Hind leg groups (pivot at the hip for the running cycle) */}
      <group position={[-0.67, 0.55, -0.02]}>
        <mesh position={[-0.19, -0.39, 0.49]} scale={[0.31, 0.18, 0.47]} rotation={[0, -0.15, 0]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.67, 0.55, -0.02]}>
        <mesh position={[0.19, -0.39, 0.49]} scale={[0.31, 0.18, 0.47]} rotation={[0, 0.15, 0]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
        </mesh>
      </group>

      {/* Cream chest patch */}
      <mesh position={[0, 1.16, 0.5]} scale={[0.48, 0.64, 0.3]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color={C.cream} roughness={0.82} />
      </mesh>

      {/* Front leg groups */}
      <group position={[-0.38, 0.95, 0.46]}>
        <mesh position={[0, -0.44, 0]} rotation={[0.1, 0, 0.045]}>
          <capsuleGeometry args={[0.185, 0.58, 12, 24]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>
        <mesh position={[-0.02, -0.815, 0.17]} scale={[0.275, 0.18, 0.37]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
        </mesh>
        <mesh position={[-0.1, -0.83, 0.51]} scale={[0.035, 0.05, 0.04]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.9} />
        </mesh>
        <mesh position={[0.06, -0.83, 0.51]} scale={[0.035, 0.05, 0.04]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.38, 0.95, 0.46]}>
        <mesh position={[0, -0.44, 0]} rotation={[0.1, 0, -0.045]}>
          <capsuleGeometry args={[0.185, 0.58, 12, 24]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>
        <mesh position={[0.02, -0.815, 0.17]} scale={[0.275, 0.18, 0.37]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
        </mesh>
        <mesh position={[-0.06, -0.83, 0.51]} scale={[0.035, 0.05, 0.04]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.9} />
        </mesh>
        <mesh position={[0.1, -0.83, 0.51]} scale={[0.035, 0.05, 0.04]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.9} />
        </mesh>
      </group>

      {/* ---------- Collar ---------- */}
      <group position={[0, 1.67, 0.06]} rotation={[0.26, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.92, 1]}>
          <torusGeometry args={[0.61, 0.1, 18, 64]} />
          <meshStandardMaterial color={C.collar} roughness={0.55} />
        </mesh>
      </group>
      <mesh position={[0, 1.575, 0.69]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.065, 0.024, 12, 24]} />
        <meshStandardMaterial color={C.tag} roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.475, 0.705]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]}>
        <cylinderGeometry args={[0.135, 0.135, 0.055, 36]} />
        <meshStandardMaterial color={C.tag} roughness={0.28} metalness={0.62} />
      </mesh>
      <mesh position={[0, 1.475, 0.738]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.012, 28]} />
        <meshStandardMaterial color={C.tagLight} roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[0.28, 1.43, 0.705]} rotation={[Math.PI / 2, 0, 0.2]}>
        <cylinderGeometry args={[0.072, 0.072, 0.028, 24]} />
        <meshStandardMaterial color={C.tag} roughness={0.3} metalness={0.65} />
      </mesh>
      </group>

      {/* Standing body used while playing */}
      <group visible={mode === 'runner'}>
        {/* Horizontal torso */}
        <mesh position={[0, 1.45, -0.05]} scale={[0.58, 0.65, 1.05]} rotation={[-0.05, 0, 0]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>

        {/* Dark saddle along the back */}
        <mesh position={[0, 1.78, -0.22]} scale={[0.42, 0.36, 0.76]}>
          <sphereGeometry args={[1, 40, 40]} />
          <meshStandardMaterial color={C.saddle} roughness={0.82} />
        </mesh>

        {/* Neck and cream chest */}
        <mesh position={[0, 1.62, 0.72]} scale={[0.42, 0.52, 0.45]} rotation={[0.3, 0, 0]}>
          <sphereGeometry args={[1, 40, 40]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.25, 0.8]} scale={[0.38, 0.5, 0.3]} rotation={[0.25, 0, 0]}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshStandardMaterial color={C.cream} roughness={0.82} />
        </mesh>

        {/* Rump and thighs */}
        <mesh position={[0, 1.42, -0.78]} scale={[0.5, 0.56, 0.48]}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.8} />
        </mesh>
        <mesh position={[-0.32, 1.22, -0.64]} scale={[0.22, 0.36, 0.34]} rotation={[0.1, 0, 0]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.8} />
        </mesh>
        <mesh position={[0.32, 1.22, -0.64]} scale={[0.22, 0.36, 0.34]} rotation={[0.1, 0, 0]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.coatDark} roughness={0.8} />
        </mesh>

        {/* Front legs */}
        <group ref={legFL} position={[-0.3, 1.1, 0.62]}>
          <mesh position={[0, -0.5, 0]} rotation={[0.04, 0, 0.03]}>
            <capsuleGeometry args={[0.125, 0.74, 10, 20]} />
            <meshStandardMaterial color={C.coat} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.99, 0.11]} scale={[0.2, 0.13, 0.28]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial color={C.cream} roughness={0.8} />
          </mesh>
        </group>
        <group ref={legFR} position={[0.3, 1.1, 0.62]}>
          <mesh position={[0, -0.5, 0]} rotation={[0.04, 0, -0.03]}>
            <capsuleGeometry args={[0.125, 0.74, 10, 20]} />
            <meshStandardMaterial color={C.coat} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.99, 0.11]} scale={[0.2, 0.13, 0.28]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial color={C.cream} roughness={0.8} />
          </mesh>
        </group>

        {/* Hind legs */}
        <group ref={legBL} position={[-0.3, 1.2, -0.66]}>
          <mesh position={[0, -0.54, 0]} rotation={[-0.04, 0, 0.035]}>
            <capsuleGeometry args={[0.13, 0.76, 10, 20]} />
            <meshStandardMaterial color={C.coat} roughness={0.78} />
          </mesh>
          <mesh position={[0, -1.06, 0.09]} scale={[0.2, 0.13, 0.28]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial color={C.cream} roughness={0.8} />
          </mesh>
        </group>
        <group ref={legBR} position={[0.3, 1.2, -0.66]}>
          <mesh position={[0, -0.54, 0]} rotation={[-0.04, 0, -0.035]}>
            <capsuleGeometry args={[0.13, 0.76, 10, 20]} />
            <meshStandardMaterial color={C.coat} roughness={0.78} />
          </mesh>
          <mesh position={[0, -1.06, 0.09]} scale={[0.2, 0.13, 0.28]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial color={C.cream} roughness={0.8} />
          </mesh>
        </group>

        {/* Collar and silver tags */}
        <group position={[0, 1.76, 0.5]} rotation={[0.52, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.88, 0.84, 0.88]}>
            <torusGeometry args={[0.6, 0.095, 16, 56]} />
            <meshStandardMaterial color={C.collar} roughness={0.55} />
          </mesh>
        </group>
        <mesh position={[0, 1.5, 1.03]} rotation={[Math.PI / 2, 0.25, 0]}>
          <torusGeometry args={[0.06, 0.022, 12, 24]} />
          <meshStandardMaterial color={C.tag} roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.4, 1.06]} rotation={[Math.PI / 2, 0.25, 0]}>
          <cylinderGeometry args={[0.125, 0.125, 0.05, 32]} />
          <meshStandardMaterial color={C.tag} roughness={0.28} metalness={0.62} />
        </mesh>
        <mesh position={[0, 1.4, 1.09]} rotation={[Math.PI / 2, 0.25, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.012, 28]} />
          <meshStandardMaterial color={C.tagLight} roughness={0.35} metalness={0.45} />
        </mesh>
      </group>

      {/* Tail */}
      <group ref={tail} position={[0, 0.36, -0.68]}>
        <TubeMesh geometry={geometries.tailGeo} color={C.coatDark} />
        <mesh ref={tailTip} position={geometries.tipPoint} scale={[1.18, 1.18, 1.18]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
        </mesh>
      </group>

      {/* ---------- Head ---------- */}
      <group ref={head} position={[0, 1.92, 0.12]}>
        {/* Skull */}
        <mesh position={[0, 0.3, 0.08]} scale={[0.8, 0.75, 0.78]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>

        {/* Dark mask around the eyes */}
        <mesh position={[-0.32, 0.46, 0.64]} scale={[0.23, 0.255, 0.16]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.mask} roughness={0.8} />
        </mesh>
        <mesh position={[0.32, 0.46, 0.64]} scale={[0.23, 0.255, 0.16]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.mask} roughness={0.8} />
        </mesh>

        {/* Dark muzzle bridge */}
        <mesh position={[0, 0.21, 0.62]} scale={[0.28, 0.29, 0.42]}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshStandardMaterial color={C.mask} roughness={0.8} />
        </mesh>

        {/* Cheeks / muzzle */}
        <mesh position={[0, 0.055, 0.72]} scale={[0.48, 0.34, 0.44]}>
          <sphereGeometry args={[1, 44, 44]} />
          <meshStandardMaterial color={C.muzzle} roughness={0.82} />
        </mesh>

        {/* Tan chin and lower lip */}
        <mesh position={[0, -0.115, 0.82]} scale={[0.27, 0.17, 0.29]}>
          <sphereGeometry args={[1, 40, 40]} />
          <meshStandardMaterial color={C.coatLight} roughness={0.82} />
        </mesh>

        {/* Nose */}
        <mesh position={[0, 0.2, 1.1]} scale={[0.175, 0.128, 0.135]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.nose} roughness={0.32} />
        </mesh>
        <mesh position={[-0.05, 0.245, 1.224]} scale={[0.04, 0.022, 0.02]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>

        {/* Smile */}
        <TubeMesh geometry={geometries.smileLeft} color={C.nose} />
        <TubeMesh geometry={geometries.smileRight} color={C.nose} />
        <TubeMesh geometry={geometries.smileStem} color={C.nose} />

        {/* Tongue */}
        <mesh ref={tongue} position={[0, -0.035, 1.12]} rotation={[0.3, 0, 0]} scale={[0.001, 0.001, 0.001]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={C.tongue} roughness={0.5} />
        </mesh>

        {/* Big brown eyes */}
        <mesh position={[-0.315, 0.455, 0.76]} scale={[0.12, 0.132, 0.095]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eyeWarm} roughness={0.3} />
        </mesh>
        <mesh position={[0.315, 0.455, 0.76]} scale={[0.12, 0.132, 0.095]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eyeWarm} roughness={0.3} />
        </mesh>
        <mesh position={[-0.315, 0.45, 0.792]} scale={[0.073, 0.086, 0.055]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eye} roughness={0.18} />
        </mesh>
        <mesh position={[0.315, 0.45, 0.792]} scale={[0.073, 0.086, 0.055]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eye} roughness={0.18} />
        </mesh>
        <mesh position={[-0.343, 0.493, 0.838]} scale={[0.032, 0.035, 0.02]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[0.287, 0.493, 0.838]} scale={[0.032, 0.035, 0.02]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[-0.292, 0.425, 0.836]} scale={[0.013, 0.014, 0.012]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[0.338, 0.425, 0.836]} scale={[0.013, 0.014, 0.012]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>

        {/* Tan eyebrows */}
        <mesh position={[-0.325, 0.67, 0.735]} scale={[0.085, 0.06, 0.045]}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={C.coatLight} roughness={0.85} />
        </mesh>
        <mesh position={[0.325, 0.67, 0.735]} scale={[0.085, 0.06, 0.045]}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={C.coatLight} roughness={0.85} />
        </mesh>

        {/* Floppy dark ears */}
        <group ref={earL} position={[-0.6, 0.57, 0.03]} rotation={[0, 0.08, -0.22]}>
          <mesh position={[0, -0.34, 0.02]} scale={[0.29, 0.48, 0.185]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshStandardMaterial color={C.ear} roughness={0.82} />
          </mesh>
          <mesh position={[0.04, -0.41, 0.155]} scale={[0.135, 0.29, 0.06]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color={C.earInner} roughness={0.86} />
          </mesh>
        </group>
        <group ref={earR} position={[0.6, 0.57, 0.03]} rotation={[0, -0.08, 0.22]}>
          <mesh position={[0, -0.34, 0.02]} scale={[0.29, 0.48, 0.185]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshStandardMaterial color={C.ear} roughness={0.82} />
          </mesh>
          <mesh position={[-0.04, -0.41, 0.155]} scale={[0.135, 0.29, 0.06]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color={C.earInner} roughness={0.86} />
          </mesh>
        </group>

        {/* Bone biscuit that flies in for a treat */}
        <group ref={treatRef} position={[0.68, -0.42, 1.18]} visible={false}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.12, 0.5, 10, 22]} />
            <meshStandardMaterial color={C.treat} roughness={0.72} />
          </mesh>
          {[
            [-0.28, 0.115],
            [-0.28, -0.115],
            [0.28, 0.115],
            [0.28, -0.115],
          ].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0]}>
              <sphereGeometry args={[0.15, 24, 24]} />
              <meshStandardMaterial color={C.treat} roughness={0.72} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.14]}>
            <capsuleGeometry args={[0.034, 0.2, 8, 16]} />
            <meshStandardMaterial color={C.treatIcing} roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function FloatingBall() {
  return (
    <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.8}>
      <group position={[1.46, 2.68, 0.15]} rotation={[0.3, 0.4, -0.2]}>
        <mesh>
          <sphereGeometry args={[0.255, 40, 40]} />
          <meshStandardMaterial color={C.ball} roughness={0.62} />
        </mesh>
        <mesh rotation={[Math.PI / 2.3, 0.25, 0.3]}>
          <torusGeometry args={[0.258, 0.035, 12, 48]} />
          <meshStandardMaterial color={C.cream} roughness={0.65} />
        </mesh>
        <mesh rotation={[0.5, 0.9, -0.7]}>
          <torusGeometry args={[0.258, 0.03, 12, 48]} />
          <meshStandardMaterial color={C.cream} roughness={0.65} />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingBone() {
  return (
    <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.75}>
      <group position={[-1.44, 2.74, 0.2]} rotation={[0.2, 0.25, -0.55]} scale={[0.96, 0.96, 0.96]}>
        <mesh>
          <capsuleGeometry args={[0.125, 0.55, 12, 24]} />
          <meshStandardMaterial color={C.bone} roughness={0.68} />
        </mesh>
        {[
          [-0.28, 0.12],
          [-0.28, -0.12],
          [0.28, 0.12],
          [0.28, -0.12],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <sphereGeometry args={[0.155, 24, 24]} />
            <meshStandardMaterial color={C.bone} roughness={0.68} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function Scene({ rotationTarget, treatKey, reducedMotion, hideDog }) {
  const spin = useRef();
  const clock = useRef(0);

  useFrame((state, delta) => {
    if (!spin.current) return;
    const d = Math.min(delta, 0.05);
    clock.current += d;
    const target = rotationTarget.current + (reducedMotion ? 0 : Math.sin(clock.current * 0.42) * 0.055);
    spin.current.rotation.y = THREE.MathUtils.damp(spin.current.rotation.y, target, 6, d);
  });

  return (
    <>
      <FrameControl paused={hideDog} />
      <CameraRig />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 7, 7]} intensity={2.5} color="#FFF4E4" />
      <directionalLight position={[-5, 3.5, 4]} intensity={1.0} color="#FFDCC4" />
      <directionalLight position={[1.5, 5, -5]} intensity={1.2} color="#FFF0D4" />

      <group ref={spin} rotation={[0, -0.08, 0]}>
        {!hideDog && <Dog treatKey={treatKey} reducedMotion={reducedMotion} />}
      </group>

      <FloatingBall />
      <FloatingBone />

      {/* Pedestal */}
      <group>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[1.66, 1.74, 0.16, 64]} />
          <meshStandardMaterial color={C.pedestal} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.7, 0.032, 12, 80]} />
          <meshStandardMaterial color={C.pedestalRim} roughness={0.8} />
        </mesh>
      </group>

      <ContactShadows
        position={[0, 0.012, 0.05]}
        scale={5.2}
        resolution={512}
        opacity={0.34}
        blur={2.7}
        far={3.2}
        color="#5B3A26"
      />
    </>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="stage-fallback" role="img" aria-label="Illustration of Biscuit the dog">
          <img src="/images/dog-portrait.jpg" alt="" />
        </div>
      );
    }
    return this.props.children;
  }
}

export default function DogScene({ rotationTarget, treatKey, reducedMotion = false, hideDog = false }) {
  return (
    <SceneErrorBoundary>
      <Canvas
        className="stage-canvas"
        dpr={[1, 1.75]}
        camera={{ fov: 30, position: [0, 2.15, 8.8], near: 0.1, far: 60 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Scene rotationTarget={rotationTarget} treatKey={treatKey} reducedMotion={reducedMotion} hideDog={hideDog} />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
