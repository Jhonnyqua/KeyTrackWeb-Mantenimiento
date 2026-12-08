// components/Sidebar.tsx
import Link from "next/link";
import { useRouter } from "next/router";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { APP_VERSION_LABEL } from "../src/services/keyStorageService";

export default function Sidebar() {
  const router = useRouter();
  const { isAuthenticated, userEmail, logout, resetDemoData } = useContext(AppContext);

  const sections = [
    { name: "Panel de Propiedades", href: "/dashboard" },
    { name: "Historial y Auditoría", href: "/history" },
  ];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleResetDemo = () => {
    resetDemoData();
  };

  return (
    <aside className="w-64 bg-white border-r border-border h-screen fixed left-0 top-0 flex flex-col p-4 z-20">
      <div className="flex items-center mb-2">
        <div className="w-9 h-9 bg-primary rounded-md flex items-center justify-center text-white font-bold text-sm">
          KT
        </div>
        <div className="ml-2.5">
          <h1 className="text-lg font-bold text-text leading-tight">KeyTrack Web</h1>
          <span
            data-testid="version-badge"
            className="inline-block mt-0.5 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200"
          >
            {APP_VERSION_LABEL}
          </span>
        </div>
      </div>

      <p className="text-text-muted text-xs font-semibold tracking-wider mt-5 mb-2 px-2">
        OPERACIONES
      </p>
      <nav className="flex-1 space-y-1.5">
        {sections.map((s) => {
          const active = router.pathname === s.href;
          return (
            <Link
              key={s.href}
              href={s.href}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-white"
                  : "text-text hover:bg-secondary"
              }`}
            >
              {s.name}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-border space-y-2">
        {userEmail && (
          <p className="text-xs text-text-muted truncate px-1" title={userEmail}>
            Sesión: {userEmail}
          </p>
        )}
        <button
          type="button"
          onClick={handleResetDemo}
          data-testid="btn-restaurar-demo-sidebar"
          className="w-full px-3 py-1.5 text-xs font-medium text-text-muted bg-secondary hover:bg-gray-200 border border-border rounded-md transition-colors"
        >
          Restaurar Demo
        </button>
        {isAuthenticated && (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-md transition-colors"
          >
            Cerrar sesión
          </button>
        )}
      </div>
    </aside>
  );
}
