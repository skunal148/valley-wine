"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Center,
  Environment,
  ContactShadows,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  Box3,
  CatmullRomCurve3,
  LatheGeometry,
  MathUtils,
  Vector2,
  Vector3,
} from "three";
import type { Group, Mesh, Object3D, PerspectiveCamera } from "three";

const MODEL_URL = "/3D/jack_daniels_whiskey_no.7_bottle.glb";

interface SceneProps {
  scrollRef: { current: number };
}

/**
 * Maps total scroll progress (0-1 through the heritage container) to the
 * choreography for the bottle and the glass.
 *
 * - 0.00 -> 0.40: bottle slowly rotates around Y, glass off to the side empty
 * - 0.40 -> 0.55: bottle tilts X toward the glass (the "pour" pose)
 * - 0.40 -> 0.55: glass liquid fills from 0 to 1
 * - 0.55 -> 0.70: bottle untilts back to upright
 * - 0.70 -> 1.00: both sit side by side, slow Y rotation continues
 */
function choreography(p: number) {
  // Linear remap with clamp.
  const lerpClamp = (from: number, to: number, t0: number, t1: number) =>
    MathUtils.lerp(from, to, MathUtils.clamp((p - t0) / (t1 - t0), 0, 1));

  const rotationY = p * Math.PI * 1.5; // 1.5 full turns across the page
  const tiltStart = lerpClamp(0, Math.PI / 2.6, 0.4, 0.55);
  const tiltEnd = lerpClamp(0, Math.PI / 2.6, 0.55, 0.7);
  const tiltX = tiltStart - tiltEnd;

  // Bottle drifts laterally into "pour" position over the pour phase.
  const bottleX = lerpClamp(-0.8, -0.2, 0.35, 0.55);
  const glassReveal = MathUtils.clamp((p - 0.25) / 0.1, 0, 1);
  const glassX = 0.9;
  const fill = MathUtils.clamp((p - 0.4) / 0.15, 0, 1);

  return { rotationY, tiltX, bottleX, glassReveal, glassX, fill };
}

function Bottle({ scrollRef }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useLoader(GLTFLoader, MODEL_URL);
  const preparedRef = useRef(false);

  if (gltf.scene && !preparedRef.current) {
    const box = new Box3().setFromObject(gltf.scene);
    const size = new Vector3();
    box.getSize(size);
    const longest = Math.max(size.x, size.y, size.z);
    const targetHeight = 2.0;
    const scale = targetHeight / longest;
    gltf.scene.scale.setScalar(scale);
    gltf.scene.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
      }
    });
    preparedRef.current = true;
  }

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const c = choreography(scrollRef.current);
    g.position.x = MathUtils.lerp(g.position.x, c.bottleX, 0.1);
    // Tilt the bottle around the lip of its base so the "pour" pivots from
    // the neck end naturally rather than its mass center.
    g.rotation.z = MathUtils.lerp(g.rotation.z, c.tiltX, 0.1);
    g.rotation.y = MathUtils.lerp(g.rotation.y, c.rotationY, 0.1);
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={gltf.scene} />
      </Center>
    </group>
  );
}

/**
 * Procedural rocks glass. A LatheGeometry built from the glass silhouette,
 * with a thinner inner cylinder rendered as transparent amber for the
 * liquid level.
 */
function Glass({ scrollRef }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const liquidRef = useRef<Mesh>(null);

  // Lathe profile: from base out, up the wall, slight inward at the rim.
  // y units are world units; the glass interior bottom is at y≈0.05.
  const profile = [
    new Vector2(0.0, 0.0),
    new Vector2(0.42, 0.0),
    new Vector2(0.46, 0.05),
    new Vector2(0.5, 0.2),
    new Vector2(0.52, 0.45),
    new Vector2(0.54, 0.75),
    new Vector2(0.52, 1.05),
  ];
  const glassGeo = new LatheGeometry(profile, 48);

  // Liquid base sits at y=0.05 (just above glass base). Max fill height
  // reaches y≈0.85 — well below the rim so it reads as a poured drink,
  // not a brimming glass.
  const LIQUID_BASE_Y = 0.05;
  const LIQUID_MAX_HEIGHT = 0.8;

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const c = choreography(scrollRef.current);
    // Scale-in from 0 to 1 over the reveal window.
    const s = MathUtils.lerp(0.0001, 1, c.glassReveal);
    g.scale.setScalar(s);
    g.position.x = MathUtils.lerp(g.position.x, c.glassX, 0.1);
    g.position.y = -1.0;
    // Liquid grows from the base upward by scaling height + repositioning
    // so the bottom stays anchored at LIQUID_BASE_Y.
    const liquidMesh = liquidRef.current;
    if (liquidMesh) {
      const targetHeight = Math.max(0.001, c.fill * LIQUID_MAX_HEIGHT);
      const currentHeight = liquidMesh.scale.y;
      const newHeight = MathUtils.lerp(currentHeight, targetHeight, 0.15);
      liquidMesh.scale.y = newHeight;
      liquidMesh.position.y = LIQUID_BASE_Y + newHeight * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={glassGeo}>
        <MeshTransmissionMaterial
          transmission={1}
          thickness={0.15}
          roughness={0.05}
          ior={1.5}
          chromaticAberration={0.04}
          distortion={0.05}
          distortionScale={0.2}
          temporalDistortion={0}
          samples={4}
          resolution={256}
        />
      </mesh>
      {/* Liquid: a unit-height cylinder, scaled along Y from the base up. */}
      <mesh ref={liquidRef}>
        <cylinderGeometry args={[0.46, 0.42, 1, 32]} />
        <meshPhysicalMaterial
          color="#b86a1a"
          roughness={0.25}
          metalness={0}
          transmission={0.35}
          thickness={0.4}
          ior={1.33}
          emissive="#3a1a00"
          emissiveIntensity={0.15}
        />
      </mesh>
    </group>
  );
}

/** Pour stream: a thin curved tube from the bottle neck down to the glass,
 *  visible only during the pour window. Lightweight tube along a curve. */
function PourStream({ scrollRef }: SceneProps) {
  const meshRef = useRef<Mesh>(null);

  // A short downward arc from a fixed origin (approx bottle neck) to glass rim.
  const curve = new CatmullRomCurve3([
    new Vector3(-0.15, 0.5, 0),
    new Vector3(0.3, 0.15, 0),
    new Vector3(0.78, -0.15, 0),
  ]);

  useFrame(() => {
    const m = meshRef.current;
    if (!m) return;
    const c = choreography(scrollRef.current);
    // Visible only mid-pour. Fade via material opacity.
    const visible = MathUtils.clamp((c.fill > 0 ? 1 : 0) * (1 - Math.abs(c.fill - 0.5) * 2), 0, 1);
    const mat = m.material as { opacity: number; transparent: boolean };
    mat.opacity = visible;
    mat.transparent = true;
    m.visible = visible > 0.01;
  });

  return (
    <mesh ref={meshRef}>
      <tubeGeometry args={[curve, 24, 0.025, 8, false]} />
      <meshStandardMaterial color="#b66a1a" transparent opacity={0} />
    </mesh>
  );
}

function CameraFit() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (!camera.isPerspectiveCamera) return;
    // Frame ~3.5 world units of vertical visible height so bottle + glass + pour
    // all sit comfortably with room to breathe.
    const visibleHeight = 3.6;
    const fovRad = (camera.fov * Math.PI) / 180;
    const distance = visibleHeight / (2 * Math.tan(fovRad / 2));
    camera.position.set(0, 0.2, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export function HeritageScene({ scrollRef }: SceneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"),
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <Canvas
        camera={{ position: [0, 0.2, 6], fov: 34 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        shadows
      >
        <CameraFit />
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 6, 4]} intensity={1.4} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffb060" />
        <Suspense fallback={null}>
          <Bottle scrollRef={scrollRef} />
          <Glass scrollRef={scrollRef} />
          <PourStream scrollRef={scrollRef} />
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.05, 0]}
            opacity={0.35}
            scale={5}
            blur={2.4}
            far={1.6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
