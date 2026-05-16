"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { Suspense, useRef, useEffect, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Group, Object3D, Mesh } from "three";
import { Box3, MathUtils, Vector3 } from "three";

const MODEL_URL = "/3D/jack_daniels_whiskey_no.7_bottle.glb";

interface BottleProps {
  mouseX: { current: number };
  mouseY: { current: number };
}

function Bottle({ mouseX, mouseY }: BottleProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useLoader(GLTFLoader, MODEL_URL);

  // Center, scale-normalize, and make materials look like glass+amber.
  useEffect(() => {
    if (!gltf.scene) return;
    const box = new Box3().setFromObject(gltf.scene);
    const size = new Vector3();
    box.getSize(size);
    const center = new Vector3();
    box.getCenter(center);

    // Scale so the bottle's tallest axis ~= 2.0 world units. Smaller
    // than the visible camera frustum so the auto-rotation never lets
    // the corners clip the canvas edges.
    const longest = Math.max(size.x, size.y, size.z);
    const targetHeight = 2.0;
    const scale = targetHeight / longest;
    gltf.scene.scale.setScalar(scale);
    // Center horizontally + depth; nudge down slightly so the bottle
    // reads "grounded" with breathing room above for the cap.
    gltf.scene.position.set(
      -center.x * scale,
      -center.y * scale - 0.15,
      -center.z * scale,
    );

    gltf.scene.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [gltf.scene]);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    // Continuous slow auto-rotate so the bottle never feels static.
    g.rotation.y += dt * 0.08;
    // Mouse-driven tilt overlays the rotation.
    const targetTiltX = mouseY.current * 0.18;
    const targetTiltZ = -mouseX.current * 0.1;
    g.rotation.x = MathUtils.lerp(g.rotation.x, targetTiltX, 0.05);
    g.rotation.z = MathUtils.lerp(g.rotation.z, targetTiltZ, 0.05);
  });

  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} />
    </group>
  );
}

export function WhiskeyBottle3D() {
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.current = x;
      mouseY.current = y;
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div className="relative h-full w-full">
      <Canvas
        camera={{ position: [0, 0.1, 6], fov: 30 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 6, 4]} intensity={1.4} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffb060" />
        <Suspense fallback={null}>
          <Bottle mouseX={mouseX} mouseY={mouseY} />
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.2, 0]}
            opacity={0}
            scale={4}
            blur={3}
            far={1.5}
          />
        </Suspense>
      </Canvas>
      {/* Loading shimmer until the canvas is ready */}
      {!ready && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-2 w-2 animate-pulse rounded-full bg-secondary/40" />
        </div>
      )}
    </div>
  );
}
