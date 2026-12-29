import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';

const C = {
  coat: '#D9965C',
  coatDark: '#C57F48',
  coatLight: '#E5AC78',
  ear: '#7A4A2F',
  cream: '#F7E6CC',
  creamShade: '#EBD4B4',
  nose: '#2B1B15',
  eye: '#2B1B15',
  white: '#FFF8EB',
  collar: '#EE6A3D',
  tag: '#F4C75A',
  tongue: '#EF7C87',
  pedestal: '#F9EDDB',
  pedestalRim: '#E8D3B5',
  bone: '#FFF2DC',
};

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

function Dog({ treatKey, reducedMotion }) {
  const root = useRef();
  const head = useRef();
  const tail = useRef();
  const tailTip = useRef();
  const earL = useRef();
  const earR = useRef();
  const tongue = useRef();
  const excite = useRef(0);
  const prevTreat = useRef(treatKey);

  useEffect(() => {
    if (treatKey !== prevTreat.current) {
      prevTreat.current = treatKey;
      excite.current = 2.1;
    }
  }, [treatKey]);

  const geometries = useMemo(() => {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.42, 0.08, -0.1),
      new THREE.Vector3(0.82, 0.42, -0.12),
      new THREE.Vector3(0.95, 0.88, -0.04),
      new THREE.Vector3(0.82, 1.22, 0.08),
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

    excite.current = Math.max(0, excite.current - d);
    const env = reducedMotion ? 0 : Math.min(1, excite.current / 0.28);

    // Full-body bounce, squash and gentle idle sway.
    const bounce = Math.abs(Math.sin(t * 8.4));
    const hop = bounce * 0.25 * env;
    root.current.position.y = (reducedMotion ? 0 : Math.sin(t * 1.6) * 0.024) + hop;
    root.current.rotation.z = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.012 + env * Math.sin(t * 8.4) * 0.028;
    const squash = 1 - 0.035 * env * (1 - bounce);
    root.current.scale.set(1 + (1 - squash) * 0.65, squash, 1 + (1 - squash) * 0.65);

    // Head follows the pointer, tilts when excited.
    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;
    const lookY = THREE.MathUtils.clamp(pointerX * 0.24, -0.28, 0.28);
    const lookX = THREE.MathUtils.clamp(-pointerY * 0.11, -0.1, 0.14);
    head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, lookY + Math.sin(t * 0.7) * 0.03, 4.5, d);
    head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0.02 + lookX, 4.5, d);
    head.current.rotation.z = THREE.MathUtils.damp(
      head.current.rotation.z,
      0.025 + env * Math.sin(t * 8.4) * 0.12,
      7,
      d,
    );
    head.current.position.y = 1.92 + (reducedMotion ? 0 : Math.sin(t * 1.6 + 0.4) * 0.016) + env * 0.045 * bounce;

    // Tail wags faster for a treat.
    const speed = 5.5 + env * 9;
    tail.current.rotation.y = Math.sin(t * speed) * (0.34 + env * 0.55);
    tail.current.rotation.z = -0.06 + Math.cos(t * speed * 0.5) * 0.05;

    // Ears flop on the hop.
    earL.current.rotation.z = -0.22 + Math.sin(t * 2.2) * 0.03 + env * Math.sin(t * 8.4 + 1) * 0.28;
    earR.current.rotation.z = 0.22 - Math.sin(t * 2.2) * 0.03 - env * Math.sin(t * 8.4 + 1) * 0.28;

    // Tongue pops out during a treat.
    if (tongue.current) {
      tongue.current.scale.set(0.001 + 0.082 * env, 0.001 + 0.12 * env, 0.001 + 0.052 * env);
    }
  });

  return (
    <group ref={root}>
      {/* ---------- Body ---------- */}
      <mesh position={[0, 1.0, -0.06]} scale={[0.92, 1.13, 0.78]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color={C.coat} roughness={0.78} />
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

      {/* Hind paws */}
      <mesh position={[-0.86, 0.16, 0.47]} scale={[0.31, 0.18, 0.47]} rotation={[0, -0.15, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={C.cream} roughness={0.8} />
      </mesh>
      <mesh position={[0.86, 0.16, 0.47]} scale={[0.31, 0.18, 0.47]} rotation={[0, 0.15, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={C.cream} roughness={0.8} />
      </mesh>

      {/* Chest patch */}
      <mesh position={[0, 0.95, 0.52]} scale={[0.56, 0.8, 0.3]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color={C.cream} roughness={0.82} />
      </mesh>

      {/* Front legs */}
      <mesh position={[-0.38, 0.52, 0.46]} rotation={[0.1, 0, 0.045]}>
        <capsuleGeometry args={[0.205, 0.55, 12, 24]} />
        <meshStandardMaterial color={C.coat} roughness={0.78} />
      </mesh>
      <mesh position={[0.38, 0.52, 0.46]} rotation={[0.1, 0, -0.045]}>
        <capsuleGeometry args={[0.205, 0.55, 12, 24]} />
        <meshStandardMaterial color={C.coat} roughness={0.78} />
      </mesh>

      {/* Front paws */}
      <mesh position={[-0.4, 0.135, 0.63]} scale={[0.275, 0.18, 0.37]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={C.cream} roughness={0.8} />
      </mesh>
      <mesh position={[0.4, 0.135, 0.63]} scale={[0.275, 0.18, 0.37]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={C.cream} roughness={0.8} />
      </mesh>

      {/* Tiny toe lines */}
      <mesh position={[-0.48, 0.12, 0.97]} scale={[0.035, 0.05, 0.04]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.9} />
      </mesh>
      <mesh position={[-0.32, 0.12, 0.97]} scale={[0.035, 0.05, 0.04]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.9} />
      </mesh>
      <mesh position={[0.32, 0.12, 0.97]} scale={[0.035, 0.05, 0.04]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.9} />
      </mesh>
      <mesh position={[0.48, 0.12, 0.97]} scale={[0.035, 0.05, 0.04]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={C.coatDark} roughness={0.9} />
      </mesh>

      {/* Tail */}
      <group ref={tail} position={[0.62, 0.44, -0.46]}>
        <TubeMesh geometry={geometries.tailGeo} color={C.coatDark} />
        <mesh ref={tailTip} position={geometries.tipPoint} scale={[1.18, 1.18, 1.18]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color={C.cream} roughness={0.8} />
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
        <meshStandardMaterial color="#FBE7B2" roughness={0.35} metalness={0.45} />
      </mesh>

      {/* ---------- Head ---------- */}
      <group ref={head} position={[0, 1.92, 0.12]}>
        {/* Skull */}
        <mesh position={[0, 0.3, 0.08]} scale={[0.82, 0.77, 0.76]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial color={C.coat} roughness={0.78} />
        </mesh>

        {/* Upper muzzle bridge */}
        <mesh position={[0, 0.24, 0.6]} scale={[0.29, 0.3, 0.38]}>
          <sphereGeometry args={[1, 36, 36]} />
          <meshStandardMaterial color={C.coatLight} roughness={0.8} />
        </mesh>

        {/* Cheeks / muzzle */}
        <mesh position={[0, 0.055, 0.72]} scale={[0.46, 0.335, 0.42]}>
          <sphereGeometry args={[1, 44, 44]} />
          <meshStandardMaterial color={C.cream} roughness={0.82} />
        </mesh>

        {/* Nose */}
        <mesh position={[0, 0.205, 1.095]} scale={[0.16, 0.118, 0.13]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color={C.nose} roughness={0.32} />
        </mesh>
        <mesh position={[-0.045, 0.245, 1.205]} scale={[0.04, 0.022, 0.02]}>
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

        {/* Eyes */}
        <mesh position={[-0.315, 0.455, 0.752]} scale={[0.1, 0.118, 0.08]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eye} roughness={0.22} />
        </mesh>
        <mesh position={[0.315, 0.455, 0.752]} scale={[0.1, 0.118, 0.08]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={C.eye} roughness={0.22} />
        </mesh>
        <mesh position={[-0.343, 0.492, 0.818]} scale={[0.031, 0.034, 0.022]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[0.287, 0.492, 0.818]} scale={[0.031, 0.034, 0.022]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[-0.292, 0.425, 0.818]} scale={[0.013, 0.014, 0.012]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>
        <mesh position={[0.338, 0.425, 0.818]} scale={[0.013, 0.014, 0.012]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color={C.white} roughness={0.2} />
        </mesh>

        {/* Eyebrow dots */}
        <mesh position={[-0.325, 0.635, 0.66]} scale={[0.066, 0.07, 0.045]}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={C.cream} roughness={0.85} />
        </mesh>
        <mesh position={[0.325, 0.635, 0.66]} scale={[0.066, 0.07, 0.045]}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={C.cream} roughness={0.85} />
        </mesh>

        {/* Floppy ears */}
        <group ref={earL} position={[-0.6, 0.58, 0.03]} rotation={[0, 0.08, -0.22]}>
          <mesh position={[0, -0.35, 0.02]} scale={[0.28, 0.5, 0.175]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshStandardMaterial color={C.ear} roughness={0.82} />
          </mesh>
          <mesh position={[0.04, -0.42, 0.15]} scale={[0.13, 0.3, 0.055]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color="#94603F" roughness={0.86} />
          </mesh>
        </group>
        <group ref={earR} position={[0.6, 0.58, 0.03]} rotation={[0, -0.08, 0.22]}>
          <mesh position={[0, -0.35, 0.02]} scale={[0.28, 0.5, 0.175]}>
            <sphereGeometry args={[1, 36, 36]} />
            <meshStandardMaterial color={C.ear} roughness={0.82} />
          </mesh>
          <mesh position={[-0.04, -0.42, 0.15]} scale={[0.13, 0.3, 0.055]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color="#94603F" roughness={0.86} />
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
          <meshStandardMaterial color={C.collar} roughness={0.62} />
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

function Scene({ rotationTarget, treatKey, reducedMotion }) {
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
      <CameraRig />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 7, 7]} intensity={2.5} color="#FFF4E4" />
      <directionalLight position={[-5, 3.5, 4]} intensity={1.0} color="#FFDCC4" />
      <directionalLight position={[1.5, 5, -5]} intensity={1.2} color="#FFF0D4" />

      <group ref={spin} rotation={[0, -0.08, 0]}>
        <Dog treatKey={treatKey} reducedMotion={reducedMotion} />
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
        color="#6A331E"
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

export default function DogScene({ rotationTarget, treatKey, reducedMotion = false }) {
  return (
    <SceneErrorBoundary>
      <Canvas
        className="stage-canvas"
        dpr={[1, 1.75]}
        camera={{ fov: 30, position: [0, 2.15, 8.8], near: 0.1, far: 60 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Scene rotationTarget={rotationTarget} treatKey={treatKey} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
