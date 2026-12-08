// pages/index.tsx
import { useEffect } from "react";
import { useRouter } from "next/router";

// HU-01: Mantenimiento Correctivo - Redirección automática desde ruta raíz
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/login");
  }, [router]);
  return null;
}
