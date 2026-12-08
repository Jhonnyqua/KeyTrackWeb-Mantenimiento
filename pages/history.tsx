// pages/history.tsx
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "../components/Sidebar";
import { AppContext } from "../context/AppContext";
import { APP_VERSION_LABEL } from "../src/services/keyStorageService";
import { AuditAction } from "../src/types/keyTrack";

const ACTION_BADGE: Record<AuditAction, string> = {
  REGISTRO: "bg-blue-50 text-blue-700 border-blue-200",
  ASIGNACION: "bg-amber-50 text-amber-800 border-amber-200",
  DEVOLUCION: "bg-emerald-50 text-emerald-700 border-emerald-200",
  VERIFICACION: "bg-emerald-50 text-emerald-700 border-emerald-200",
  MANTENIMIENTO: "bg-red-50 text-red-700 border-red-200",
  ELIMINACION: "bg-gray-100 text-gray-700 border-gray-300",
  RESET_DEMO: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function History() {
  const { isHydrated, isAuthenticated, auditLogs, exportAuditCsv } = useContext(AppContext);
  const router = useRouter();
  const [searchCode, setSearchCode] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  if (!isHydrated || !isAuthenticated) return null;

  const filtered = auditLogs.filter((h) => {
    const matchesCode = searchCode
      ? h.unitCode.toLowerCase().includes(searchCode.toLowerCase()) ||
        h.operator.toLowerCase().includes(searchCode.toLowerCase())
      : true;
    const entryDate = h.datetime.split(" ")[0];
    if (dateRange.from && entryDate < dateRange.from) return false;
    if (dateRange.to && entryDate > dateRange.to) return false;
    return matchesCode;
  });

  const handleExportCsv = () => {
    const csv = exportAuditCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "auditoria_keytrack_v2.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 flex-1 p-6 max-w-7xl">
        <nav className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-1">
          OPERACIONES / AUDITORÍA AUTOMÁTICA
        </nav>
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-2xl font-bold text-text">Historial y Auditoría de Movimientos</h2>
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {APP_VERSION_LABEL}
          </span>
        </div>
        <p className="text-sm text-text-muted mb-6">
          Registro automático e inmutable en <code>localStorage</code> de cada alta, asignación, devolución, mantenimiento y eliminación.
        </p>

        {/* Filters */}
        <div className="bg-white border border-border rounded-md p-4 mb-4 shadow-sm grid md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">
              Buscar por unidad u operador
            </label>
            <input
              type="text"
              placeholder="Ej. APT-105 o Laura"
              className="w-full px-3 py-1.5 text-sm border border-border rounded-md"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">
              Rango de fechas
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                className="w-full px-2.5 py-1.5 text-sm border border-border rounded-md"
                value={dateRange.from}
                onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
              />
              <input
                type="date"
                className="w-full px-2.5 py-1.5 text-sm border border-border rounded-md"
                value={dateRange.to}
                onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover transition-colors"
            >
              Exportar Auditoría CSV
            </button>
          </div>
        </div>

        {/* Table */}
        <section>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-base font-semibold text-text">Registro de movimientos</h3>
            <span className="text-xs text-text-muted">
              Más recientes primero · {filtered.length} registros
            </span>
          </div>
          <div className="bg-white border border-border rounded-md overflow-hidden shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-secondary border-b border-border">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Fecha / Hora</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Unidad</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Acción</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Responsable</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Movimiento de Llave</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-text">Estado / Tiempo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((h) => (
                  <tr key={h.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 whitespace-nowrap text-text-muted">{h.datetime}</td>
                    <td className="px-4 py-2.5 font-semibold text-text">{h.unitCode}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full border ${
                          ACTION_BADGE[h.action]
                        }`}
                      >
                        {h.action}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-text">{h.operator}</td>
                    <td className="px-4 py-2.5 text-text">{h.movement}</td>
                    <td className="px-4 py-2.5 text-text-muted">{h.cleaningTime}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-text-muted">
                      No se encontraron registros de auditoría.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="mt-4 text-sm text-primary hover:underline font-medium"
        >
          ← Volver al Dashboard
        </button>
      </main>
    </div>
  );
}
