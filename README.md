# FacturaPro - Backend

API REST para el sistema de facturación y cotizaciones FacturaPro.

## Tecnologías

- NestJS 11
- TypeORM 11
- PostgreSQL
- JWT (JSON Web Tokens)
- Passport
- Bcrypt

## Requisitos

- Node.js 18+
- PostgreSQL 14+
- npm o yarn

## Instalación

```bash
npm install
```

## Variables de Entorno

Crea un archivo `.env` en la raíz:

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=facturapro
JWT_SECRET=tu_secreto_jwt_seguro
JWT_EXPIRES_IN=7d
```

## Ejecutar en Desarrollo

```bash
npm run start:dev
```

El servidor estará disponible en http://localhost:3001

## Compilar para Producción

```bash
npm run build
npm run start:prod
```

## Estructura del Proyecto

```
src/
  auth/             # Módulo de autenticación (JWT, guards)
  config/           # Configuración de base de datos
  invoices/         # Módulo de facturas/cotizaciones
    dto/            # Data Transfer Objects
    entities/       # Entidades de TypeORM
  roles/            # Módulo de roles
  users/            # Módulo de usuarios
```

## Endpoints Principales

Autenticación:
- POST /auth/register - Registrar usuario
- POST /auth/login - Iniciar sesión
- GET /auth/profile - Obtener perfil (requiere token)

Facturas:
- GET /invoices - Listar todas (admin)
- GET /invoices/my-invoices - Mis facturas
- POST /invoices - Crear factura
- GET /invoices/:id - Obtener por ID
- DELETE /invoices/:id - Eliminar factura

Usuarios (admin):
- GET /users - Listar usuarios
- PATCH /users/:id - Actualizar usuario
- DELETE /users/:id - Eliminar usuario

## Usuario Admin por Defecto

Al iniciar por primera vez se crea:
- Email: admin@sistema.com
- Contraseña: admin123

## Tests

```bash
npm run test
npm run test:e2e
```

## Licencia

MIT
