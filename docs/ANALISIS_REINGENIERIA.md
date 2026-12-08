# Diagnóstico Inicial (Ingeniería Inversa) y Plan de Reingeniería – KeyTrackWeb

## 1. Diagnóstico del Estado Inicial (v1.0 – "Antes")

Mediante ingeniería inversa sobre el repositorio `KeyTrackWeb-Mantenimiento` (rama `main`, commit `3ab0677`), se identificó la siguiente estructura y acoplamientos críticos:

```text
KeyTrackWeb-Mantenimiento/
├── context/
│   └── AppContext.js          <-- Acoplamiento de datos estáticos (initialUnits, initialHistory) y estado volátil
├── pages/
│   ├── _app.jsx               <-- Importa ../components/VideoDemoModal (componente faltante)
│   ├── index.jsx              <-- Redirección a /login (HU-01)
│   ├── login.jsx              <-- Autenticación mock sin persistencia de sesión
│   ├── dashboard.jsx          <-- Importa Sidebar/MetricCard faltantes; métrica "14" hardcodeada
│   ├── history.jsx            <-- Exportación CSV con cadena estática fija (HU-04)
│   └── unit/[code].jsx        <-- cleaningStaff hardcodeado; validarAsignacion (HU-05) sin invocar en handleConfirm
├── styles/
│   └── globals.css            <-- Directiva @import "tailwindcss" incompatible con Tailwind CSS v3.4.0
├── HISTORIAS_DE_USUARIO.md
├── package.json               <-- Next.js 13.5.6, React 18.2.0 (sin TypeScript)
└── tailwind.config.js
```

### Hallazgos Técnicos de Deuda Técnica
1. **Acoplamiento de datos en memoria**: `context/AppContext.js` mezcla estado de interfaz (`useState`), reglas de negocio y datos semilla (`initialUnits`, `initialHistory`). Cualquier recarga (`F5`) destruye los cambios realizados.
2. **Ausencia de modelo de dominio tipado**: No existe `tsconfig.json` ni interfaces para propiedades/llaves, estados válidos o registros de auditoría.
3. **Dependencias rotas en build**: `pages/_app.jsx`, `pages/dashboard.jsx`, `pages/history.jsx` y `pages/unit/[code].jsx` referencian componentes en `components/` ausentes en el repositorio base, y `styles/globals.css` usa sintaxis Tailwind v4 sobre Tailwind v3.4.0.
4. **Reglas de negocio incompletas en UI**: En `pages/unit/[code].jsx`, `validarAsignacion` existe pero no bloquea `handleConfirm`; en `pages/history.jsx`, la exportación CSV no refleja los movimientos reales; en `pages/dashboard.jsx`, falta el flujo real de alta/cambio de estado/eliminación de llaves.

## 2. Plan de Reingeniería (IEEE SWEBOK v3.0, Cap. 5, Sec. 4)

| Fase | Objetivo | Artefactos |
| :--- | :--- | :--- |
| 1. Ingeniería Inversa | Mapear acoplamientos y estado inicial | `docs/ANALISIS_REINGENIERIA.md`, `evidencias_tarea6/01_arquitectura_antes.png` |
| 2. Capa de Dominio | Tipar entidades, estados y métricas | `tsconfig.json`, `src/types/keyTrack.ts` |
| 3. Capa de Servicios | Desacoplar persistencia `localStorage` (`keytrack_v2_data`), CRUD, auditoría y `resetDemoData()` | `src/services/keyStorageService.ts` |
| 4. Refactorización UI | Conectar vistas y componentes a `keyStorageService`, badge `v2.0 - Reingeniería` y botón `Restaurar Demo` | `components/*`, `context/AppContext.js`, `pages/*` |
| 5. Verificación y Evidencias | `npm run build`, pruebas E2E headless con recarga y generación de informe APA 7.0 | `evidencias_tarea6/*.png`, `tarea 6-Jhonny Avila.pdf` |
