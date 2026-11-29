# Historias de Usuario – Mantenimiento de KeyTrack Web

Este documento define las cinco (5) historias de usuario planificadas para el mantenimiento evolutivo, correctivo, adaptativo y preventivo de la plataforma **KeyTrack Web**.

| ID | Historia de Usuario | Tipo de Mantenimiento | Criterios de Aceptación | Rama Asignada |
| :--- | :--- | :--- | :--- | :--- |
| **HU-01** | **Como** coordinador operativo, **quiero** que la ruta raíz (`/`) redirija automáticamente al inicio de sesión, **para** evitar errores 404 al abrir el dominio principal. | Correctivo | Al acceder a `/` se ejecuta redirección inmediata hacia `/login`. | `feature/hu01-redireccion-raiz` |
| **HU-02** | **Como** administrador de propiedades, **quiero** registrar nuevas unidades desde el Dashboard, **para** ampliar el inventario sin modificar el código fuente. | Perfectivo (Evolutivo) | Existe un formulario rápido en el Dashboard que añade una unidad al estado global. | `feature/hu02-agregar-propiedad` |
| **HU-03** | **Como** supervisor de limpieza, **quiero** visualizar etiquetas de color según el estado de cada llave, **para** identificar incidencias de lockbox rápidamente. | Perfectivo (UI/UX) | La tabla principal muestra *badges* en verde, amarillo o rojo según el estado de la llave. | `feature/hu03-badges-estado-llave` |
| **HU-04** | **Como** auditor operativo, **quiero** descargar el historial de movimientos en formato CSV, **para** respaldar las auditorías externas. | Adaptativo | El módulo de Historial cuenta con un botón "Exportar CSV" que descarga el reporte. | `feature/hu04-exportar-historial-csv` |
| **HU-05** | **Como** desarrollador, **quiero** validar que no se confirme una gestión sin asignar responsable de limpieza, **para** prevenir registros incompletos. | Preventivo | El sistema muestra una alerta y bloquea el envío si el campo responsable está vacío. | `feature/hu05-validacion-asignacion` |