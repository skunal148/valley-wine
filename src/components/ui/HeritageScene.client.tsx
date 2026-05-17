"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Box3, Color, MathUtils, Vector3 } from "three";
import type {
  BufferAttribute,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  PerspectiveCamera,
} from "three";

const BARREL_URL = "/3D/beer_barrel.glb";
const GLASS_URL = "/3D/glass.glb";

interface SceneProps {
  scrollRef: { current: number };
}

// Whiskey color stops — clear new-make → pale gold → amber → mahogany.
// Sampled across scroll so the reader watches the liquid mature in front
// of them as they read the story beats.
const AGE_STOPS = [
  new Color("#f4e7c0"),
  new Color("#e7b864"),
  new Color("#bd6e22"),
  new Color("#5e2208"),
];

function ageColor(p: number, out: Color) {
  const n = AGE_STOPS.length - 1;
  const seg = Math.min(n - 1, Math.floor(p * n));
  const local = p * n - seg;
  return out.copy(AGE_STOPS[seg]).lerp(AGE_STOPS[seg + 1], local);
}

/**
 * Scale-only normalization. Iterates per-mesh boxes (Box3 over the full
 * scene pulls in hidden helpers and explodes the bounds). updateMatrixWorld
 * is critical between the two passes — without it the second setFromObject
 * reads the stale pre-scale matrix and reports the pre-scale size.
 */
function fitAndMeasure(root: Object3D, targetLongest: number) {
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

/**
 * Cheap pseudo-3D noise used for the meniscus wobble. Doesn't need to be
 * mathematically perfect — just decorrelated enough that adjacent vertices
 * don't all rise and fall in lockstep.
 */
function noise2(x: number, z: number, t: number) {
  return (
    Math.sin(x * 5.1 + t * 1.4) * 0.5 +
    Math.sin(z * 4.3 - t * 1.1) * 0.5 +
    Math.sin((x + z) * 6.7 + t * 0.7) * 0.25
  );
}

function Barrel() {
  const gltf = useGLTF(BARREL_URL);
  const groupRef = useRef<Group>(null);
  const offsetRef = useRef(new Vector3());

  if (gltf.scene && !gltf.scene.userData.__heritagePrepared) {
    const { center } = fitAndMeasure(gltf.scene, 1.05);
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
    // Small rocking — the barrel is suspended above the glass; gentle
    // wobble sells the "it's about to pour" feeling without spinning.
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  // Sits directly above the glass, rotated 90° on Y so we see the
  // staves, with the bung-tap on the underside aimed at the glass mouth.
  return (
    <group position={[0, 0.85, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
      <group ref={groupRef} position={offsetRef.current.clone().multiplyScalar(-1)}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}

function Glass({ scrollRef }: SceneProps) {
  const gltf = useGLTF(GLASS_URL);
  const liquidRef = useRef<Mesh>(null);
  const streamRef = useRef<Mesh>(null);
  const interior = useRef({ radius: 0.22, height: 0.55, bottomY: -0.45 });
  const offsetRef = useRef(new Vector3());
  const baseTopRef = useRef<Float32Array | null>(null);
  const colorRef = useRef(new Color());
  const lastFillRef = useRef(0);
  // Sentinel far in the past so the pour-stream activity calculation
  // returns ~0 on the very first frame instead of treating page-load
  // as an active pour.
  const lastFillTimeRef = useRef(-1000);

  if (gltf.scene && !gltf.scene.userData.__heritagePrepared) {
    const { size, box, center } = fitAndMeasure(gltf.scene, 1.1);
    gltf.scene.userData.__heritageCenter = center.clone();
    gltf.scene.userData.__heritageInterior = {
      // Pull the liquid in from the inside wall so the glass refracts a
      // proper rim of light around it instead of the liquid clipping
      // through the etched crystal facets.
      radius: Math.min(size.x, size.z) * 0.34,
      height: size.y * 0.62,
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

  // Higher-segment cylinder so the meniscus has enough vertices around
  // the rim to look like an actual undulating surface and not a polygon
  // outline.
  const geomArgs = useMemo(
    () =>
      [
        interior.current.radius,
        interior.current.radius * 0.96,
        interior.current.height,
        64,
        12,
        false,
      ] as [number, number, number, number, number, boolean],
    [gltf.scene?.userData.__heritagePrepared],
  );

  useFrame((state) => {
    const liq = liquidRef.current;
    const stream = streamRef.current;
    if (!liq) return;

    const p = scrollRef.current;
    const fillP = MathUtils.clamp((p - 0.12) / 0.7, 0, 1);
    const eased = fillP * fillP * (3 - 2 * fillP);
    const targetScaleY = Math.max(0.0001, eased);
    liq.scale.y = MathUtils.lerp(liq.scale.y, targetScaleY, 0.08);
    liq.position.y =
      interior.current.bottomY + (interior.current.height * liq.scale.y) / 2;
    liq.visible = liq.scale.y > 0.015;

    // Detect that the reader is actively scrolling DOWN through the fill
    // window — that's when we want the pour stream visible. If they pause
    // or scroll back up, the stream fades.
    const t = state.clock.elapsedTime;
    const dFill = eased - lastFillRef.current;
    if (dFill > 0.0008) lastFillTimeRef.current = t;
    lastFillRef.current = eased;
    const pourActivity = MathUtils.clamp(
      1 - (t - lastFillTimeRef.current) * 2.5,
      0,
      1,
    );

    // Meniscus: nudge the cylinder's top-cap vertices with cheap noise
    // so the surface ripples instead of sitting like a flat lid. We
    // cache the pristine positions once so the mutation is reversible
    // each frame.
    const geo = liq.geometry as CylinderGeometry;
    const posAttr = geo.attributes.position as BufferAttribute;
    if (!baseTopRef.current) {
      baseTopRef.current = new Float32Array(posAttr.array as Float32Array);
    }
    const base = baseTopRef.current;
    const half = interior.current.height / 2;
    // The top edge of an unscaled cylinder sits at +height/2.
    for (let i = 0; i < posAttr.count; i++) {
      const y = base[i * 3 + 1];
      if (y > half - 0.001) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        const wobble =
          noise2(x, z, t * 0.9) * 0.012 * (0.4 + 0.6 * eased) +
          pourActivity * 0.02 * Math.sin(t * 8 + x * 12);
        posAttr.array[i * 3 + 1] = y + wobble;
      }
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    // Whiskey tint + attenuation. attenuationDistance shrinks as the
    // liquid darkens so the deep amber pulls dense at the bottom of the
    // glass while the top edge stays jewel-clear.
    ageColor(eased, colorRef.current);
    const mat = liq.material as MeshPhysicalMaterial;
    mat.color.copy(colorRef.current);
    mat.attenuationColor.copy(colorRef.current).multiplyScalar(0.55);
    mat.attenuationDistance = 0.25 - eased * 0.18;
    mat.thickness = 0.4 + eased * 0.3;

    // Pour stream: a thin tapered cylinder from above into the liquid
    // surface. Width and length both scale with how actively the reader
    // is filling. Stops short of full so we don't double-thick the rim.
    if (stream) {
      const streamMat = stream.material as MeshPhysicalMaterial;
      streamMat.color.copy(colorRef.current);
      streamMat.attenuationColor.copy(colorRef.current).multiplyScalar(0.45);
      const visible = pourActivity > 0.05 && eased < 0.98;
      stream.visible = visible;
      if (visible) {
        // Surface of the liquid in local glass coords:
        const surfaceY =
          interior.current.bottomY + interior.current.height * liq.scale.y;
        // Source somewhere above the glass mouth — fixed Y so the stream
        // gets shorter as the glass fills.
        const sourceY = interior.current.bottomY + interior.current.height * 1.4;
        const length = Math.max(0.02, sourceY - surfaceY);
        stream.scale.set(pourActivity, length, pourActivity);
        stream.position.y = (sourceY + surfaceY) / 2;
        // Subtle horizontal jitter so it reads as falling liquid not a
        // dipstick.
        stream.position.x = Math.sin(t * 18) * 0.004;
        stream.position.z = Math.cos(t * 14) * 0.004;
      }
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      <group position={offsetRef.current.clone().multiplyScalar(-1)}>
        <primitive object={gltf.scene} />
      </group>
      <mesh
        ref={liquidRef}
        position={[0, interior.current.bottomY, 0]}
        scale={[1, 0.0001, 1]}
        visible={false}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={geomArgs} />
        <meshPhysicalMaterial
          color={AGE_STOPS[0]}
          roughness={0.08}
          metalness={0}
          transmission={0.65}
          ior={1.36}
          thickness={0.4}
          attenuationColor={AGE_STOPS[0]}
          attenuationDistance={0.25}
          clearcoat={0.4}
          clearcoatRoughness={0.2}
          transparent
        />
      </mesh>
      <mesh
        ref={streamRef}
        // 1cm-radius (scene-units) stream by default, scaled per frame.
        position={[0, 0, 0]}
        visible={false}
      >
        <cylinderGeometry args={[0.018, 0.012, 1, 16, 1, false]} />
        <meshPhysicalMaterial
          color={AGE_STOPS[1]}
          roughness={0.05}
          metalness={0}
          transmission={0.7}
          ior={1.36}
          thickness={0.05}
          attenuationColor={AGE_STOPS[1]}
          attenuationDistance={0.05}
          transparent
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
    // Barrel sits above the glass, so the scene is taller than wide.
    const visibleHeight = 3.0;
    const fovRad = (camera.fov * Math.PI) / 180;
    const distance = visibleHeight / (2 * Math.tan(fovRad / 2));
    camera.position.set(0, 0.35, distance);
    camera.lookAt(0, -0.05, 0);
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
        camera={{ position: [0, 0.35, 6], fov: 30 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        shadows
      >
        <CameraFit />
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} castShadow />
        <directionalLight position={[-4, 3, -2]} intensity={0.6} color="#ffb070" />
        {/* Warm rim from below — catches the whiskey from underneath so
            the amber glows instead of looking like opaque paint. */}
        <pointLight position={[0, -1, 1.2]} intensity={0.8} color="#ffcc88" distance={3} />
        <Suspense fallback={null}>
          <Barrel />
          <Glass scrollRef={scrollRef} />
          <Environment preset="warehouse" />
          <ContactShadows
            position={[0, -1.0, 0]}
            opacity={0.45}
            scale={4}
            blur={2.2}
            far={1.6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(BARREL_URL);
useGLTF.preload(GLASS_URL);
