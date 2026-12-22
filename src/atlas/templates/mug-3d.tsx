import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import printAsset from "../assets/cg-print.asset.json";
import { mugAngle } from "./mug-motion";

/* Mug proportions, in scene units (radius 1). */
const R = 1;
const H = 2.3;
const HALF = H / 2;
const WALL_BOTTOM = -HALF + 0.1;
const WALL_TOP = HALF - 0.06;
const WALL_H = WALL_TOP - WALL_BOTTOM;
const PRINT_SIZE = 2.04; // printed square, in scene units along the wall
const FOV = 30;
const TURN = Math.PI * 2;
const INTRO_SECONDS = 1.5;

export type MugSceneProps = {
  /** Scroll progress 0..1, written by the page. */
  progress: RefObject<number>;
  /** Receives a function that asks the scene for one more frame. */
  wake: RefObject<(() => void) | null>;
  still: boolean;
  compact: boolean;
  onReady: () => void;
  onRotation: (degrees: number) => void;
  onFailure: () => void;
};

function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 8) {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = from + ((to - from) * i) / steps;
    points.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return points;
}

function useMugParts() {
  return useMemo(() => {
    const wall = new THREE.CylinderGeometry(R, R, WALL_H, 96, 1, true);
    wall.translate(0, (WALL_TOP + WALL_BOTTOM) / 2, 0);

    const base = new THREE.LatheGeometry(
      [new THREE.Vector2(0, -HALF), ...arc(R - 0.1, WALL_BOTTOM, 0.1, -Math.PI / 2, 0)],
      96,
    );
    const rim = new THREE.LatheGeometry(
      [
        ...arc(R - 0.06, WALL_TOP, 0.06, 0, Math.PI),
        new THREE.Vector2(R - 0.12, -HALF + 0.24),
        ...arc(R - 0.24, -HALF + 0.24, 0.12, 0, -Math.PI / 2, 6),
        new THREE.Vector2(0, -HALF + 0.12),
      ],
      96,
    );
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, 0.66, 0),
      new THREE.Vector3(1.42, 0.74, 0),
      new THREE.Vector3(1.83, 0.4, 0),
      new THREE.Vector3(1.85, -0.2, 0),
      new THREE.Vector3(1.5, -0.62, 0),
      new THREE.Vector3(0.9, -0.58, 0),
    ]);
    const handle = new THREE.TubeGeometry(handleCurve, 72, 0.125, 18, false);
    handle.scale(1, 1, 1.25);

    const ceramic = new THREE.MeshPhysicalMaterial({
      color: "#f5f2ec",
      roughness: 0.2,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
    });
    const printed = ceramic.clone();
    printed.side = THREE.FrontSide;
    const ghost = new THREE.MeshStandardMaterial({ color: "#8f8a80", roughness: 0.5, transparent: true, opacity: 0.2 });
    const ghostPrinted = ghost.clone();
    ghostPrinted.color.set("#ffffff");
    return { wall, base, rim, handle, ceramic, printed, ghost, ghostPrinted };
  }, []);
}

/** Wrap-around print: white ceramic with the artwork centred on the front. */
function usePrintTexture(onLoad: () => void, onFailure: () => void) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const maxAnisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  useEffect(() => {
    let cancelled = false;
    let made: THREE.CanvasTexture | null = null;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;
      const width = 3072;
      const perUnit = width / (TURN * R);
      const height = Math.round(WALL_H * perUnit);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { onFailure(); return; }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      const size = PRINT_SIZE * perUnit;
      ctx.drawImage(image, (width - size) / 2, (height - size) / 2, size, size);
      made = new THREE.CanvasTexture(canvas);
      made.colorSpace = THREE.SRGBColorSpace;
      made.wrapS = THREE.RepeatWrapping;
      made.offset.x = 0.5; // the cylinder seam sits at the front, the artwork in the canvas centre
      made.anisotropy = Math.min(8, maxAnisotropy);
      setTexture(made);
      onLoad();
    };
    image.onerror = onFailure;
    image.src = printAsset.url;
    return () => {
      cancelled = true;
      made?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxAnisotropy]);
  return texture;
}

function Scene({ progress, wake, still, compact, onReady, onRotation, onFailure }: MugSceneProps) {
  const parts = useMugParts();
  const invalidate = useThree((state) => state.invalidate);
  const texture = usePrintTexture(() => invalidate(), onFailure);
  const mug = useRef<THREE.Group>(null);
  const mirror = useRef<THREE.Group>(null);
  const current = useRef(0);
  const intro = useRef(still ? 1 : 0);
  const ready = useRef(false);

  useEffect(() => {
    wake.current = () => invalidate();
    return () => {
      wake.current = null;
    };
  }, [invalidate, wake]);

  useEffect(() => {
    parts.printed.map = texture;
    parts.printed.needsUpdate = true;
    parts.ghostPrinted.map = texture;
    parts.ghostPrinted.needsUpdate = true;
    invalidate();
  }, [texture, parts, invalidate]);

  useEffect(() => () => {
    [parts.wall, parts.base, parts.rim, parts.handle, parts.ceramic, parts.printed, parts.ghost, parts.ghostPrinted].forEach((item) => item.dispose());
  }, [parts]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const target = still ? current.current : Math.min(1, Math.max(0, progress.current ?? 0));
    current.current += (target - current.current) * (1 - Math.exp(-delta * 9));
    if (Math.abs(target - current.current) < 0.0004) current.current = target;
    if (still) intro.current = 1;
    else if (intro.current < 1 && texture) intro.current = Math.min(1, intro.current + delta / INTRO_SECONDS);
    const eased = 1 - Math.pow(1 - intro.current, 3);
    const p = current.current;
    const angle = mugAngle(p, eased);
    const lift = Math.sin(p * Math.PI);
    const scale = 0.86 + 0.14 * eased;
    for (const group of [mug.current, mirror.current]) {
      if (!group) continue;
      group.rotation.y = angle;
      group.scale.set(scale, group === mirror.current ? -scale : scale, scale);
    }
    if (mirror.current) mirror.current.position.y = -H * scale + (1 - scale) * HALF;
    if (mug.current) mug.current.position.y = -(1 - scale) * HALF;

    const camera = state.camera as THREE.PerspectiveCamera;
    const fit = 2.2 / (Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect);
    const distance = Math.max(8.6, fit) - lift * 0.55 + (1 - eased) * 1.6;
    camera.position.set(Math.sin(p * TURN) * 0.25, 0.85 + lift * 0.55, distance);
    camera.lookAt(0, -0.12, 0);

    onRotation(Math.round(((-angle * 180) / Math.PI) * 10) / 10);
    if (texture && !ready.current) {
      ready.current = true;
      onReady();
    }
    if (current.current !== target || intro.current < 1) invalidate();
  });

  const body = (ceramic: THREE.Material, printed: THREE.Material) => (
    <>
      <mesh geometry={parts.wall} material={printed} />
      <mesh geometry={parts.base} material={ceramic} />
      <mesh geometry={parts.rim} material={ceramic} />
      <mesh geometry={parts.handle} material={ceramic} />
    </>
  );

  return (
    <>
      <Environment resolution={compact ? 128 : 256} frames={1}>
        <color attach="background" args={["#060504"]} />
        <Lightformer form="rect" intensity={5} color="#fff6e6" position={[-4, 4, 5]} scale={[5, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[3.5, 1.5, 6]} scale={[2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={7} color="#e8b04a" position={[7, 1, -3]} scale={[2, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={5} color="#d6ad58" position={[-7, 0.5, -3]} scale={[2, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.6} color="#f5d58b" position={[0, 7, 0]} scale={5} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#d6ad58" position={[0, -5, 2]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      </Environment>
      <directionalLight position={[-3, 5, 6]} intensity={0.9} color="#fff3dd" />
      <pointLight position={[4, 0.5, -3]} intensity={30} color="#e8b04a" distance={12} />
      <group ref={mirror}>{body(parts.ghost, parts.ghostPrinted)}</group>
      <group ref={mug}>{body(parts.ceramic, parts.printed)}</group>
      <ContactShadows position={[0, -HALF - 0.005, 0]} scale={7} far={3} blur={2.6} opacity={0.75} resolution={compact ? 256 : 512} color="#000000" />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={1.5} intensity={0.12} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function Mug3D(props: MugSceneProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, props.compact ? 1.5 : 2]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: FOV, near: 1, far: 40, position: [0, 0.85, 10] }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", props.onFailure, { once: true });
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
