// context/AppContext.tsx
import React, { createContext, useCallback, useEffect, useState } from "react";
import { keyStorageService, STORAGE_KEY } from "../src/services/keyStorageService";
import {
  ChangeKeyStatusOptions,
  CreatePropertyKeyInput,
  KeyAuditLog,
  KeyStatus,
  KeyTrackMetrics,
  PropertyKey,
  ServiceResult,
} from "../src/types/keyTrack";

const SESSION_KEY = "keytrack_v2_session";

interface StoredSession {
  isAuthenticated: boolean;
  userEmail: string;
}

export interface AppContextValue {
  isHydrated: boolean;
  isAuthenticated: boolean;
  userEmail: string;
  login: (email: string) => void;
  logout: () => void;
  keys: PropertyKey[];
  auditLogs: KeyAuditLog[];
  metrics: KeyTrackMetrics;
  refreshFromStorage: () => void;
  registerKey: (input: CreatePropertyKeyInput) => ServiceResult<PropertyKey>;
  changeKeyStatus: (
    code: string,
    nextStatus: KeyStatus,
    options?: ChangeKeyStatusOptions
  ) => ServiceResult<PropertyKey>;
  completeUnitInspection: (
    code: string,
    params: {
      responsible: string;
      newLockboxCode?: string;
      checks: { clean: boolean; key: boolean; verify: boolean };
    }
  ) => ServiceResult<PropertyKey>;
  deleteKey: (code: string) => ServiceResult<void>;
  resetDemoData: () => void;
  exportAuditCsv: () => string;
}

const emptyMetrics: KeyTrackMetrics = {
  totalKeys: 0,
  availableKeys: 0,
  assignedKeys: 0,
  maintenanceKeys: 0,
  pendingCleanings: 0,
  lockboxAlerts: 0,
  totalAuditLogs: 0,
};

export const AppContext = createContext<AppContextValue>({
  isHydrated: false,
  isAuthenticated: false,
  userEmail: "",
  login: () => {},
  logout: () => {},
  keys: [],
  auditLogs: [],
  metrics: emptyMetrics,
  refreshFromStorage: () => {},
  registerKey: () => ({ ok: false, error: "Contexto no inicializado" }),
  changeKeyStatus: () => ({ ok: false, error: "Contexto no inicializado" }),
  completeUnitInspection: () => ({ ok: false, error: "Contexto no inicializado" }),
  deleteKey: () => ({ ok: false, error: "Contexto no inicializado" }),
  resetDemoData: () => {},
  exportAuditCsv: () => "",
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [keys, setKeys] = useState<PropertyKey[]>([]);
  const [auditLogs, setAuditLogs] = useState<KeyAuditLog[]>([]);
  const [metrics, setMetrics] = useState<KeyTrackMetrics>(emptyMetrics);

  const syncStateFromService = useCallback(() => {
    const store = keyStorageService.getStore();
    setKeys(store.keys);
    setAuditLogs(store.auditLogs);
    setMetrics(keyStorageService.getMetrics());
  }, []);

  useEffect(() => {
    try {
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const parsed = JSON.parse(rawSession) as Partial<StoredSession>;
        if (parsed.isAuthenticated && parsed.userEmail) {
          setIsAuthenticated(true);
          setUserEmail(parsed.userEmail);
        }
      }
    } catch {
      // Ignore malformed session entry
    }

    syncStateFromService();
    setIsHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        syncStateFromService();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [syncStateFromService]);

  const login = useCallback((email: string) => {
    const cleanEmail = email.trim();
    setUserEmail(cleanEmail);
    setIsAuthenticated(true);
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ isAuthenticated: true, userEmail: cleanEmail })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const logout = useCallback(() => {
    setUserEmail("");
    setIsAuthenticated(false);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const registerKey = useCallback(
    (input: CreatePropertyKeyInput) => {
      const result = keyStorageService.registerKey(input, userEmail || "Coordinador Operaciones");
      if (result.ok) {
        syncStateFromService();
      }
      return result;
    },
    [syncStateFromService, userEmail]
  );

  const changeKeyStatus = useCallback(
    (code: string, nextStatus: KeyStatus, options: ChangeKeyStatusOptions = {}) => {
      const result = keyStorageService.changeKeyStatus(code, nextStatus, {
        ...options,
        operator: options.operator || userEmail || options.responsible || "Coordinador Operaciones",
      });
      if (result.ok) {
        syncStateFromService();
      }
      return result;
    },
    [syncStateFromService, userEmail]
  );

  const completeUnitInspection = useCallback(
    (
      code: string,
      params: {
        responsible: string;
        newLockboxCode?: string;
        checks: { clean: boolean; key: boolean; verify: boolean };
      }
    ) => {
      const result = keyStorageService.completeUnitInspection(code, {
        ...params,
        operator: params.responsible || userEmail,
      });
      if (result.ok) {
        syncStateFromService();
      }
      return result;
    },
    [syncStateFromService, userEmail]
  );

  const deleteKey = useCallback(
    (code: string) => {
      const result = keyStorageService.deleteKey(code, userEmail || "Coordinador Operaciones");
      if (result.ok) {
        syncStateFromService();
      }
      return result;
    },
    [syncStateFromService, userEmail]
  );

  const resetDemoData = useCallback(() => {
    keyStorageService.resetDemoData();
    syncStateFromService();
  }, [syncStateFromService]);

  const exportAuditCsv = useCallback(() => {
    return keyStorageService.exportAuditCsv();
  }, []);

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        isAuthenticated,
        userEmail,
        login,
        logout,
        keys,
        auditLogs,
        metrics,
        refreshFromStorage: syncStateFromService,
        registerKey,
        changeKeyStatus,
        completeUnitInspection,
        deleteKey,
        resetDemoData,
        exportAuditCsv,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
