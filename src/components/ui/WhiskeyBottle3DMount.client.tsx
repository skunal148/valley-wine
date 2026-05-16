"use client";

import dynamic from "next/dynamic";

const WhiskeyBottle3D = dynamic(
  () => import("./WhiskeyBottle3D.client").then((m) => m.WhiskeyBottle3D),
  { ssr: false },
);

export function WhiskeyBottle3DMount() {
  return <WhiskeyBottle3D />;
}
