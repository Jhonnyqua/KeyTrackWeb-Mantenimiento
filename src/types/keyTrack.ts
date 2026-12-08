// src/types/keyTrack.ts

/**
 * Estados operativos permitidos para una llave de propiedad.
 */
export type KeyStatus = "Disponible" | "Asignada" | "Mantenimiento";

/**
 * Estados de limpieza asociados a la unidad.
 */
export type CleanStatus = "Pendiente" | "En progreso" | "Completada";

/**
 * Tipos de acción registrados automáticamente en la auditoría.
 */
export type AuditAction =
  | "REGISTRO"
  | "ASIGNACION"
  | "DEVOLUCION"
  | "MANTENIMIENTO"
  | "VERIFICACION"
  | "ELIMINACION"
  | "RESET_DEMO";

/**
 * Entidad principal del dominio: llave y control de lockbox de una propiedad.
 */
export interface PropertyKey {
  id: string;
  code: string;
  address: string;
  keyLabel: string;
  lockboxCode: string;
  keyStatus: KeyStatus;
  cleanStatus: CleanStatus;
  lockboxStatus: string;
  assignedTo?: string;
  hasAlert?: boolean;
  updatedAt: string;
}

/**
 * Registro inmutable de trazabilidad y auditoría de movimientos.
 */
export interface KeyAuditLog {
  id: string;
  datetime: string;
  unitCode: string;
  operator: string;
  action: AuditAction;
  movement: string;
  previousStatus?: KeyStatus;
  newStatus?: KeyStatus;
  cleaningTime: string;
}

/**
 * Métricas agregadas calculadas dinámicamente desde el almacenamiento persistente.
 */
export interface KeyTrackMetrics {
  totalKeys: number;
  availableKeys: number;
  assignedKeys: number;
  maintenanceKeys: number;
  pendingCleanings: number;
  lockboxAlerts: number;
  totalAuditLogs: number;
}

/**
 * Estructura raíz persistida en localStorage bajo `keytrack_v2_data`.
 */
export interface KeyTrackStore {
  version: string;
  keys: PropertyKey[];
  auditLogs: KeyAuditLog[];
  lastUpdated: string;
}

/**
 * Carga útil para registrar una nueva llave/propiedad.
 */
export interface CreatePropertyKeyInput {
  code: string;
  address: string;
  keyLabel?: string;
  lockboxCode?: string;
  keyStatus?: KeyStatus;
  cleanStatus?: CleanStatus;
  assignedTo?: string;
}

/**
 * Opciones para transicionar el estado de una llave.
 */
export interface ChangeKeyStatusOptions {
  responsible?: string;
  cleanStatus?: CleanStatus;
  lockboxCode?: string;
  operator?: string;
  cleaningTime?: string;
  note?: string;
}

/**
 * Resultado estándar de las operaciones de servicio con validación de reglas de negocio.
 */
export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
