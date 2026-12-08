// pages/dashboard.tsx
import { FormEvent, useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "../components/Sidebar";
import MetricCard from "../components/MetricCard";
import { AppContext } from "../context/AppContext";
import { APP_VERSION_LABEL } from "../src/services/keyStorageService";
import { KeyStatus, PropertyKey } from "../src/types/keyTrack";

const STATUS_BADGE: Record<KeyStatus, string> = {
  Disponible: "badge-llave-ok",
  Asignada: "badge-llave-asignada",
  Mantenimiento: "badge-llave-alerta",
};

const STAFF_OPTIONS = [
  "Laura Méndez",
  "Carlos Ruiz",
  "Ana López",
  "Marta García",
  "Soporte Técnico",
];

export default function Dashboard() {
  const {
    isHydrated,
    isAuthenticated,
    keys,
    metrics,
    registerKey,
    changeKeyStatus,
    deleteKey,
    resetDemoData,
  } = useContext(AppContext);

  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("Todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Formulario de alta (HU-02 + Reingeniería)
  const [newCode, setNewCode] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [newLockboxCode, setNewLockboxCode] = useState("");

  // Modal/fila rápida para asignar responsable
  const [assigningCode, setAssigningCode] = useState<string | null>(null);
  const [assignResponsible, setAssignResponsible] = useState<string>("Laura Méndez");

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  if (!isHydrated || !isAuthenticated) return null;

  const filteredKeys = keys.filter((k) => {
    const matchesStatus = statusFilter === "Todas" || k.keyStatus === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      k.code.toLowerCase().includes(q) ||
      k.address.toLowerCase().includes(q) ||
      (k.assignedTo || "").toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    const result = registerKey({
      code: newCode,
      address: newAddress,
      keyLabel: newKeyLabel || undefined,
      lockboxCode: newLockboxCode || undefined,
    });

    if (!result.ok) {
      setFeedback({ type: "err", text: result.error || "No se pudo registrar la llave." });
      return;
    }

    setFeedback({
      type: "ok",
      text: `Llave ${result.data?.code} registrada y persistida en localStorage (auditoría generada).`,
    });
    setNewCode("");
    setNewAddress("");
    setNewKeyLabel("");
    setNewLockboxCode("");
  };

  const handleQuickAssign = (code: string) => {
    const result = changeKeyStatus(code, "Asignada", {
      responsible: assignResponsible,
    });
    if (!result.ok) {
      setFeedback({ type: "err", text: result.error || "Error al asignar llave." });
      return;
    }
    setAssigningCode(null);
    setFeedback({
      type: "ok",
      text: `Llave ${code} asignada a ${assignResponsible} con registro automático en auditoría.`,
    });
  };

  const handleQuickStatus = (keyItem: PropertyKey, nextStatus: KeyStatus) => {
    if (nextStatus === "Asignada") {
      setAssigningCode(keyItem.code);
      return;
    }
    const result = changeKeyStatus(keyItem.code, nextStatus);
    if (!result.ok) {
      setFeedback({ type: "err", text: result.error || "No se pudo actualizar el estado." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `Llave ${keyItem.code} actualizada a estado ${nextStatus}.`,
    });
  };

  const handleDelete = (code: string) => {
    const result = deleteKey(code);
    if (!result.ok) {
      setFeedback({ type: "err", text: result.error || "No se pudo eliminar la llave." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `Llave ${code} eliminada del inventario y registrada en auditoría.`,
    });
  };

  const handleResetDemo = () => {
    resetDemoData();
    setAssigningCode(null);
    setFeedback({
      type: "ok",
      text: "Datos demo restaurados en localStorage (keytrack_v2_data).",
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 flex-1 p-6 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <nav className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-1">
              OPERACIONES / INVENTARIO PERSISTENTE
            </nav>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-text">
                Panel de Control de Llaves y Propiedades
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {APP_VERSION_LABEL}
              </span>
            </div>
            <p className="text-sm text-text-muted mt-1">
              Persistencia local activa (<code>keytrack_v2_data</code>) con trazabilidad automática en auditoría.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            data-testid="btn-restaurar-demo"
            className="px-3 py-1.5 text-xs font-medium text-text-muted bg-white hover:bg-gray-100 border border-border rounded-md shadow-sm transition-colors"
          >
            Restaurar Demo
          </button>
        </div>

        {feedback && (
          <div
            data-testid="dashboard-feedback"
            className={`mb-5 px-4 py-2.5 rounded-md border text-sm flex justify-between items-center ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold ml-4 underline"
            >
              Ocultar
            </button>
          </div>
        )}

        {/* Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            title="Total Llaves"
            value={metrics.totalKeys}
            subtitle={`${metrics.totalAuditLogs} eventos en auditoría`}
            accent="blue"
          />
          <MetricCard
            title="Disponibles"
            value={metrics.availableKeys}
            subtitle="Listas en lockbox"
            accent="green"
          />
          <MetricCard
            title="Asignadas"
            value={metrics.assignedKeys}
            subtitle="En uso operativo"
            accent="amber"
          />
          <MetricCard
            title="En Mantenimiento"
            value={metrics.maintenanceKeys}
            subtitle={`${metrics.lockboxAlerts} alertas activas`}
            accent="red"
          />
        </div>

        {/* Form Registrar nueva llave */}
        <section className="bg-white border border-border rounded-md p-4 mb-6 shadow-sm">
          <h3 className="text-sm font-semibold text-text mb-3">
            Registrar Nueva Llave / Unidad
          </h3>
          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1" htmlFor="newCode">
                Código Unidad *
              </label>
              <input
                id="newCode"
                type="text"
                placeholder="Ej. APT-105"
                className="w-full px-3 py-1.5 text-sm border border-border rounded-md"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-text-muted mb-1" htmlFor="newAddress">
                Dirección de la Propiedad *
              </label>
              <input
                id="newAddress"
                type="text"
                placeholder="Ej. Av. Reforma 45, 4.º C"
                className="w-full px-3 py-1.5 text-sm border border-border rounded-md"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1" htmlFor="newLockbox">
                Código Lockbox
              </label>
              <input
                id="newLockbox"
                type="text"
                placeholder="Ej. #5520"
                className="w-full px-3 py-1.5 text-sm border border-border rounded-md"
                value={newLockboxCode}
                onChange={(e) => setNewLockboxCode(e.target.value)}
              />
            </div>
            <div>
              <button
                type="submit"
                data-testid="btn-registrar-llave"
                className="w-full bg-primary hover:bg-primary-hover text-white px-4 py-1.5 text-sm font-medium rounded-md transition-colors"
              >
                + Registrar Llave
              </button>
            </div>
            <div className="md:col-span-5">
              <input
                id="newKeyLabel"
                type="text"
                placeholder="Descripción opcional del juego de llaves (ej. Juego Principal + Copia Bodega)"
                className="w-full px-3 py-1.5 text-xs border border-border rounded-md text-text-muted"
                value={newKeyLabel}
                onChange={(e) => setNewKeyLabel(e.target.value)}
              />
            </div>
          </form>
        </section>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-text" htmlFor="statusFilter">
              Estado de llave:
            </label>
            <select
              id="statusFilter"
              className="border border-border bg-white rounded-md px-3 py-1.5 text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="Todas">Todas</option>
              <option value="Disponible">Disponible</option>
              <option value="Asignada">Asignada</option>
              <option value="Mantenimiento">Mantenimiento</option>
            </select>
            <input
              type="text"
              placeholder="Buscar unidad, dirección o responsable..."
              className="border border-border bg-white rounded-md px-3 py-1.5 text-sm w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <span className="text-xs font-medium text-text-muted">
            Mostrando {filteredKeys.length} de {keys.length} llaves registradas
          </span>
        </div>

        {/* Inventory Table */}
        <div className="bg-white border border-border rounded-md overflow-hidden shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-secondary border-b border-border">
              <tr>
                <th className="px-4 py-2.5 text-left font-semibold text-text">Unidad / Llave</th>
                <th className="px-4 py-2.5 text-left font-semibold text-text">Dirección / Lockbox</th>
                <th className="px-4 py-2.5 text-left font-semibold text-text">Estado Llave</th>
                <th className="px-4 py-2.5 text-left font-semibold text-text">Responsable / Limpieza</th>
                <th className="px-4 py-2.5 text-right font-semibold text-text">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredKeys.map((k) => (
                <tr key={k.id} data-testid={`row-${k.code}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-text">{k.code}</div>
                    <div className="text-xs text-text-muted">{k.keyLabel}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-text">{k.address}</div>
                    <div className="text-xs text-text-muted">
                      Lockbox {k.lockboxCode} · {k.lockboxStatus}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={STATUS_BADGE[k.keyStatus]}>{k.keyStatus}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-text font-medium">
                      {k.assignedTo ? k.assignedTo : "Sin asignar"}
                    </div>
                    <div className="text-xs text-text-muted">Limpieza: {k.cleanStatus}</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {assigningCode === k.code ? (
                      <div className="inline-flex items-center gap-1.5">
                        <select
                          className="border border-border rounded px-2 py-1 text-xs"
                          value={assignResponsible}
                          onChange={(e) => setAssignResponsible(e.target.value)}
                          data-testid={`select-assign-${k.code}`}
                        >
                          {STAFF_OPTIONS.map((staff) => (
                            <option key={staff} value={staff}>
                              {staff}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleQuickAssign(k.code)}
                          data-testid={`confirm-assign-${k.code}`}
                          className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 rounded text-xs font-medium"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setAssigningCode(null)}
                          className="border border-border px-2 py-1 rounded text-xs text-text-muted"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        {k.keyStatus === "Disponible" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickStatus(k, "Asignada")}
                              data-testid={`btn-asignar-${k.code}`}
                              className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-1 rounded text-xs font-medium"
                            >
                              Asignar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickStatus(k, "Mantenimiento")}
                              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1 rounded text-xs font-medium"
                            >
                              Mant.
                            </button>
                          </>
                        )}
                        {k.keyStatus === "Asignada" && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(k, "Disponible")}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded text-xs font-medium"
                          >
                            Devolver
                          </button>
                        )}
                        {k.keyStatus === "Mantenimiento" && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(k, "Disponible")}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded text-xs font-medium"
                          >
                            Habilitar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => router.push(`/unit/${k.code}`)}
                          className="bg-primary hover:bg-primary-hover text-white px-2.5 py-1 rounded text-xs font-medium"
                        >
                          Gestionar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(k.code)}
                          className="border border-border hover:bg-gray-100 text-text-muted px-2 py-1 rounded text-xs"
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredKeys.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-text-muted">
                    No hay llaves que coincidan con el filtro aplicado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
