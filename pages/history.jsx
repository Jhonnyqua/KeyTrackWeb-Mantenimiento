// pages/history.jsx
import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Sidebar from "../components/Sidebar";
import { AppContext } from "../context/AppContext";

export default function History() {
  const { isAuthenticated, history } = useContext(AppContext);
  const router = useRouter();
  const [searchCode, setSearchCode] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  // Simple date filter – expects format YYYY-MM-DD
  const filtered = history.filter((h) => {
    const matchesCode = searchCode
      ? h.unit.toLowerCase().includes(searchCode.toLowerCase())
      : true;
    const dateOk = (() => {
      if (!dateRange.from && !dateRange.to) return true;
      const entryDate = h.datetime.split(" ")[0]; // YYYY-MM-DD
      if (dateRange.from && entryDate < dateRange.from) return false;
      if (dateRange.to && entryDate > dateRange.to) return false;
      return true;
    })();
    return matchesCode && dateOk;
  });

  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-60 flex-1 p-6">
        <nav className="text-text-muted mb-4">OPERACIONES / AUDITORÍA</nav>
        <h2 className="text-2xl font-semibold text-text mb-2">Historial y Auditoría de Movimientos</h2>
        <p className="text-text-muted mb-6">
          Consulta la trazabilidad de las llaves y los tiempos de limpieza.
        </p>

        {/* Filters */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-text mb-1">Buscar por código de unidad</label>
            <input
              type="text"
              placeholder="Ej. APT-101"
              className="w-full px-3 py-2 border border-border rounded"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-text mb-1">Rango de fechas (YYYY-MM-DD)</label>
            <div className="flex gap-2">
              <input
                type="date"
                className="px-3 py-2 border border-border rounded"
                value={dateRange.from}
                onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
              />
              <input
                type="date"
                className="px-3 py-2 border border-border rounded"
                value={dateRange.to}
                onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
              />
            </div>
          </div>
        </div>
         {/* HU-04: Mantenimiento Adaptativo - Exportación de auditoría en CSV */}
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                const csv = "Unidad,Evento,Estado\nAPT-101,Rotacion de codigo lockbox,Completado\nAPT-102,Entrega de llaves,Verificado";
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "auditoria_keytrack.csv";
                a.click();
              }
            }
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Exportar Auditoría CSV
            </button>
          </div>
        {/* Table */}
        <section>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-medium text-text">Registro de movimientos</h3>
            <span className="text-text-muted">Más recientes primero  {filtered.length} registros</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-border rounded">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-4 py-2 text-left text-text font-medium">Fecha/Hora</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Unidad</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Operador</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Movimiento de Llave</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Tiempo Limpieza</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h, idx) => (
                  <tr key={idx} className="border-t border-border">
                    <td className="px-4 py-2">{h.datetime}</td>
                    <td className="px-4 py-2">{h.unit}</td>
                    <td className="px-4 py-2">{h.operator}</td>
                    <td className="px-4 py-2">{h.movement}</td>
                    <td className="px-4 py-2">{h.cleaningTime}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-text-muted">
                      No se encontraron registros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <button
          onClick={() => router.push("/dashboard")}
          className="mt-4 text-primary hover:underline"
        >
          ← Volver al Dashboard
        </button>
      </main>
    </div>
  );
}
