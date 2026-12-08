// pages/login.tsx
import { FormEvent, useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { AppContext } from "../context/AppContext";
import { APP_VERSION_LABEL } from "../src/services/keyStorageService";

export default function Login() {
  const router = useRouter();
  const { login, isAuthenticated, isHydrated } = useContext(AppContext);
  const [email, setEmail] = useState("operaciones@keytrack.com");
  const [password, setPassword] = useState("demo1234");

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isHydrated, isAuthenticated, router]);

  if (!isHydrated || isAuthenticated) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    login(email);
    router.push("/dashboard");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white border border-border p-8 rounded-lg w-full max-w-md shadow-md">
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-white font-bold">
              KT
            </div>
            <h1 className="ml-2.5 text-2xl font-bold text-text">KeyTrack Web</h1>
          </div>
          <span className="mt-2 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {APP_VERSION_LABEL}
          </span>
        </div>

        <p className="text-center text-text-muted text-sm mb-6">
          Gestión persistente de llaves, lockbox y auditoría operativa
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1" htmlFor="email">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary-hover text-white py-2.5 rounded-md font-medium transition-colors"
          >
            Ingresar al Panel
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              if (window.openVideoDemo) window.openVideoDemo();
            }}
            className="text-sm text-primary hover:underline"
          >
            Ver información de versión
          </button>
        </div>
      </div>
    </div>
  );
}
