"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Center, Environment, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Box3, MathUtils, Vector3 } from "three";
import type { Group, Mesh, Object3D, PerspectiveCamera } from "three";

const GLASS_URL = "/3D/glass.glb";

interface SceneProps {
  scrollRef: { current: number };
}

/**
 * Scroll progress (0-1) -> scene state. The glass tumbles in two axes as
 * the reader scrolls: a full sideways spin (Y) plus a full forward tumble
 * (X). The two rotations together read as the glass turning over itself,
 * catching light from every direction.
 */
function choreography(p: number) {
  const rotationY = p * Math.PI * 2; // 360° sideways across scroll
  const rotationX = p * Math.PI * 2; // 360° forward tumble across scroll
  return { rotationY, rotationX };
}

function Glass({ scrollRef }: SceneProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useLoader(GLTFLoader, GLASS_URL);
  const preparedRef = useRef(false);

  if (gltf.scene && !preparedRef.current) {
    // Normalize using only mesh bounds. Box3.setFromObject can otherwise
    // include hidden helpers/empty groups that explode the bounding box
    // and shrink the model to a speck.
    const box = new Box3();
    gltf.scene.traverse((obj: Object3D) => {
      const m = obj as Mesh;
      if (m.isMesh && m.geometry) {
        m.geometry.computeBoundingBox();
        const meshBox = new Box3().setFromObject(m);
        box.union(meshBox);
      }
    });
    const size = new Vector3();
    box.getSize(size);
    const longest = Math.max(size.x, size.y, size.z) || 1;
    gltf.scene.scale.setScalar(2.2 / longest);
    gltf.scene.traverse((obj: Object3D) => {
      const m = obj as Mesh;
      if (m.isMesh) m.castShadow = true;
    });
    preparedRef.current = true;
  }

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const c = choreography(scrollRef.current);
    g.rotation.y = MathUtils.lerp(g.rotation.y, c.rotationY, 0.1);
    g.rotation.x = MathUtils.lerp(g.rotation.x, c.rotationX, 0.1);
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={gltf.scene} />
      </Center>
    </group>
  );
}

function CameraFit() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (!camera.isPerspectiveCamera) return;
    const visibleHeight = 3.0;
    const fovRad = (camera.fov * Math.PI) / 180;
    const distance = visibleHeight / (2 * Math.tan(fovRad / 2));
    camera.position.set(0, 0.15, distance);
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
        camera={{ position: [0, 0.15, 6], fov: 32 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        shadows
      >
        <CameraFit />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 6, 4]} intensity={1.4} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffb060" />
        <Suspense fallback={null}>
          <Glass scrollRef={scrollRef} />
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.05, 0]}
            opacity={0.3}
            scale={4}
            blur={2.4}
            far={1.6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
