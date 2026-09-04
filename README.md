# FacturaPro - Backend API

API REST para la plataforma de emision y gestion de cotizaciones y facturas FacturaPro.

## Repositorios y Enlaces

- Repositorio Backend: https://github.com/Jorgito-cc/facturapro-api.git
- Repositorio Frontend: https://github.com/Jorgito-cc/facturapro-client.git
- Demostracion del Frontend (Netlify): https://factura-fact.netlify.app/

Nota sobre el entorno: El frontend se encuentra desplegado en Netlify como demostracion interactiva de la interfaz. La API Backend se ejecuta en entorno local junto con la base de datos PostgreSQL para procesar la autenticacion JWT y la persistencia de datos.

## Tecnologias Utilizadas

- Node.js
- NestJS
- TypeORM
- PostgreSQL
- Passport JWT
- Swagger / OpenAPI
- Puppeteer
- Class Validator y Class Transformer
- Bcrypt

## Requisitos Previos

- Node.js version 18 o superior
- npm version 9 o superior
- PostgreSQL version 14 o superior instalado y en ejecucion

## Instalacion

1. Clonar el repositorio:

```bash
git clone https://github.com/Jorgito-cc/facturapro-api.git
cd facturapro-api
```

2. Instalar dependencias:

```bash
npm install
```

## Configuracion de Base de Datos y Variables de Entorno

1. Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE facturapro;
```

2. Crear un archivo llamado `.env` en la raiz del proyecto con la siguiente configuracion:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password_de_postgres
DB_NAME=facturapro
JWT_SECRET=facturapro_secret_key_jwt_2026
JWT_EXPIRES_IN=7d
```

Las tablas y relaciones se sincronizan de manera automatica mediante TypeORM al iniciar la aplicacion en modo desarrollo.

## Ejecucion del Proyecto

### Modo Desarrollo

```bash
npm run start:dev
```

El servidor iniciara en: http://localhost:3001

### Modo Produccion

1. Compilar el codigo TypeScript:

```bash
npm run build
```

2. Iniciar el servidor de produccion:

```bash
npm run start:prod
```

## Documentacion Interactiva de la API (Swagger)

La API cuenta con documentacion OpenAPI interactiva:

- Interfaz Swagger UI: http://localhost:3001/docs
- Especificacion JSON: http://localhost:3001/docs-json

## Estructura del Codigo Fuente

```text
src/
  auth/
    decorators/
    dto/
    guards/
    strategies/
    auth.controller.ts
    auth.module.ts
    auth.service.ts
  config/
    typeorm.config.ts
  invoices/
    dto/
    entities/
    invoices.controller.ts
    invoices.module.ts
    invoices.service.ts
  users/
    dto/
    entities/
    users.controller.ts
    users.module.ts
    users.service.ts
  app.module.ts
  main.ts
```

## Endpoints de la API

### Autenticacion (Auth)

- POST /auth/register - Registro de nuevos usuarios
- POST /auth/login - Autenticacion de usuario y generacion de token JWT
- GET /auth/profile - Informacion del usuario autenticado
- GET /auth/verify - Verificacion de validez del token

### Cotizaciones y Facturas (Invoices)

- POST /invoices/guest - Generar cotizacion en modo prueba gratuita
- POST /invoices - Crear y guardar cotizacion o factura para usuario autenticado
- GET /invoices/my-invoices - Obtener el historial de cotizaciones del usuario
- GET /invoices/stats - Resumen de metricas de facturas
- GET /invoices/:id - Obtener el detalle de una factura especifica
- GET /invoices/:id/pdf-html - Obtener plantilla HTML renderizada para exportacion
- DELETE /invoices/:id - Eliminar una cotizacion

### Usuarios (Users - Requiere Rol Administrador)

- GET /users - Listar todos los usuarios
- GET /users/stats - Metricas globales de usuarios y facturacion
- GET /users/:id - Consultar informacion de un usuario
- PATCH /users/:id - Actualizar datos o estado de un usuario
- DELETE /users/:id - Eliminar usuario del sistema

## Pruebas Automatizadas

```bash
npm run test
npm run test:e2e
```

## Licencia

Este proyecto esta bajo la Licencia MIT.
