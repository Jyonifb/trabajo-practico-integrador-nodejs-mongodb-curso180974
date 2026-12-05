# Biblioteca Digital API

API REST para administrar libros y usuarios, desarrollada con Node.js, Express, TypeScript, MongoDB y Mongoose.

## Requisitos previos

- Node.js 20 o superior
- npm
- MongoDB local o una instancia de MongoDB Atlas
- Git (opcional, para publicar el proyecto)

## Instalación

1. Clonar el repositorio o descargar el proyecto.
2. Instalar las dependencias:

   ```bash
   npm install
   ```

3. Crear el archivo `.env` a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

   En Windows PowerShell también se puede ejecutar:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Configurar las variables del archivo `.env`:

   - `PORT`: puerto del servidor.
   - `MONGODB_URI`: cadena de conexión a MongoDB.
   - `JWT_SECRET`: clave privada larga y aleatoria para firmar tokens.

5. Asegurarse de que MongoDB esté iniciado (si se usa una instalación local).

## Ejecución

Modo desarrollo:

```bash
npm run dev
```

La API queda disponible en `http://localhost:3000` (o en el puerto configurado).

## Estructura

```text
src/
├── config/
│   └── database.ts
├── controllers/
│   ├── auth.controller.ts
│   └── book.controller.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── models/
│   ├── Book.ts
│   └── User.ts
├── routes/
│   ├── auth.routes.ts
│   └── book.routes.ts
├── validators/
│   ├── auth.validator.ts
│   └── book.validator.ts
├── app.ts
└── server.ts
```

## Endpoints

Todas las respuestas usan JSON.

### Salud del servidor

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/health` | Público |

### Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/users/register` | Público | Registrar usuario |
| POST | `/api/users/login` | Público | Iniciar sesión |
| GET | `/api/users/` | JWT | Obtener todos los usuarios |
| GET | `/api/users/:id` | JWT | Obtener perfil |

Ejemplo de registro:

```json
{
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "password": "ClaveSegura123"
}
```

Ejemplo de inicio de sesión:

```json
{
  "email": "ana@example.com",
  "password": "ClaveSegura123"
}
```

La respuesta del login incluye un token JWT. En las rutas protegidas se debe enviar el encabezado:

```text
Authorization: Bearer TU_TOKEN
```

### Libros (todas las rutas requieren JWT)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/books` | Listar libros |
| GET | `/api/books/:id` | Obtener un libro |
| POST | `/api/books` | Crear un libro |
| PATCH | `/api/books/:id` | Modificar uno o más campos |
| DELETE | `/api/books/:id` | Eliminar un libro |
| GET | `/api/books/search` | Filtrar libros |

Ejemplo de body Post para crear un libro:

```json
{
  "title": "El principito",
  "author": "Antoine de Saint-Exupéry",
  "genre": "Fábula",
  "year": 1943,
}
```

## Validaciones y errores

- Los datos de entrada se validan con Zod.
- Mongoose aplica validaciones adicionales en el modelo.
- Los emails deben tener formato válido.
- Las contraseñas deben tener al menos 8 caracteres.
- Las contraseñas se almacenan mediante hash con bcryptjs; nunca se devuelve la contraseña.
- Se contemplan errores de validación (400), autenticación (401), recurso inexistente (404), conflictos (409) y errores internos (500).

## Prueba rápida con Postman o Bruno

1. Ejecutar la API.
2. Enviar `POST /api/users/register` con los datos de usuario.
3. Enviar `POST /api/users/login` y copiar el token recibido.
4. Configurar el encabezado `Authorization` como `Bearer TU_TOKEN`.
5. Probar las operaciones CRUD en `/api/books`.

## Seguridad

El repositorio incluye `.env.example` sin credenciales reales. Usar un `JWT_SECRET` propio, largo y aleatorio. 