# Arquitectura del Cliente

El cliente está estructurado como una aplicación **Single Page Application (SPA)** construida sobre **Quasar v2** y **Vue 3**.

## Arquitectura y Flujo de Datos

```mermaid
graph TD
    UI[Componentes Vue / Quasar] -->|Acciones| Store[Vuex Store: session]
    UI -->|Consultas locales| DB[Capa de Base de Datos: src/database]
    UI -->|Peticiones HTTP| API[Capa API: src/api]
    DB -->|Lectura / Escritura| Firestore[Firebase Firestore]
    API -->|Endpoints REST| Backend[Servidor Express / API]
    Store -->|Claims & Estado de Login| Router[Vue Router / Guard]
```

---

## Estructura de Directorios Principal

- **`src/boot/`**: Inicializadores del sistema.
  - `firebase.js`: Inicialización de Firebase SDK.
  - `router-auth.js`: Guard de navegación para validar autenticación y claims (permisos).
  - `customComponents.js`: Registro global de componentes comunes/extra.
  - `validators.js` y `util.js`: Extensiones del prototipo y utilidades.
- **`src/database/`**: Capa ORM/Wrapper sobre Firebase Firestore.
  - `Base.js`: Clase base abstracta que gestiona colecciones, consultas en caché y métodos CRUD (create, update, softRemove).
  - `Book.js`, `Record.js`, `User.js`, etc.: Subclases que mapean colecciones específicas de Firestore.
- **`src/store/`**: Estado global con Vuex.
  - `session.js`: Administra el estado de la sesión, claims (nivel de acceso) y datos del usuario conectado.
- **`src/api/`**: Módulo de peticiones HTTP.
  - `index.js`: Configura Axios interceptando peticiones para inyectar el token de Firebase en los headers. Define llamadas al backend para reportes y creación de registros.
- **`src/pages/`**: Páginas de la aplicación (Auth, DayRecord, Reports, General, User).
- **`src/components/`**: Componentes reutilizables, organizados bajo `custom/`.

---

## Capa de Base de Datos Local (`src/database/`)

La aplicación usa una abstracción personalizada para interactuar con Firestore:
- Los datos se consultan y guardan en memoria en la propiedad `collection` de cada base para búsquedas rápidas sincrónicas (`getByIdStored`).
- `Base.js` implementa soporte para eliminación lógica (`deletedAt`) y metadatos de auditoría como `createdAt`, `updatedAt` y `lastUserId`.
