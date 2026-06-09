# Guía de Desarrollo y Configuración

## Scripts de package.json

- `npm run start` / `yarn start`: Levanta el servidor de desarrollo local de Quasar (`quasar dev`).
- `npm run lint`: Ejecuta ESLint sobre archivos `.js` y `.vue` para asegurar el cumplimiento de estilos.
- `npm run format`: Ejecuta Prettier para dar formato uniforme a todo el código.

---

## Variables de Entorno

El archivo `.env` en la raíz de `client/` debe contener las siguientes variables necesarias para conectar con Firebase y el backend:

```env
API_URL=http://localhost:3000/api
FIREBASE_API_KEY=your_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

---

## Componentes Registrados Globalmente (`boot/customComponents.js`)

Se integran y registran globalmente los siguientes elementos para simplificar el desarrollo de vistas:

### Componentes de `quasar-extra-components`
- **`TextField`**: Input estilizado de texto.
- **`Select`**: Dropdowns unificados.
- **`Table`**: Tablas de datos pre-configuradas.
- **`DatePicker`**: Selector de fechas.
- **`Dialog`**, **`Banner`**, **`ScrollArea`**: Componentes auxiliares de maquetación.

### Componentes Personalizados
- **`Autocomplete`**: Input con autocompletado en base a colecciones dinámicas (ej: orígenes, responsables).
- **`ButtonConfirm`**: Botón de confirmación segura.
- **`QFirebaseUploader`**: Componente adaptado para subir archivos directamente a Firebase Storage.

---

## Buenas Prácticas y Patrones Comunes

1. **Validación de Datos con Joi**: 
   Antes de enviar peticiones de creación o generación de reportes, define un esquema Joi para validar los datos en el frontend.
   ```javascript
   const schema = Joi.object({
     bookId: Joi.string().required(),
     startDate: Joi.date().required(),
     endDate: Joi.date().required(),
   });
   ```
2. **Uso de Base de Datos local**:
   Al interactuar con colecciones que rara vez cambian o que necesitan pre-carga (ej. libros, orígenes), usa la colección almacenada en caché llamando a:
   ```javascript
   originDB.collectionToArray()
   ```
   Evita realizar llamadas redundantes a Firestore.
