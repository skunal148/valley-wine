"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { setCart } from "@/lib/cart/store";

interface Props {
  slug: string;
  name: string;
  heroPhoto: string;
  priceDollars: string;
}

export function AddToCollectionButton({ slug, name, heroPhoto, priceDollars }: Props) {
  const router = useRouter();
  function add() {
    setCart({ slug, name, heroPhoto, priceDollars, qty: 1 });
    router.push("/reserve");
  }
  return (
    <Button onClick={add} variant="primary" className="w-full sm:w-auto">
      Add to Collection
    </Button>
  );
}
