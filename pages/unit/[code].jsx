// pages/unit/[code].jsx
import { useRouter } from "next/router";
import { useContext, useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { AppContext } from "../../context/AppContext";

const cleaningStaff = ["Laura Méndez", "Carlos Ruiz", "Ana López", "Marta García"];

export default function UnitManagement() {
  const router = useRouter();
  const { code } = router.query; // unit code from URL
  const {
    isAuthenticated,
    units,
    updateUnit,
    addHistoryEntry,
    logout,
  } = useContext(AppContext);

  const [unit, setUnit] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState("");
  const [currentCode, setCurrentCode] = useState("#0000");
  const [generatedCode, setGeneratedCode] = useState("");
  const [checks, setChecks] = useState({ clean: false, key: false, verify: false });

  // HU-05: Mantenimiento Preventivo - Validación de asignación obligatoria antes de notificar
  const validarAsignacion = (responsable) => Boolean(responsable && responsable.trim().length > 0);

  // Load unit when code is ready
  useEffect(() => {
    if (code) {
      const found = units.find((u) => u.code === code);
      if (found) {
        setUnit(found);
        // mock current lockbox code
        setCurrentCode("#" + Math.floor(1000 + Math.random() * 9000));
      }
    }
  }, [code, units]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  if (!unit) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-text-muted">Cargando...</p>
      </div>
    );
  }

  const generateCode = () => {
    const newCode = "#" + Math.floor(1000 + Math.random() * 9000);
    setGeneratedCode(newCode);
  };

  const toggleCheck = (field) => {
    setChecks((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleConfirm = () => {
    // Update unit state
    const newLockboxStatus = generatedCode ? `Código ${generatedCode}` : unit.lockboxStatus;
    updateUnit(unit.code, {
      cleanStatus: "Completada",
      lockboxStatus: newLockboxStatus,
    });

    // Add history entry
    const now = new Date();
    const datetime = now.toISOString().replace("T", " ").slice(0, 16);
    addHistoryEntry({
      datetime,
      unit: unit.code,
      operator: selectedStaff || "Desconocido",
      movement: `Lockbox actualizado a ${newLockboxStatus}`,
      cleaningTime: "-",
    });

    // Return to dashboard
    router.push("/dashboard");
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-60 flex-1 p-6">
        <button
          onClick={() => router.push("/dashboard")}
          className="text-primary hover:underline mb-4"
        >
          ← Volver al Dashboard
        </button>
        <h2 className="text-2xl font-semibold text-text mb-2">
          Gestión de Unidad: {unit.code}
        </h2>
        <p className="text-text-muted mb-6">Coordina la limpieza y el acceso temporal de la unidad.</p>

        {/* Property card */}
        <div className="flex items-center bg-secondary p-4 rounded mb-6">
          <div className="w-16 h-16 bg-primary rounded flex items-center justify-center text-white font-bold mr-4">X</div>
          <div>
            <h3 className="font-medium text-text">{unit.code} – {unit.address}</h3>
            <p className="text-text-muted text-sm">
              Estado de limpieza: {unit.cleanStatus} | Lockbox: {unit.lockboxStatus}
            </p>
          </div>
        </div>

        {/* Grid 2 columns */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* 01 Asignar personal */}
          <div className="bg-secondary p-4 rounded">
            <h3 className="font-medium text-text mb-2">01 / Asignar personal</h3>
            <label className="block text-text mb-1">Responsable de limpieza</label>
            <select
              className="w-full border border-border rounded px-2 py-1"
              value={selectedStaff}
              onChange={(e) => setSelectedStaff(e.target.value)}
            >
              <option value="">Seleccionar personal de limpieza</option>
              {cleaningStaff.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="text-text-muted text-sm mt-2">
              La persona asignada recibirá los detalles de acceso y la notificación de la tarea.
            </p>
          </div>

          {/* 02 Acceso a la unidad */}
          <div className="bg-secondary p-4 rounded">
            <h3 className="font-medium text-text mb-2">02 / Acceso a la unidad</h3>
            <p className="mb-2 text-text">
              Código actual: <span className="font-bold">{generatedCode || currentCode}</span>
            </p>
            <p className="text-text-muted text-sm mb-2">
              Código temporal del lockbox {unit.lockboxStatus.includes("LB") ? unit.lockboxStatus.split(" ")[0] : "LB-??"}.
            </p>
            <button
              onClick={generateCode}
              className="bg-white border border-border text-primary hover:bg-primary hover:text-white px-3 py-1 rounded"
            >
              Generar nuevo código
            </button>
          </div>
        </div>

        {/* 03 Verificación */}
        <div className="bg-secondary p-4 rounded mb-6">
          <h3 className="font-medium text-text mb-2">03 / Verificación de la operación</h3>
          <div className="space-y-2">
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

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded font-medium"
          >
            Confirmar y Notificar
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="bg-white border border-border text-text px-4 py-2 rounded font-medium"
          >
            Cancelar / Volver
          </button>
        </div>
      </main>
    </div>
  );
}
