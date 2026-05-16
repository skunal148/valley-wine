"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Center, Environment, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Box3, MathUtils, Vector3 } from "three";
import type { Group, Mesh, Object3D, PerspectiveCamera } from "three";

const BOTTLE_URL = "/3D/jack_daniels_whiskey_no.7_bottle.glb";
const GLASS_URL = "/3D/glass.glb";

interface SceneProps {
  scrollRef: { current: number };
}

const BOTTLE_X = -0.85;
const GLASS_X = 0.9;

/**
 * Scroll progress (0-1 through the heritage container) -> scene state.
 * Bottle stays put and slowly rotates around Y. Glass scales in mid-page
 * and the liquid level rises through the middle beats.
 */
function choreography(p: number) {
  const lerpClamp = (from: number, to: number, t0: number, t1: number) =>
    MathUtils.lerp(from, to, MathUtils.clamp((p - t0) / (t1 - t0), 0, 1));

  const rotationY = p * Math.PI * 1.2;
  const glassReveal = lerpClamp(0, 1, 0.2, 0.32);
  const fill = lerpClamp(0, 1, 0.42, 0.72);
  return { rotationY, glassReveal, fill };
}

/** Normalize a GLB so its tallest axis is `targetHeight` world units. */
function normalize(scene: Object3D, targetHeight: number) {
  const box = new Box3().setFromObject(scene);
  const size = new Vector3();
  box.getSize(size);
  const longest = Math.max(size.x, size.y, size.z);
  scene.scale.setScalar(targetHeight / longest);
  scene.traverse((obj: Object3D) => {
    const m = obj as Mesh;
    if (m.isMesh) m.castShadow = true;
  });
}

function Bottle({ scrollRef }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useLoader(GLTFLoader, BOTTLE_URL);
  const preparedRef = useRef(false);

  if (gltf.scene && !preparedRef.current) {
    normalize(gltf.scene, 2.0);
    preparedRef.current = true;
  }

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const c = choreography(scrollRef.current);
    g.position.x = BOTTLE_X;
    g.position.y = 0;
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
 * The glass model from public/3D/glass.glb. We measure its bounding box to
 * place its base on the same world Y as the bottle, then scale in via the
 * reveal animation. The "liquid level" is rendered as a thin disk on top of
 * a cylinder we extrude inside the glass, growing in Y from the base up.
 */
function Glass({ scrollRef }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const liquidRef = useRef<Mesh>(null);
  const gltf = useLoader(GLTFLoader, GLASS_URL);
  const preparedRef = useRef(false);
  const glassHeightRef = useRef(1);

  if (gltf.scene && !preparedRef.current) {
    normalize(gltf.scene, 1.2);
    // After scaling, re-measure to find the glass's vertical extent so we
    // can size the liquid cylinder to fit inside without spilling out.
    const box = new Box3().setFromObject(gltf.scene);
    const size = new Vector3();
    box.getSize(size);
    glassHeightRef.current = size.y;
    preparedRef.current = true;
  }

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const c = choreography(scrollRef.current);
    const s = MathUtils.lerp(0.0001, 1, c.glassReveal);
    g.scale.setScalar(s);
    g.position.x = GLASS_X;
    // Sit the glass on the same ground plane as the bottle.
    g.position.y = -1.0;

    const liquid = liquidRef.current;
    if (liquid) {
      // Fill within ~80% of the glass height so it never breaches the rim.
      const maxFill = glassHeightRef.current * 0.8;
      const target = Math.max(0.0001, c.fill * maxFill);
      const next = MathUtils.lerp(liquid.scale.y, target, 0.15);
      liquid.scale.y = next;
      // Liquid base sits ~5% above the glass base.
      liquid.position.y = 0.05 + next * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
      {/* Whiskey: cylinder grows from the base upward. Radius tuned to sit
          just inside the glass walls of this particular GLB. */}
      <mesh ref={liquidRef}>
        <cylinderGeometry args={[0.32, 0.3, 1, 32]} />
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

function CameraFit() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (!camera.isPerspectiveCamera) return;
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
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.05, 0]}
            opacity={0.3}
            scale={5}
            blur={2.4}
            far={1.6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
