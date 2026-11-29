// context/AppContext.js
import React, { createContext, useState } from "react";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // ---------- Authentication ----------
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  // ---------- Units (propiedades) ----------
  const initialUnits = [
    {
      code: "APT-101",
      address: "C. Mayor 24, 1.º A",
      cleanStatus: "Pendiente",
      lockboxStatus: "Llave en lockbox",
    },
    {
      code: "APT-102",
      address: "C. Mayor 24, 2.º B",
      cleanStatus: "En progreso",
      lockboxStatus: "Llave retirada",
    },
    {
      code: "APT-103",
      address: "Av. del Sol 18, 3.º A",
      cleanStatus: "Completada",
      lockboxStatus: "Llave devuelta",
    },
    {
      code: "APT-104",
      address: "C. Luna 7, bajo B",
      cleanStatus: "Pendiente",
      lockboxStatus: "Alerta: sin confirmar",
    },
  ];
  const [units, setUnits] = useState(initialUnits);

  // ---------- History (auditoría) ----------
  const initialHistory = [
    {
      datetime: "2026-11-13 13:45",
      unit: "APT-103",
      operator: "Laura Méndez",
      movement: "Llave devuelta al lockbox",
      cleaningTime: "1 h 15 min",
    },
    {
      datetime: "2026-11-13 12:30",
      unit: "APT-103",
      operator: "Laura Méndez",
      movement: "Llave retirada del lockbox",
      cleaningTime: "En inicio",
    },
    {
      datetime: "2026-11-13 12:10",
      unit: "APT-102",
      operator: "Carlos Ruiz",
      movement: "Llave retirada del lockbox",
      cleaningTime: "En progreso",
    },
    {
      datetime: "2026-11-12 15:20",
      unit: "APT-104",
      operator: "Ana López",
      movement: "Llave devuelta al lockbox",
      cleaningTime: "1 h 30 min",
    },
    {
      datetime: "2026-11-12 14:05",
      unit: "APT-101",
      operator: "Marta García",
      movement: "Llave devuelta al lockbox",
      cleaningTime: "55 min",
    },
  ];
  const [history, setHistory] = useState(initialHistory);

  // ---------- Helpers ----------
  const login = (email) => {
    setUserEmail(email);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setUserEmail("");
    setIsAuthenticated(false);
  };

  const updateUnit = (code, updates) => {
    setUnits((prev) =>
      prev.map((u) => (u.code === code ? { ...u, ...updates } : u))
    );
  };

  const addHistoryEntry = (entry) => {
    setHistory((prev) => [entry, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        userEmail,
        login,
        logout,
        units,
        setUnits,
        updateUnit,
        history,
        addHistoryEntry,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
