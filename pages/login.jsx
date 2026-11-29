// pages/login.jsx
import { useState, useContext, useEffect } from "react";
import { useRouter } from "next/router";
import { AppContext } from "../context/AppContext";

export default function Login() {
  const router = useRouter();
  const { login, isAuthenticated } = useContext(AppContext);
  const [email, setEmail] = useState("operaciones@keytrack.com");
  const [password, setPassword] = useState("");

  // If already logged, go to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simple auth mock – any password accepted
    login(email);
    router.push("/dashboard");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="bg-secondary p-8 rounded w-96 shadow-lg">
        <div className="flex items-center justify-center mb-6">
          <div className="w-10 h-10 bg-primary rounded flex items-center justify-center text-white font-bold">
            X
          </div>
          <h1 className="ml-2 text-2xl font-semibold text-text">KeyTrack Web</h1>
        </div>
        <p className="text-center text-text-muted mb-4">Gestión de llaves y operaciones</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-text mb-1" htmlFor="email">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-text mb-1" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="text-right">
            <a href="#" className="text-primary hover:underline text-sm">
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary-hover text-white py-2 rounded font-medium"
          >
            Ingresar al Panel
          </button>
        </form>
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              // @ts-ignore
              if (window.openVideoDemo) window.openVideoDemo();
            }}
            className="text-primary hover:underline"
          >
            Ver Video Demostración
          </button>
        </div>
      </div>
    </div>
  );
}
