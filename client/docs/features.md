# Flujos y Funcionalidades del Cliente

## 1. Autenticación y Autorización
- **Ingreso**: Inicio de sesión integrado con Firebase Auth (`Login.vue`).
- **Control de Acceso**: La navegación está protegida por `router-auth.js`. Ciertas vistas (como General y Usuarios) requieren permiso de tipo `admin` dentro de los claims personalizados de Firebase (`Claims.levelAccess`).

---

## 2. Registro Diario (`pages/dayRecord/`)
Es la pantalla operativa principal para el registro y gestión de documentos correlativos:
- **Filtros**: Permite buscar registros filtrando por rango de fechas, libro y estado.
- **Creación de Correlativos**: Diálogo (`CorrelativeDialog.vue`) que genera nuevos registros vinculando libro y preferencias del usuario.
- **Edición en Línea**: Uso de `q-popup-edit` para modificar campos (Procedencia, Responsable, Asunto) directamente sobre la tabla sin abrir formularios completos.
- **Flujo de Estado**:
  - Cambiar el estado a "confirmado" o "anulado" levanta un diálogo (`AddFileDialog.vue`) que exige adjuntar un archivo de respaldo.
  - La subida se realiza a Firebase Storage mediante el componente personalizado `QFirebaseUploader.js`.

---

## 3. Reportes (`pages/reports/`)
Módulo dedicado a la auditoría e impresión de registros:
- Búsqueda avanzada y paginación en servidor de registros mediante la integración del endpoint `/records` (`fetchRecord`).
- **Generación de Reportes**: Exporta un documento consolidado en formato `.docx` a través de `/records/report/docx`, descargable de forma directa mediante la URL firmada.

---

## 4. Configuración y Usuarios
- **General (`pages/general/`)**: Módulo de administración para definir parámetros del sistema (sólo accesible para administradores).
- **Usuarios (`pages/user/`)**: Gestión de cuentas de usuario, sus niveles de acceso y habilitación en la plataforma.
