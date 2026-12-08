// pages/unit/[code].tsx
import { useRouter } from "next/router";
import { useContext, useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { AppContext } from "../../context/AppContext";
import { APP_VERSION_LABEL } from "../../src/services/keyStorageService";

const CLEANING_STAFF = ["Laura Méndez", "Carlos Ruiz", "Ana López", "Marta García"];

export default function UnitManagement() {
  const router = useRouter();
  const codeParam = typeof router.query.code === "string" ? router.query.code : "";
  const { isHydrated, isAuthenticated, keys, completeUnitInspection } = useContext(AppContext);

  const [selectedStaff, setSelectedStaff] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [checks, setChecks] = useState({ clean: false, key: false, verify: false });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  const unit = keys.find((k) => k.code.toUpperCase() === codeParam.toUpperCase());

  useEffect(() => {
    if (unit && unit.assignedTo && !selectedStaff) {
      setSelectedStaff(unit.assignedTo);
    }
  }, [unit, selectedStaff]);

  if (!isHydrated || !isAuthenticated) return null;

  if (!unit) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="ml-64 flex-1 p-6">
          <p className="text-text-muted mb-4">Unidad no encontrada o cargando...</p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="text-primary hover:underline text-sm"
          >
            ← Volver al Dashboard
          </button>
        </main>
      </div>
    );
  }

  const generateCode = () => {
    const newCode = "#" + Math.floor(1000 + Math.random() * 9000);
    setGeneratedCode(newCode);
  };

  const toggleCheck = (field: keyof typeof checks) => {
    setChecks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleConfirm = () => {
    const result = completeUnitInspection(unit.code, {
      responsible: selectedStaff,
      newLockboxCode: generatedCode || unit.lockboxCode,
      checks,
    });

    if (!result.ok) {
      setErrorMsg(result.error || "Validación incompleta.");
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 flex-1 p-6 max-w-5xl">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="text-primary hover:underline text-sm mb-4 inline-block"
        >
          ← Volver al Dashboard
        </button>

        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-2xl font-bold text-text">Gestión de Unidad: {unit.code}</h2>
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {APP_VERSION_LABEL}
          </span>
        </div>
        <p className="text-sm text-text-muted mb-6">
          Coordina la limpieza, rotación de lockbox y devolución verificada de la llave.
        </p>

        {errorMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Property card */}
        <div className="flex items-center bg-white border border-border p-4 rounded-md mb-6 shadow-sm">
          <div className="w-14 h-14 bg-primary rounded-md flex items-center justify-center text-white font-bold mr-4">
            KT
          </div>
          <div>
            <h3 className="font-semibold text-text">
              {unit.code} – {unit.address}
            </h3>
            <p className="text-text-muted text-sm">
              Estado Llave: <strong>{unit.keyStatus}</strong> | Limpieza: {unit.cleanStatus} | Lockbox:{" "}
              {unit.lockboxCode}
            </p>
          </div>
        </div>

        {/* Grid 2 columns */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white border border-border p-4 rounded-md shadow-sm">
            <h3 className="font-semibold text-text mb-2">01 / Asignar personal (Obligatorio HU-05)</h3>
            <label className="block text-sm text-text-muted mb-1">Responsable de limpieza</label>
            <select
              className="w-full border border-border rounded-md px-3 py-2 text-sm"
              value={selectedStaff}
              onChange={(e) => {
                setSelectedStaff(e.target.value);
                setErrorMsg(null);
              }}
            >
              <option value="">Seleccionar personal de limpieza</option>
              {CLEANING_STAFF.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="text-text-muted text-xs mt-2">
              La regla de negocio exige seleccionar un responsable antes de confirmar la devolución.
            </p>
          </div>

          <div className="bg-white border border-border p-4 rounded-md shadow-sm">
            <h3 className="font-semibold text-text mb-2">02 / Acceso a la unidad</h3>
            <p className="mb-2 text-sm text-text">
              Código lockbox activo:{" "}
              <span className="font-bold">{generatedCode || unit.lockboxCode}</span>
            </p>
            <p className="text-text-muted text-xs mb-3">
              Rote el código temporal antes de liberar la unidad como Disponible.
            </p>
            <button
              type="button"
              onClick={generateCode}
              className="bg-white border border-border text-primary hover:bg-primary hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              Generar nuevo código
            </button>
          </div>
        </div>

        {/* Verificación */}
        <div className="bg-white border border-border p-4 rounded-md mb-6 shadow-sm">
          <h3 className="font-semibold text-text mb-3">03 / Verificación de la operación</h3>
          <div className="space-y-2 text-sm">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                checked={checks.clean}
                onChange={() => toggleCheck("clean")}
              />
              Limpieza finalizada y unidad lista para el siguiente huésped
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                checked={checks.key}
                onChange={() => toggleCheck("key")}
              />
              Llave devuelta y lockbox cerrado correctamente
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                checked={checks.verify}
                onChange={() => toggleCheck("verify")}
              />
              Código temporal verificado para el próximo acceso
            </label>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Confirmar y Registrar en Auditoría
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="bg-white border border-border text-text px-4 py-2 rounded-md text-sm font-medium"
          >
            Cancelar / Volver
          </button>
        </div>
      </main>
    </div>
  );
}
