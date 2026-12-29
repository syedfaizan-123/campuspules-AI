"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { markCircularReadAction } from "@/app/actions/circulars";

export function CircularReadMarker({ circularId }: { circularId: string }) {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    void markCircularReadAction(circularId)
      .then((result) => {
        if (active && result?.ok) router.refresh();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [circularId, router]);

  return null;
}
