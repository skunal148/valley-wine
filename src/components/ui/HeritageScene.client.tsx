"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Box3, Color, MathUtils, Vector3 } from "three";
import type {
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
} from "three";

const BARREL_URL = "/3D/beer_barrel.glb";
const GLASS_URL = "/3D/glass.glb";

interface SceneProps {
  scrollRef: { current: number };
}

const AGE_STOPS = [
  new Color("#f4ecd2"),
  new Color("#e6b964"),
  new Color("#c0772a"),
  new Color("#6e2a0a"),
];

function ageColor(p: number) {
  const out = new Color();
  const n = AGE_STOPS.length - 1;
  const seg = Math.min(n - 1, Math.floor(p * n));
  const local = p * n - seg;
  out.copy(AGE_STOPS[seg]).lerp(AGE_STOPS[seg + 1], local);
  return out;
}

/**
 * Scale-only normalization. Iterates mesh boxes (Box3 over the full scene
 * pulls in hidden helpers and explodes the bounds). Returns the post-scale
 * world-axis bounding box so the caller can place primitives relative to
 * the actual geometry — important because GLBs vary in whether their origin
 * sits at the geometric center, the base, or somewhere else entirely.
 */
function fitAndMeasure(root: Object3D, targetLongest: number) {
  // First pass: measure the natural bounds. Force matrix recompute so
  // setFromObject reads the model's current world transform — without
  // this, scale changes set on the root don't propagate to children
  // before we read them again, and we end up with stale geometry-space
  // bounds masquerading as world bounds.
  root.updateMatrixWorld(true);
  const box = new Box3();
  root.traverse((obj) => {
    const m = obj as Mesh;
    if (m.isMesh && m.geometry) {
      m.geometry.computeBoundingBox();
      box.union(new Box3().setFromObject(m));
    }
  });
  const size = new Vector3();
  box.getSize(size);
  const longest = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetLongest / longest;
  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);
  // Second pass: now the world matrices reflect the new scale.
  const scaledBox = new Box3();
  root.traverse((obj) => {
    const m = obj as Mesh;
    if (m.isMesh && m.geometry) {
      scaledBox.union(new Box3().setFromObject(m));
    }
  });
  const scaledSize = new Vector3();
  const center = new Vector3();
  scaledBox.getSize(scaledSize);
  scaledBox.getCenter(center);
  return { size: scaledSize, box: scaledBox, center };
}

function Barrel() {
  const gltf = useGLTF(BARREL_URL);
  const groupRef = useRef<Group>(null);
  const offsetRef = useRef(new Vector3());

  // gltf.scene is shared between mounts (drei caches it). Marking
  // preparation on the scene itself prevents double-scaling when React
  // Strict Mode or HMR remounts this component.
  if (gltf.scene && !gltf.scene.userData.__heritagePrepared) {
    const { center } = fitAndMeasure(gltf.scene, 1.3);
    gltf.scene.userData.__heritageCenter = center.clone();
    gltf.scene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.isMesh) m.castShadow = true;
    });
    gltf.scene.userData.__heritagePrepared = true;
  }
  if (gltf.scene?.userData.__heritageCenter) {
    offsetRef.current.copy(gltf.scene.userData.__heritageCenter as Vector3);
  }

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    // Tiny axial wobble. Local axis after the outer Y-rotation runs
    // through the barrel length, so this reads as the cask rocking
    // gently in its cradle rather than spinning.
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.04;
  });

  // Outer transform = where the barrel sits in the scene; the Y rotation
  // turns the model so we see the staves curving across the front —
  // cellar-storage view — instead of staring at the round endface.
  return (
    <group position={[-0.7, 0.1, 0.15]} rotation={[0, Math.PI / 2, 0]}>
      <group ref={groupRef} position={offsetRef.current.clone().multiplyScalar(-1)}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}

function Glass({ scrollRef }: SceneProps) {
  const gltf = useGLTF(GLASS_URL);
  const liquidRef = useRef<Mesh>(null);
  const interior = useRef({ radius: 0.22, height: 0.55, bottomY: -0.45 });
  const offsetRef = useRef(new Vector3());

  if (gltf.scene && !gltf.scene.userData.__heritagePrepared) {
    const { size, box, center } = fitAndMeasure(gltf.scene, 1.3);
    gltf.scene.userData.__heritageCenter = center.clone();
    gltf.scene.userData.__heritageInterior = {
      radius: Math.min(size.x, size.z) * 0.36,
      height: size.y * 0.6,
      bottomY: box.min.y - center.y + size.y * 0.08,
    };
    gltf.scene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.isMesh) m.castShadow = true;
    });
    gltf.scene.userData.__heritagePrepared = true;
  }
  if (gltf.scene?.userData.__heritageCenter) {
    offsetRef.current.copy(gltf.scene.userData.__heritageCenter as Vector3);
    interior.current = gltf.scene.userData.__heritageInterior as typeof interior.current;
  }

  // Compute liquid geometry args once interior is known; the cylinder's
  // own pivot is at its center so we offset it up by half its height as
  // it grows.
  const geomArgs = useMemo(
    () =>
      [
        interior.current.radius,
        interior.current.radius * 0.95,
        interior.current.height,
        48,
        1,
      ] as [number, number, number, number, number],
    // Recompute whenever the prepared interior dimensions are known.
    [gltf.scene?.userData.__heritagePrepared],
  );

  useFrame(() => {
    const liq = liquidRef.current;
    if (!liq) return;
    const p = scrollRef.current;
    // Hold "empty glass" through beat 1, fill across the middle beats,
    // settle full before beat 5 ends. smoothstep eases the pour.
    const fillP = MathUtils.clamp((p - 0.15) / 0.7, 0, 1);
    const eased = fillP * fillP * (3 - 2 * fillP);
    const targetScaleY = Math.max(0.0001, eased);
    liq.scale.y = MathUtils.lerp(liq.scale.y, targetScaleY, 0.08);
    liq.position.y =
      interior.current.bottomY + (interior.current.height * liq.scale.y) / 2;
    liq.visible = liq.scale.y > 0.01;
    const mat = liq.material as MeshStandardMaterial;
    mat.color.copy(ageColor(eased));
    mat.opacity = 0.6 + eased * 0.3;
  });

  return (
    <group position={[0.4, -0.45, 0.1]}>
      <group position={offsetRef.current.clone().multiplyScalar(-1)}>
        <primitive object={gltf.scene} />
      </group>
      <mesh
        ref={liquidRef}
        position={[0, interior.current.bottomY, 0]}
        scale={[1, 0.0001, 1]}
        visible={false}
      >
        <cylinderGeometry args={geomArgs} />
        <meshStandardMaterial
          color={AGE_STOPS[0]}
          transparent
          opacity={0.65}
          roughness={0.15}
          metalness={0.05}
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
    const visibleHeight = 3.3;
    const fovRad = (camera.fov * Math.PI) / 180;
    const distance = visibleHeight / (2 * Math.tan(fovRad / 2));
    camera.position.set(0.1, 0.4, distance);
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
        camera={{ position: [0.1, 0.4, 6], fov: 32 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        shadows
      >
        <CameraFit />
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 6, 4]} intensity={1.4} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#ffb060" />
        <Suspense fallback={null}>
          <Barrel />
          <Glass scrollRef={scrollRef} />
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.1, 0]}
            opacity={0.4}
            scale={5}
            blur={2.4}
            far={1.8}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(BARREL_URL);
useGLTF.preload(GLASS_URL);
