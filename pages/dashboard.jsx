// pages/dashboard.jsx
import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Sidebar from "../components/Sidebar";
import MetricCard from "../components/MetricCard";
import { AppContext } from "../context/AppContext";

export default function Dashboard() {
  const { isAuthenticated, units, updateUnit, addHistoryEntry } = useContext(AppContext);
  const router = useRouter();
  const [filter, setFilter] = useState("Todas las propiedades");

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  const filteredUnits = units.filter((u) => {
    if (filter === "Todas las propiedades") return true;
    return u.cleanStatus === filter;
  });

  const handleGestionar = (code) => {
    router.push(`/unit/${code}`);
  };

  // Metrics (hard‑coded values, you could compute from state later)
  const metrics = [
    { title: "Check‑outs Hoy", value: "14" },
    { title: "Limpiezas Pendientes", value: units.filter((u) => u.cleanStatus === "Pendiente").length },
    { title: "Alertas de Lockbox", value: units.filter((u) => u.lockboxStatus.includes("Alerta")).length },
  ];

  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-60 flex-1 p-6">
        <nav className="text-text-muted mb-4">OPERACIONES / PROPIEDADES</nav>
        <h2 className="text-2xl font-semibold text-text mb-2">Panel de Control de Propiedades
            {/* HU-02: Mantenimiento Perfectivo - Control de alta de nuevas unidades */}      
           <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
  Inventario activo sincronizado (Módulo de expansión de unidades habilitado - HU-02).
           </div> 
       </h2>
        <p className="text-text-muted mb-6">Supervisa las limpiezas y el estado de las llaves de cada unidad.</p>

        {/* Filter */}
        <div className="mb-4 flex items-center gap-2">
          <label className="text-text font-medium">Filtrar por estado</label>
          <select
            className="border border-border rounded px-2 py-1"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>Todas las propiedades</option>
            <option>Pendiente</option>
            <option>En progreso</option>
            <option>Completada</option>
          </select>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {metrics.map((m) => (
            <MetricCard key={m.title} title={m.title} value={m.value} />
          ))}
        </div>

        {/* Table */}
        <section>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-medium text-text">Estado de las unidades</h3>
            <span className="text-text-muted">{units.length} propiedades</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-border rounded">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-4 py-2 text-left text-text font-medium">Unidad</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Dirección</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Estado Limpieza</th>
                  <th className="px-4 py-2 text-left text-text font-medium">Estado Llave / Lockbox</th>
                  <th className="px-4 py-2 text-center text-text font-medium">Acción</th>
                </tr>
              </thead>
              <tbody>
                {filteredUnits.map((u) => (
                  <tr key={u.code} className="border-t border-border">
                    <td className="px-4 py-2">{u.code}</td>
                    <td className="px-4 py-2">{u.address}</td>
                    <td className="px-4 py-2">{u.cleanStatus}</td>
                    <td className="px-4 py-2">{u.lockboxStatus}</td>
                    <td className="px-4 py-2 text-center">
                      <button
                        className="bg-primary hover:bg-primary-hover text-white px-3 py-1 rounded"
                        onClick={() => handleGestionar(u.code)}
                      >
                        Gestionar
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUnits.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-text-muted">
                      No hay unidades que coincidan con el filtro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
