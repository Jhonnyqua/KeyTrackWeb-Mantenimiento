// src/services/keyStorageService.ts
import {
  AuditAction,
  ChangeKeyStatusOptions,
  CleanStatus,
  CreatePropertyKeyInput,
  KeyAuditLog,
  KeyStatus,
  KeyTrackMetrics,
  KeyTrackStore,
  PropertyKey,
  ServiceResult,
} from "../types/keyTrack";

export const STORAGE_KEY = "keytrack_v2_data";
export const APP_VERSION_LABEL = "v2.0 - Reingeniería";

function formatNow(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildSeedStore(): KeyTrackStore {
  const seedKeys: PropertyKey[] = [
    {
      id: "key-apt-101",
      code: "APT-101",
      address: "C. Mayor 24, 1.º A",
      keyLabel: "Juego Principal + Lockbox LB-101",
      lockboxCode: "#4821",
      keyStatus: "Disponible",
      cleanStatus: "Pendiente",
      lockboxStatus: "Llave en lockbox",
      hasAlert: false,
      updatedAt: "2026-12-01 09:00",
    },
    {
      id: "key-apt-102",
      code: "APT-102",
      address: "C. Mayor 24, 2.º B",
      keyLabel: "Juego Principal + Lockbox LB-102",
      lockboxCode: "#7390",
      keyStatus: "Asignada",
      cleanStatus: "En progreso",
      lockboxStatus: "Llave retirada (Carlos Ruiz)",
      assignedTo: "Carlos Ruiz",
      hasAlert: false,
      updatedAt: "2026-12-01 10:15",
    },
    {
      id: "key-apt-103",
      code: "APT-103",
      address: "Av. del Sol 18, 3.º A",
      keyLabel: "Juego Principal + Copia Segura",
      lockboxCode: "#1954",
      keyStatus: "Disponible",
      cleanStatus: "Completada",
      lockboxStatus: "Llave devuelta y verificada",
      hasAlert: false,
      updatedAt: "2026-12-01 11:30",
    },
    {
      id: "key-apt-104",
      code: "APT-104",
      address: "C. Luna 7, bajo B",
      keyLabel: "Llave Maestra + Lockbox LB-104",
      lockboxCode: "#6042",
      keyStatus: "Mantenimiento",
      cleanStatus: "Pendiente",
      lockboxStatus: "Alerta: revisión de cerradura",
      assignedTo: "Soporte Técnico",
      hasAlert: true,
      updatedAt: "2026-12-01 12:00",
    },
  ];

  const seedAuditLogs: KeyAuditLog[] = [
    {
      id: "log-seed-1",
      datetime: "2026-12-01 12:00",
      unitCode: "APT-104",
      operator: "Coordinador Operaciones",
      action: "MANTENIMIENTO",
      movement: "Llave enviada a mantenimiento por alerta de cerradura",
      previousStatus: "Disponible",
      newStatus: "Mantenimiento",
      cleaningTime: "Pendiente",
    },
    {
      id: "log-seed-2",
      datetime: "2026-12-01 11:30",
      unitCode: "APT-103",
      operator: "Laura Méndez",
      action: "DEVOLUCION",
      movement: "Llave devuelta al lockbox y código #1954 verificado",
      previousStatus: "Asignada",
      newStatus: "Disponible",
      cleaningTime: "1 h 15 min",
    },
    {
      id: "log-seed-3",
      datetime: "2026-12-01 10:15",
      unitCode: "APT-102",
      operator: "Carlos Ruiz",
      action: "ASIGNACION",
      movement: "Llave asignada y retirada del lockbox por Carlos Ruiz",
      previousStatus: "Disponible",
      newStatus: "Asignada",
      cleaningTime: "En progreso",
    },
    {
      id: "log-seed-4",
      datetime: "2026-12-01 09:00",
      unitCode: "APT-101",
      operator: "Marta García",
      action: "REGISTRO",
      movement: "Unidad y juego de llaves inicializados en KeyTrack v2.0",
      newStatus: "Disponible",
      cleaningTime: "Pendiente",
    },
  ];

  return {
    version: "2.0",
    keys: seedKeys,
    auditLogs: seedAuditLogs,
    lastUpdated: formatNow(),
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isValidStore(candidate: unknown): candidate is KeyTrackStore {
  if (!candidate || typeof candidate !== "object") return false;
  const record = candidate as Partial<KeyTrackStore>;
  return Array.isArray(record.keys) && Array.isArray(record.auditLogs);
}

function readStore(): KeyTrackStore {
  if (!isBrowser()) {
    return buildSeedStore();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidStore(parsed)) {
      const seeded = buildSeedStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = buildSeedStore();
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    }
    return seeded;
  }
}

function writeStore(store: KeyTrackStore): KeyTrackStore {
  const nextStore: KeyTrackStore = {
    ...store,
    version: "2.0",
    lastUpdated: formatNow(),
  };
  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore));
  }
  return nextStore;
}

function createAuditEntry(params: {
  unitCode: string;
  operator: string;
  action: AuditAction;
  movement: string;
  previousStatus?: KeyStatus;
  newStatus?: KeyStatus;
  cleaningTime?: string;
}): KeyAuditLog {
  return {
    id: generateId("log"),
    datetime: formatNow(),
    unitCode: params.unitCode,
    operator: params.operator.trim() || "Operador Sistema",
    action: params.action,
    movement: params.movement,
    previousStatus: params.previousStatus,
    newStatus: params.newStatus,
    cleaningTime: params.cleaningTime ?? "-",
  };
}

function normalizeUnitCode(code: string): string {
  return code.trim().toUpperCase();
}

function resolveLockboxStatus(status: KeyStatus, responsible?: string, lockboxCode?: string): string {
  if (status === "Asignada") {
    return `Llave retirada (${responsible || "Asignada"})`;
  }
  if (status === "Mantenimiento") {
    return "Alerta: en mantenimiento técnico";
  }
  return lockboxCode ? `Llave en lockbox (${lockboxCode})` : "Llave en lockbox";
}

export const keyStorageService = {
  getStore(): KeyTrackStore {
    return readStore();
  },

  getAllKeys(): PropertyKey[] {
    return readStore().keys;
  },

  getKeyByCode(code: string): PropertyKey | undefined {
    const normalized = normalizeUnitCode(code);
    return readStore().keys.find((k) => k.code.toUpperCase() === normalized);
  },

  getAuditLogs(): KeyAuditLog[] {
    return readStore().auditLogs;
  },

  getMetrics(): KeyTrackMetrics {
    const { keys, auditLogs } = readStore();
    return {
      totalKeys: keys.length,
      availableKeys: keys.filter((k) => k.keyStatus === "Disponible").length,
      assignedKeys: keys.filter((k) => k.keyStatus === "Asignada").length,
      maintenanceKeys: keys.filter((k) => k.keyStatus === "Mantenimiento").length,
      pendingCleanings: keys.filter((k) => k.cleanStatus === "Pendiente").length,
      lockboxAlerts: keys.filter((k) => k.hasAlert || k.keyStatus === "Mantenimiento").length,
      totalAuditLogs: auditLogs.length,
    };
  },

  registerKey(input: CreatePropertyKeyInput, operator = "Coordinador Operaciones"): ServiceResult<PropertyKey> {
    const code = normalizeUnitCode(input.code || "");
    const address = (input.address || "").trim();

    if (!code || code.length < 3) {
      return { ok: false, error: "El código de unidad/llave debe tener al menos 3 caracteres (ej. APT-105)." };
    }
    if (!address) {
      return { ok: false, error: "La dirección de la propiedad es obligatoria." };
    }

    const store = readStore();
    if (store.keys.some((k) => k.code.toUpperCase() === code)) {
      return { ok: false, error: `Ya existe una llave registrada para la unidad ${code}.` };
    }

    const status: KeyStatus = input.keyStatus ?? "Disponible";
    const responsible = input.assignedTo?.trim();
    if (status === "Asignada" && !responsible) {
      return { ok: false, error: "Debe indicar un responsable para registrar una llave en estado Asignada." };
    }

    const lockboxCode =
      (input.lockboxCode || "").trim() || `#${Math.floor(1000 + Math.random() * 9000)}`;
    const now = formatNow();

    const newKey: PropertyKey = {
      id: generateId("key"),
      code,
      address,
      keyLabel: (input.keyLabel || "").trim() || `Juego Principal + Lockbox`,
      lockboxCode: lockboxCode.startsWith("#") ? lockboxCode : `#${lockboxCode}`,
      keyStatus: status,
      cleanStatus: input.cleanStatus ?? "Pendiente",
      lockboxStatus: resolveLockboxStatus(status, responsible, lockboxCode),
      assignedTo: status === "Asignada" ? responsible : undefined,
      hasAlert: status === "Mantenimiento",
      updatedAt: now,
    };

    const audit = createAuditEntry({
      unitCode: code,
      operator: responsible || operator,
      action: "REGISTRO",
      movement: `Nueva llave registrada (${newKey.keyLabel}, lockbox ${newKey.lockboxCode})`,
      newStatus: status,
      cleaningTime: newKey.cleanStatus,
    });

    writeStore({
      ...store,
      keys: [newKey, ...store.keys],
      auditLogs: [audit, ...store.auditLogs],
    });

    return { ok: true, data: newKey };
  },

  changeKeyStatus(
    code: string,
    nextStatus: KeyStatus,
    options: ChangeKeyStatusOptions = {}
  ): ServiceResult<PropertyKey> {
    const normalized = normalizeUnitCode(code);
    const store = readStore();
    const index = store.keys.findIndex((k) => k.code.toUpperCase() === normalized);

    if (index === -1) {
      return { ok: false, error: `No se encontró la unidad ${normalized}.` };
    }

    const current = store.keys[index];
    const responsible = options.responsible?.trim();

    if (nextStatus === "Asignada" && !responsible) {
      return {
        ok: false,
        error: "Regla de negocio: debe asignar un responsable válido antes de entregar la llave.",
      };
    }

    const nextLockboxCode = options.lockboxCode?.trim() || current.lockboxCode;
    const nextCleanStatus: CleanStatus =
      options.cleanStatus ??
      (nextStatus === "Asignada"
        ? "En progreso"
        : nextStatus === "Disponible"
          ? "Completada"
          : current.cleanStatus);

    const updatedKey: PropertyKey = {
      ...current,
      keyStatus: nextStatus,
      cleanStatus: nextCleanStatus,
      lockboxCode: nextLockboxCode,
      assignedTo: nextStatus === "Asignada" ? responsible : undefined,
      hasAlert: nextStatus === "Mantenimiento",
      lockboxStatus: resolveLockboxStatus(nextStatus, responsible, nextLockboxCode),
      updatedAt: formatNow(),
    };

    const actionMap: Record<KeyStatus, AuditAction> = {
      Disponible: "DEVOLUCION",
      Asignada: "ASIGNACION",
      Mantenimiento: "MANTENIMIENTO",
    };

    const defaultMovement =
      nextStatus === "Asignada"
        ? `Llave asignada a ${responsible} (lockbox ${nextLockboxCode})`
        : nextStatus === "Mantenimiento"
          ? `Llave pasada a mantenimiento técnico`
          : `Llave devuelta a estado Disponible en lockbox ${nextLockboxCode}`;

    const audit = createAuditEntry({
      unitCode: current.code,
      operator: options.operator || responsible || "Coordinador Operaciones",
      action: actionMap[nextStatus],
      movement: options.note || defaultMovement,
      previousStatus: current.keyStatus,
      newStatus: nextStatus,
      cleaningTime: options.cleaningTime || nextCleanStatus,
    });

    const nextKeys = [...store.keys];
    nextKeys[index] = updatedKey;

    writeStore({
      ...store,
      keys: nextKeys,
      auditLogs: [audit, ...store.auditLogs],
    });

    return { ok: true, data: updatedKey };
  },

  completeUnitInspection(
    code: string,
    params: {
      responsible: string;
      newLockboxCode?: string;
      operator?: string;
      checks: { clean: boolean; key: boolean; verify: boolean };
    }
  ): ServiceResult<PropertyKey> {
    if (!params.responsible || params.responsible.trim().length === 0) {
      return {
        ok: false,
        error: "Validación HU-05: debe seleccionar un responsable de limpieza antes de confirmar.",
      };
    }

    if (!params.checks.clean || !params.checks.key || !params.checks.verify) {
      return {
        ok: false,
        error: "Debe completar las 3 verificaciones operativas antes de confirmar la operación.",
      };
    }

    const codeLabel = params.newLockboxCode?.trim();
    return this.changeKeyStatus(code, "Disponible", {
      responsible: params.responsible,
      operator: params.operator || params.responsible,
      cleanStatus: "Completada",
      lockboxCode: codeLabel,
      cleaningTime: "Verificada",
      note: `Verificación completa por ${params.responsible}; lockbox ${codeLabel || "actual"} confirmado`,
    });
  },

  deleteKey(code: string, operator = "Coordinador Operaciones"): ServiceResult<void> {
    const normalized = normalizeUnitCode(code);
    const store = readStore();
    const target = store.keys.find((k) => k.code.toUpperCase() === normalized);

    if (!target) {
      return { ok: false, error: `No existe la unidad ${normalized}.` };
    }

    if (target.keyStatus === "Asignada") {
      return {
        ok: false,
        error: `No se puede eliminar ${target.code} mientras la llave esté Asignada a ${target.assignedTo || "un operador"}.`,
      };
    }

    const audit = createAuditEntry({
      unitCode: target.code,
      operator,
      action: "ELIMINACION",
      movement: `Llave y registro de propiedad ${target.code} eliminados del inventario`,
      previousStatus: target.keyStatus,
      cleaningTime: "-",
    });

    writeStore({
      ...store,
      keys: store.keys.filter((k) => k.code.toUpperCase() !== normalized),
      auditLogs: [audit, ...store.auditLogs],
    });

    return { ok: true };
  },

  resetDemoData(): KeyTrackStore {
    const seeded = buildSeedStore();
    return writeStore(seeded);
  },

  exportAuditCsv(): string {
    const logs = readStore().auditLogs;
    const escape = (val: string) => `"${(val || "").replace(/"/g, '""')}"`;
    const header = ["FechaHora", "Unidad", "Operador", "Accion", "Movimiento", "EstadoNuevo", "TiempoLimpieza"].join(",");
    const rows = logs.map((l) =>
      [
        escape(l.datetime),
        escape(l.unitCode),
        escape(l.operator),
        escape(l.action),
        escape(l.movement),
        escape(l.newStatus || "-"),
        escape(l.cleaningTime),
      ].join(",")
    );
    return [header, ...rows].join("\n");
  },
};
