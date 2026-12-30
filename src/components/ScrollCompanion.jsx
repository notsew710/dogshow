import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PawPrint, Square } from 'lucide-react';
import { Dog } from './DogScene.jsx';

const SCROLL_IDLE_MS = 220;
const POINTER_IDLE_MS = 1200;
const PLAY_START_GRACE = 3200;
const HOME_REST = 1.45;
const CHASE_GRACE = 0.32;
const FACING = 1.5;
const DOG_HEIGHT = 3.15;

function getViewport() {
  return {
    width: Math.max(280, document.documentElement.clientWidth || window.innerWidth),
    height: Math.max(320, window.innerHeight || 640),
  };
}

function getLayout(width, height) {
  const compact = width < 700 || height < 520;
  const scale = compact ? Math.max(42, Math.min(52, width * 0.125)) : 62;
  const rightPad = compact ? 10 : 28;
  const bottomPad = compact ? 12 : 22;
  const houseX = width - rightPad - 1.36 * scale;
  const baseY = height - bottomPad;

  return {
    width,
    height,
    compact,
    scale,
    houseX,
    baseY,
    floorY: baseY - 0.24 * scale,
    dogScale: compact ? Math.max(19, Math.min(24, width * 0.056)) : 30,
    topSafe: compact ? 78 : 96,
  };
}

function createEngine() {
  return {
    state: 'idle',
    stateT: 0,
    pos: { x: 0, y: 0 },
    scale: 30,
    z: 0,
    yaw: 0,
    speed: 0,
    phase: 0,
    visible: false,
    wiggle: 0,
    houseP: 0,
    houseVel: 0,
    houseUp: false,
    houseX: 0,
    houseBaseY: 0,
    houseFloorY: 0,
    lastScrollAt: 0,
    lastPointerAt: 0,
    finished: false,
    diveFrom: { x: 0, y: 0, z: 0, scale: 30, yaw: 0 },
    pointer: { x: 0, y: 0, touch: false, known: false },
    gait: { phase: 0, intensity: 0 },
  };
}

function approach(value, target, maxDelta) {
  if (value < target) return Math.min(target, value + maxDelta);
  if (value > target) return Math.max(target, value - maxDelta);
  return value;
}

function placeHouse(engine, layout) {
  // Put the doghouse where the pointer or finger let off, kept fully inside the screen.
  const halfWidth = 1.36 * layout.scale;
  const sidePad = layout.compact ? 12 : 22;
  const minX = halfWidth + sidePad;
  const maxX = Math.max(minX, layout.width - halfWidth - sidePad);
  const minBase = Math.min(layout.height - 10, layout.topSafe + 2.52 * layout.scale + 38);
  const maxBase = layout.height - 10;

  const x = engine.pointer.known ? engine.pointer.x : layout.houseX;
  const baseY = engine.pointer.known ? engine.pointer.y : layout.baseY;
  engine.houseX = THREE.MathUtils.clamp(x, minX, maxX);
  engine.houseBaseY = THREE.MathUtils.clamp(baseY, minBase, maxBase);
  engine.houseFloorY = engine.houseBaseY - 0.24 * layout.scale;
}

function pointerTarget(engine, layout, now) {
  const { width, height, topSafe, dogScale } = layout;
  const maxY = height - 18;
  const minY = Math.min(maxY, topSafe + DOG_HEIGHT * dogScale + 8);
  const sideMargin = Math.ceil(2.45 * dogScale);

  if (engine.pointer.known) {
    const offX = engine.pointer.touch ? 22 : 20;
    const offY = engine.pointer.touch ? 54 : 28;
    return {
      x: THREE.MathUtils.clamp(engine.pointer.x + offX, sideMargin, width - sideMargin),
      y: THREE.MathUtils.clamp(engine.pointer.y + offY, minY, maxY),
    };
  }

  // No mouse or finger yet (for example, keyboard scrolling): gallop around playfully.
  const t = now * 0.001;
  return {
    x: THREE.MathUtils.clamp(
      width * 0.5 + Math.sin(t * 1.15) * Math.min(width * 0.23, 270),
      sideMargin,
      width - sideMargin,
    ),
    y: THREE.MathUtils.clamp(height * 0.34 + Math.cos(t * 1.6) * height * 0.07, minY, maxY),
  };
}

function moveDog(engine, tx, ty, maxSpeed, accel, d) {
  const dx = tx - engine.pos.x;
  const dy = ty - engine.pos.y;
  const dist = Math.hypot(dx, dy);
  const wanted = dist > 7 ? Math.min(maxSpeed, Math.max(maxSpeed * 0.35, dist * 4)) : 0;
  engine.speed = approach(engine.speed, wanted, accel * d);
  if (dist > 0.001 && engine.speed > 0.001) {
    const step = Math.min(dist, engine.speed * d);
    engine.pos.x += (dx / dist) * step;
    engine.pos.y += (dy / dist) * step;
  }
  return { dx, dy, dist };
}

function turnToward(engine, target, d, rate = 11) {
  let delta = target - engine.yaw;
  delta = Math.atan2(Math.sin(delta), Math.cos(delta));
  engine.yaw += delta * (1 - Math.exp(-rate * d));
}

function faceRunDirection(engine, dx, d, arrived = false) {
  if (arrived) {
    turnToward(engine, 0, d, 9);
    return;
  }
  if (Math.abs(dx) > 6) turnToward(engine, dx > 0 ? FACING : -FACING, d);
}

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gradient.addColorStop(0, 'rgba(57, 27, 14, 0.62)');
  gradient.addColorStop(0.55, 'rgba(57, 27, 14, 0.34)');
  gradient.addColorStop(1, 'rgba(57, 27, 14, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function OrthoRig() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    camera.left = -size.width / 2;
    camera.right = size.width / 2;
    camera.top = size.height / 2;
    camera.bottom = -size.height / 2;
    camera.near = 1;
    camera.far = 4000;
    camera.position.set(0, 0, 1000);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function Doghouse() {
  const geometries = useMemo(() => {
    const frontShape = new THREE.Shape();
    frontShape.moveTo(-1.1, 0);
    frontShape.lineTo(1.1, 0);
    frontShape.lineTo(1.1, 1.5);
    frontShape.lineTo(-1.1, 1.5);
    frontShape.closePath();

    const door = new THREE.Path();
    door.moveTo(-0.46, 0);
    door.lineTo(-0.46, 0.82);
    door.absarc(0, 0.82, 0.46, Math.PI, 0, true);
    door.lineTo(0.46, 0);
    door.closePath();
    frontShape.holes.push(door);

    const frontWall = new THREE.ExtrudeGeometry(frontShape, {
      depth: 0.12,
      bevelEnabled: false,
      curveSegments: 18,
    });

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-1.36, 1.56);
    roofShape.lineTo(0, 2.5);
    roofShape.lineTo(1.36, 1.56);
    roofShape.closePath();
    const roof = new THREE.ExtrudeGeometry(roofShape, { depth: 2.04, bevelEnabled: false });
    roof.translate(0, 0, -1.02);

    return { frontWall, roof };
  }, []);

  useEffect(
    () => () => {
      geometries.frontWall.dispose();
      geometries.roof.dispose();
    },
    [geometries],
  );

  const pawToes = [
    [-0.072, 0.078],
    [0, 0.115],
    [0.072, 0.078],
  ];

  return (
    <group>
      {/* Plinth + floor */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.5, 0.16, 2.08]} />
        <meshStandardMaterial color="#9A6B45" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[2.2, 0.1, 1.8]} />
        <meshStandardMaterial color="#E7D5BC" roughness={0.86} />
      </mesh>

      {/* Back wall and dark interior */}
      <mesh position={[0, 0.89, -0.84]}>
        <boxGeometry args={[2.2, 1.5, 0.12]} />
        <meshStandardMaterial color="#EFE0CC" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.9, -0.77]}>
        <planeGeometry args={[2.08, 1.52]} />
        <meshBasicMaterial color="#231813" />
      </mesh>

      {/* Side walls */}
      <mesh position={[-1.04, 0.89, 0]}>
        <boxGeometry args={[0.12, 1.5, 1.8]} />
        <meshStandardMaterial color="#F5E9D8" roughness={0.84} />
      </mesh>
      <mesh position={[1.04, 0.89, 0]}>
        <boxGeometry args={[0.12, 1.5, 1.8]} />
        <meshStandardMaterial color="#F5E9D8" roughness={0.84} />
      </mesh>

      {/* Front wall with a real arched opening */}
      <mesh geometry={geometries.frontWall} position={[0, 0.14, 0.78]}>
        <meshStandardMaterial color="#F5E9D8" roughness={0.84} />
      </mesh>

      {/* Door posts */}
      <mesh position={[-0.52, 0.5, 0.915]}>
        <boxGeometry args={[0.1, 0.72, 0.05]} />
        <meshStandardMaterial color="#9A6B45" roughness={0.8} />
      </mesh>
      <mesh position={[0.52, 0.5, 0.915]}>
        <boxGeometry args={[0.1, 0.72, 0.05]} />
        <meshStandardMaterial color="#9A6B45" roughness={0.8} />
      </mesh>

      {/* Gable roof */}
      <mesh geometry={geometries.roof}>
        <meshStandardMaterial color="#C8783F" roughness={0.72} />
      </mesh>
      <mesh position={[-0.68, 2.03, 1.035]} rotation={[0, 0, 0.605]}>
        <boxGeometry args={[1.72, 0.12, 0.1]} />
        <meshStandardMaterial color="#F5E9D8" roughness={0.8} />
      </mesh>
      <mesh position={[0.68, 2.03, 1.035]} rotation={[0, 0, -0.605]}>
        <boxGeometry args={[1.72, 0.12, 0.1]} />
        <meshStandardMaterial color="#F5E9D8" roughness={0.8} />
      </mesh>

      {/* Paw sign on the gable */}
      <mesh position={[0, 1.86, 1.075]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} />
        <meshStandardMaterial color="#F8EDDD" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.815, 1.11]} scale={[0.076, 0.058, 0.016]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshStandardMaterial color="#C8783F" roughness={0.6} />
      </mesh>
      {pawToes.map(([x, y]) => (
        <mesh key={x} position={[x, 1.815 + y, 1.11]} scale={[0.032, 0.04, 0.014]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#C8783F" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function CompanionWorld({ engine, onInsideChange, onHouseChange, onFinish }) {
  const { size } = useThree();
  const layout = useMemo(() => getLayout(size.width, size.height), [size.width, size.height]);
  const dogRef = useRef(null);
  const housePopRef = useRef(null);
  const houseRef = useRef(null);
  const houseShadowRef = useRef(null);
  const houseShadowMat = useRef(null);
  const dogShadowRef = useRef(null);
  const dogShadowMat = useRef(null);
  const shadowTexture = useMemo(() => createShadowTexture(), []);

  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);

  useFrame((state, delta) => {
    if (!dogRef.current || !houseRef.current || !housePopRef.current) return;

    const d = Math.min(delta, 0.1);
    const now = performance.now();
    const e = engine;
    const L = layout;
    const w = L.width;
    const h = L.height;
    const runnerScale = L.dogScale;
    const diveScale = runnerScale * 0.58;
    const zFront = L.scale * 1.35;
    const zInside = -L.scale * 0.32;
    // Scrolling holds play for a moment. Pointer movement holds it for longer, so you can lead Biscuit with the mouse or a finger.
    const pointerLeads = e.lastPointerAt > e.lastScrollAt;
    const activeInput = pointerLeads
      ? now - e.lastPointerAt < POINTER_IDLE_MS
      : now - e.lastScrollAt < SCROLL_IDLE_MS;
    const chaseMax = L.compact ? 190 : 250;
    const returnMax = L.compact ? 820 : 1120;

    e.stateT += d;
    e.wiggle = Math.max(0, e.wiggle - d * 1.35);

    const enter = (next) => {
      e.state = next;
      e.stateT = 0;
    };

    switch (e.state) {
      case 'emerge': {
        // Start near the hero stage and shrink while trotting toward the pointer.
        const target = pointerTarget(e, L, now);
        const { dx, dist } = moveDog(e, target.x, target.y, chaseMax * 1.15, 1000, d);
        e.scale = THREE.MathUtils.damp(e.scale, runnerScale, 3.4, d);
        e.z = THREE.MathUtils.damp(e.z, zFront, 5, d);
        e.gait.intensity = approach(e.gait.intensity, 0.82, 6 * d);
        e.phase += d * 10.5;
        if (dist > 10) faceRunDirection(e, dx, d);
        else faceRunDirection(e, 0, d, true);
        e.visible = true;
        if (e.stateT > 0.42) enter('chase');
        break;
      }

      case 'chase': {
        // A short grace period lets Biscuit take a few steps when play first starts.
        if (!activeInput && e.stateT > CHASE_GRACE) {
          enter('return');
          break;
        }

        const target = pointerTarget(e, L, now);
        const { dx, dist } = moveDog(e, target.x, target.y, chaseMax, 1000, d);
        if (dist > 10) {
          // A steady, easy gallop: Biscuit follows the pointer without sprinting.
          e.gait.intensity = approach(e.gait.intensity, 0.86, 6 * d);
          e.phase += d * 11.5;
          faceRunDirection(e, dx, d);
        } else {
          // Caught up with the pointer: face the viewer and bob while waiting.
          e.speed = 0;
          e.gait.intensity = approach(e.gait.intensity, 0.4, 6 * d);
          e.phase += d * 6.2;
          faceRunDirection(e, 0, d, true);
        }
        e.scale = THREE.MathUtils.damp(e.scale, runnerScale, 5, d);
        e.z = THREE.MathUtils.damp(e.z, zFront, 8, d);
        e.visible = true;
        break;
      }

      case 'return': {
        if (activeInput) {
          enter('chase');
          break;
        }

        const { dx, dist } = moveDog(e, e.houseX, e.houseFloorY, returnMax, 4200, d);
        e.gait.intensity = approach(e.gait.intensity, 1.05, 8 * d);
        e.phase += d * 13.5;
        e.scale = THREE.MathUtils.damp(e.scale, runnerScale, 6, d);
        e.z = THREE.MathUtils.damp(e.z, zFront, 8, d);
        if (Math.abs(dx) > 6) faceRunDirection(e, dx, d);
        e.visible = true;

        if (dist < 9 && e.houseP > 0.6) {
          e.diveFrom.x = e.pos.x;
          e.diveFrom.y = e.pos.y;
          e.diveFrom.z = e.z;
          e.diveFrom.scale = e.scale;
          e.diveFrom.yaw = e.yaw;
          enter('dive');
        }
        break;
      }

      case 'dive': {
        const t = Math.min(1, e.stateT / 0.46);
        const ease = t * t * (3 - 2 * t);
        const snap = Math.min(1, ease * 1.55);

        e.pos.x = THREE.MathUtils.lerp(e.diveFrom.x, e.houseX, snap);
        e.pos.y = THREE.MathUtils.lerp(e.diveFrom.y, e.houseFloorY, snap) - Math.sin(Math.PI * t) * 10;
        e.z = THREE.MathUtils.lerp(e.diveFrom.z, zInside, ease);
        e.scale = THREE.MathUtils.lerp(e.diveFrom.scale, diveScale, ease);
        turnToward(e, 0, d, 14);
        e.gait.intensity = approach(e.gait.intensity, 0.78, 4 * d);
        e.phase += d * 10;
        e.visible = true;

        if (t >= 1) {
          e.visible = false;
          e.speed = 0;
          e.wiggle = 1;
          e.state = 'inside';
          e.stateT = 0;
          onInsideChange(true);
        }
        break;
      }

      case 'inside': {
        e.visible = false;
        e.speed = 0;
        e.gait.intensity = 0;

        // Moving the pointer or scrolling wakes Biscuit and brings him back out of the door.
        if (activeInput) {
          const target = pointerTarget(e, L, now);
          e.pos.x = e.houseX;
          e.pos.y = e.houseFloorY;
          e.z = zInside;
          e.scale = diveScale;
          e.yaw = target.x >= e.houseX ? FACING : -FACING;
          e.visible = true;
          e.wiggle = Math.min(e.wiggle, 0.45);
          onInsideChange(false);
          enter('emergeHouse');
        } else if (e.stateT > HOME_REST && !e.finished) {
          e.finished = true;
          onFinish?.();
        }
        break;
      }

      case 'emergeHouse': {
        const t = Math.min(1, e.stateT / 0.4);
        const ease = 1 - Math.pow(1 - t, 3);
        const target = pointerTarget(e, L, now);

        e.pos.x = e.houseX;
        e.pos.y = e.houseFloorY - Math.sin(Math.PI * t) * 8;
        e.z = THREE.MathUtils.lerp(zInside, zFront, ease);
        e.scale = THREE.MathUtils.lerp(diveScale, runnerScale, ease);
        if (Math.abs(target.x - e.pos.x) > 8) faceRunDirection(e, target.x - e.pos.x, d);
        e.gait.intensity = approach(e.gait.intensity, 0.86, 7 * d);
        e.phase += d * 11;
        e.visible = true;

        if (t >= 1) enter('chase');
        break;
      }

      default:
        e.visible = false;
    }

    const wantHouse =
      e.state === 'return' || e.state === 'dive' || e.state === 'inside' || e.state === 'emergeHouse';
    if (wantHouse !== e.houseUp) {
      e.houseUp = wantHouse;
      if (wantHouse) placeHouse(e, L);
      onHouseChange(wantHouse, wantHouse ? { x: e.houseX, baseY: e.houseBaseY } : null);
    }

    // The doghouse is hidden while scrolling and pops up with a small spring when it is needed.
    const popTarget = wantHouse ? 1 : 0;
    for (let step = 0; step < 5; step += 1) {
      const h = d / 5;
      e.houseVel += ((popTarget - e.houseP) * 210 - e.houseVel * 16.5) * h;
      e.houseP += e.houseVel * h;
    }
    if (e.houseP < 0) {
      e.houseP = 0;
      e.houseVel = 0;
    }

    const pop = Math.max(e.houseP, 0.0001);
    const popGroup = housePopRef.current;
    popGroup.position.set(e.houseX - w / 2, h / 2 - e.houseBaseY, 0);
    popGroup.scale.setScalar(L.scale * pop);
    popGroup.visible = e.houseP > 0.015;

    const house = houseRef.current;
    house.rotation.z = e.wiggle > 0 ? Math.sin(now * 0.032) * 0.055 * e.wiggle : 0;
    house.scale.y = e.wiggle > 0 ? 1 + Math.sin(now * 0.044) * 0.024 * e.wiggle : 1;

    if (houseShadowRef.current && houseShadowMat.current) {
      const shadowPop = Math.min(Math.max(e.houseP, 0), 1.2);
      houseShadowRef.current.position.set(e.houseX - w / 2, h / 2 - e.houseBaseY - 2, -1.5);
      houseShadowRef.current.scale.set(3.9 * L.scale * shadowPop, 0.92 * L.scale * shadowPop, 1);
      houseShadowMat.current.opacity = 0.78 * Math.min(shadowPop, 1);
    }

    const worldX = e.pos.x - w / 2;
    const worldY = h / 2 - e.pos.y;
    dogRef.current.position.set(worldX, worldY, e.z);
    dogRef.current.rotation.set(0, e.yaw, 0);
    dogRef.current.scale.setScalar(e.scale);
    dogRef.current.visible = e.visible;
    e.gait.phase = e.phase;

    if (dogShadowRef.current && dogShadowMat.current) {
      const shadowFade = THREE.MathUtils.clamp((e.z - (zFront - 14)) / 18, 0, 1);
      dogShadowRef.current.position.set(worldX, worldY - 1.5, L.scale * 0.9 + 1.5);
      dogShadowRef.current.scale.set(1.65 * e.scale, 0.46 * e.scale, 1);
      dogShadowMat.current.opacity = e.visible ? 0.4 * shadowFade : 0;
    }
  });

  const houseX = layout.houseX - layout.width / 2;
  const houseY = layout.height / 2 - layout.baseY;

  return (
    <>
      <OrthoRig />
      <ambientLight intensity={1.15} />
      <directionalLight position={[-4, 8, 10]} intensity={2.25} color="#FFF3E0" />
      <directionalLight position={[5, 2, 8]} intensity={0.8} color="#FFD8BD" />

      <mesh ref={dogShadowRef}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={dogShadowMat}
          map={shadowTexture}
          transparent
          depthWrite={false}
          opacity={0}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={houseShadowRef} position={[houseX, houseY - 2, -1.5]} scale={[0, 0, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={houseShadowMat}
          map={shadowTexture}
          transparent
          depthWrite={false}
          opacity={0}
          toneMapped={false}
        />
      </mesh>

      <group ref={dogRef} dispose={null}>
        <Dog mode="runner" gaitRef={engine.gait} />
      </group>

      <group ref={housePopRef} position={[houseX, houseY, 0]} scale={layout.scale} visible={false}>
        <group ref={houseRef}>
          <Doghouse />
        </group>
      </group>
    </>
  );
}

class CompanionBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function ScrollCompanion({ playing = false, onStop, onFinish }) {
  const [inside, setInside] = useState(false);
  const [houseUp, setHouseUp] = useState(false);
  const [houseAnchor, setHouseAnchor] = useState(null);
  const [layout, setLayout] = useState(() => {
    if (typeof window === 'undefined') return getLayout(1280, 800);
    const viewport = getViewport();
    return getLayout(viewport.width, viewport.height);
  });

  const activeRef = useRef(false);
  const engineRef = useRef(null);
  if (!engineRef.current) engineRef.current = createEngine();

  const onStopRef = useRef(onStop);
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onStopRef.current = onStop;
    onFinishRef.current = onFinish;
  }, [onStop, onFinish]);

  const handleHouseChange = useCallback((up, anchor) => {
    if (anchor) setHouseAnchor(anchor);
    setHouseUp(up);
  }, []);

  const handleFinish = useCallback(() => {
    onFinishRef.current?.();
  }, []);

  const deactivate = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    const engine = engineRef.current;
    engine.state = 'idle';
    engine.visible = false;
    engine.houseP = 0;
    engine.houseVel = 0;
    engine.houseUp = false;
    engine.finished = false;
    setInside(false);
    setHouseUp(false);
    setHouseAnchor(null);
  }, []);

  const activate = useCallback(() => {
    const engine = engineRef.current;
    const viewport = getViewport();
    const L = getLayout(viewport.width, viewport.height);
    const w = L.width;
    const h = L.height;
    const runnerScale = L.dogScale;
    const stage = document.querySelector('.hero-stage');
    const rect = stage?.getBoundingClientRect();
    const stageOnScreen = Boolean(rect && rect.bottom > 80 && rect.top < h - 80);

    let spawnScale;
    if (stageOnScreen) {
      spawnScale = Math.min(
        (rect.height * 0.62) / DOG_HEIGHT,
        runnerScale * 4.4,
        (h * 0.56) / DOG_HEIGHT,
      );
      spawnScale = Math.max(runnerScale * 1.5, spawnScale);
    } else {
      spawnScale = runnerScale * 1.9;
    }

    let spawnX = stageOnScreen ? rect.left + rect.width * 0.5 : w * 0.42;
    let spawnY = stageOnScreen ? rect.top + rect.height * 0.72 : L.topSafe + DOG_HEIGHT * spawnScale * 0.92;
    const halfWidth = 0.85 * spawnScale;
    spawnX = THREE.MathUtils.clamp(spawnX, 26 + halfWidth * 0.55, w - 26 - halfWidth * 0.55);
    spawnY = THREE.MathUtils.clamp(spawnY, L.topSafe + DOG_HEIGHT * spawnScale * 0.9, h - 24);

    engine.state = 'emerge';
    engine.stateT = 0;
    engine.pos.x = spawnX;
    engine.pos.y = spawnY;
    engine.scale = spawnScale;
    engine.z = L.scale * 1.35;
    engine.yaw = 0;
    engine.speed = 0;
    engine.phase = 0;
    engine.visible = true;
    engine.wiggle = 0;
    engine.houseP = 0;
    engine.houseVel = 0;
    engine.houseUp = false;
    engine.houseX = L.houseX;
    engine.houseBaseY = L.baseY;
    engine.houseFloorY = L.floorY;
    engine.gait.phase = 0;
    engine.gait.intensity = 0;
    const now = performance.now();
    engine.lastScrollAt = now - SCROLL_IDLE_MS;
    engine.lastPointerAt = now + PLAY_START_GRACE;
    engine.finished = false;

    activeRef.current = true;
    setInside(false);
    setHouseUp(false);
    setHouseAnchor(null);
  }, []);

  const applyPointer = useCallback((x, y, touch) => {
    const engine = engineRef.current;
    engine.pointer.x = x;
    engine.pointer.y = y;
    engine.pointer.touch = touch;
    engine.pointer.known = true;
    engine.lastPointerAt = performance.now();
  }, []);

  useEffect(() => {
    if (playing) activate();
    else deactivate();
  }, [playing, activate, deactivate]);

  useEffect(() => {
    const handleResize = () => {
      const viewport = getViewport();
      setLayout(getLayout(viewport.width, viewport.height));
    };

    const handleScroll = () => {
      if (!activeRef.current) return;
      const engine = engineRef.current;
      engine.lastScrollAt = performance.now();
      if (engine.state === 'return') {
        engine.state = 'chase';
        engine.stateT = 0;
      }
    };

    const handlePointerMove = (event) => {
      applyPointer(event.clientX, event.clientY, event.pointerType !== 'mouse');
    };
    const handlePointerDown = (event) => {
      applyPointer(event.clientX, event.clientY, event.pointerType !== 'mouse');
    };
    const handlePointerUp = (event) => {
      applyPointer(event.clientX, event.clientY, event.pointerType !== 'mouse');
    };
    const handleTouchMove = (event) => {
      const touch = event.touches?.[0];
      if (touch) applyPointer(touch.clientX, touch.clientY, true);
    };
    const handleTouchEnd = (event) => {
      const touch = event.changedTouches?.[0];
      if (touch) applyPointer(touch.clientX, touch.clientY, true);
    };

    const initialViewport = getViewport();
    setLayout(getLayout(initialViewport.width, initialViewport.height));
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [applyPointer]);

  if (!playing) return null;

  const anchorX = houseAnchor?.x ?? layout.houseX;
  const anchorBaseY = houseAnchor?.baseY ?? layout.baseY;
  const signTop = Math.max(8, anchorBaseY - layout.scale * 2.52 - 8);

  return (
    <div className="scroll-companion">
      <div className="companion-canvas-wrap" aria-hidden="true">
        <CompanionBoundary>
          <Canvas
            className="companion-canvas"
            orthographic
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 1000], near: 1, far: 4000, zoom: 1 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          >
            <CompanionWorld
              engine={engineRef.current}
              onInsideChange={setInside}
              onHouseChange={handleHouseChange}
              onFinish={handleFinish}
            />
          </Canvas>
        </CompanionBoundary>
      </div>

      <div className="play-bar">
        <span className={`play-bar__dot${inside ? ' is-home' : ''}`} aria-hidden="true" />
        <span className="play-bar__text" role="status" aria-live="polite">
          {inside ? (
            'Biscuit is cozy inside!'
          ) : houseUp ? (
            'Biscuit is heading home…'
          ) : (
            <>
              <span className="play-bar__mouse">Move your mouse to lead Biscuit</span>
              <span className="play-bar__touch">Drag to lead Biscuit</span>
            </>
          )}
        </span>
        {!inside && (
          <button type="button" className="play-bar__stop" onClick={() => onStopRef.current?.()}>
            <Square size={10} fill="currentColor" strokeWidth={0} />
            Stop
          </button>
        )}
      </div>

      <div
        className={`companion-sign${houseUp ? ' is-up' : ''}${inside ? ' is-inside' : ''}`}
        style={{ left: `${anchorX}px`, top: `${signTop}px` }}
        aria-hidden="true"
      >
        <PawPrint size={12} strokeWidth={2.5} />
        <span>{inside ? 'Cozy inside!' : "Biscuit's doghouse"}</span>
      </div>
    </div>
  );
}
