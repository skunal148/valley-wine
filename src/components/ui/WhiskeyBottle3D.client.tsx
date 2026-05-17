"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows, Center, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Group, Object3D, Mesh, PerspectiveCamera } from "three";
import { Box3, MathUtils, Vector3 } from "three";

const MODEL_URL = "/3D/jack_daniels_whiskey_no.7_bottle.glb";

interface BottleProps {
  // Driven by drag input: the value we want the bottle to settle at on the Y axis.
  targetRotationY: { current: number };
  // True while the user is dragging — pauses the gentle auto-rotation.
  isDragging: { current: boolean };
  // True while the cursor is anywhere inside the canvas wrapper. Pauses
  // the idle spin so the visitor can read the label, and switches the
  // bottle into "lean toward cursor" mode.
  isHovering: { current: boolean };
  // Cursor offset from the wrapper's center, normalized to -1..1. Read
  // every frame to derive the lean target — we don't subscribe to React
  // state here so cursor moves don't trigger re-renders.
  cursorOffset: { current: { x: number; y: number } };
}

const MAX_LEAN_RAD = 0.18; // ~10° — enough to read, not enough to look manic.

function Bottle({
  targetRotationY,
  isDragging,
  isHovering,
  cursorOffset,
}: BottleProps) {
  const groupRef = useRef<Group>(null);
  const gltf = useGLTF(MODEL_URL);
  const preparedRef = useRef(false);

  // Apply scale + shadow flags SYNCHRONOUSLY during render, before <Center>
  // measures bounds. Doing this in useEffect runs too late — Center reads
  // the unscaled scene and the bottle ends up offset (cap clipping at top).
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
        mesh.receiveShadow = true;
      }
    });
    preparedRef.current = true;
  }

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    // Clamp dt so a long tab-blur or off-screen pause doesn't fling the
    // bottle several full turns on the first resumed frame.
    const clamped = Math.min(dt, 1 / 30);

    // Auto-rotate only while the visitor is neither dragging nor hovering;
    // hover should hold the bottle steady so the label is readable.
    if (!isDragging.current && !isHovering.current) {
      targetRotationY.current += clamped * 0.08;
    }
    g.rotation.y = MathUtils.lerp(g.rotation.y, targetRotationY.current, 0.12);

    // Cursor-magnetic lean: target tilt is proportional to cursor offset
    // when hovering, and zero (snap-back) when not. Lerp toward the target
    // so the bottle eases rather than jumps as the cursor enters.
    const targetTiltZ = isHovering.current
      ? -cursorOffset.current.x * MAX_LEAN_RAD
      : 0;
    const targetTiltX = isHovering.current
      ? cursorOffset.current.y * MAX_LEAN_RAD
      : 0;
    g.rotation.z = MathUtils.lerp(g.rotation.z, targetTiltZ, 0.12);
    g.rotation.x = MathUtils.lerp(g.rotation.x, targetTiltX, 0.12);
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
 * Adjusts the camera distance so the bottle always occupies the same
 * fraction of the canvas height, no matter what the canvas's actual
 * pixel size is. Re-runs whenever the canvas resizes.
 */
function ResponsiveCameraFit({ targetFill = 0.78 }: { targetFill?: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);

  useEffect(() => {
    if (!camera.isPerspectiveCamera) return;
    const bottleHeight = 2.0;
    const visibleHeight = bottleHeight / targetFill;
    const fovRad = (camera.fov * Math.PI) / 180;
    const distance = visibleHeight / (2 * Math.tan(fovRad / 2));
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, targetFill]);

  return null;
}

export function WhiskeyBottle3D() {
  const targetRotationY = useRef(0);
  const isDragging = useRef(false);
  const lastPointerX = useRef(0);
  const isHovering = useRef(false);
  const cursorOffset = useRef({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);
  const [ready, setReady] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  // "always" while hero is on screen, "never" otherwise — pauses R3F's
  // requestAnimationFrame loop entirely when the bottle isn't visible
  // so scrolling back doesn't have to wake a throttled GPU canvas.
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

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    isDragging.current = true;
    lastPointerX.current = e.clientX;
    setGrabbing(true);
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    // Update the normalized cursor offset (-1..1) every move so the lean
    // can follow even when the visitor isn't dragging.
    const el = wrapperRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      cursorOffset.current.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width / 2)));
      cursorOffset.current.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height / 2)));
    }
    if (!isDragging.current) return;
    const dx = e.clientX - lastPointerX.current;
    lastPointerX.current = e.clientX;
    // 0.01 rad per pixel — full rotation in ~600px of drag, feels natural.
    targetRotationY.current += dx * 0.01;
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    isDragging.current = false;
    setGrabbing(false);
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  }

  function onPointerEnter() {
    isHovering.current = true;
  }

  function onPointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    isHovering.current = false;
    // Release drag if the cursor leaves the wrapper while pressed — the
    // bottle would otherwise stay "grabbed" until a stray pointerup fires
    // somewhere else.
    if (isDragging.current) onPointerUp(e);
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative h-full w-full touch-none select-none ${
        grabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <Canvas
        camera={{ position: [0, 0.1, 6], fov: 30 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 6, 4]} intensity={1.4} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#ffb060" />
        <ResponsiveCameraFit targetFill={0.78} />
        <Suspense fallback={null}>
          <Bottle
            targetRotationY={targetRotationY}
            isDragging={isDragging}
            isHovering={isHovering}
            cursorOffset={cursorOffset}
          />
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

useGLTF.preload(MODEL_URL);
