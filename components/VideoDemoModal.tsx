// components/VideoDemoModal.tsx
import React, { useEffect, useState } from "react";

declare global {
  interface Window {
    openVideoDemo?: () => void;
  }
}

export default function VideoDemoModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    window.openVideoDemo = () => setOpen(true);
    return () => {
      delete window.openVideoDemo;
    };
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 border border-border">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-text">
            KeyTrack Web – Demostración v2.0
          </h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-text-muted hover:text-text font-bold px-2"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-text-muted mb-4">
          Arquitectura reingenierizada con capa de dominio tipada, persistencia en{" "}
          <code>localStorage</code> y auditoría automática de movimientos de llaves.
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-md"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
