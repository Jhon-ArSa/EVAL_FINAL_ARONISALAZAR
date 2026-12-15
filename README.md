# Proyecto inteligente

Base de una aplicación web con backend en Java y Spring Boot, base de datos MySQL y frontend en React, HTML y CSS. La funcionalidad inteligente se podrá definir e integrar más adelante.

## Estructura

- `backend/`: API REST con Spring Boot y acceso a MySQL mediante JPA.
- `frontend/`: interfaz React con Vite y CSS.

## Requisitos

- JDK 17 o superior y Maven 3.6.3 o superior.
- Node.js 18 o superior y npm.
- MySQL en ejecución.

## Preparar la base de datos

En MySQL, ejecuta:

```sql
CREATE DATABASE proyecto_inteligente CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

El backend utiliza por defecto `localhost:3306`, el usuario `root` y una contraseña vacía. Puedes cambiar estos valores con las variables de entorno `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`. Por ejemplo, en PowerShell:

```powershell
$env:DB_USERNAME = "tu_usuario"
$env:DB_PASSWORD = "tu_contraseña"
```

## Iniciar el backend

En una terminal, desde la raíz del proyecto:

```powershell
cd backend
mvn spring-boot:run
```

La API estará disponible en `http://localhost:8080/api/estado`. MySQL debe estar activo y la base creada para que el backend arranque. JPA está configurado para validar el esquema, sin modificarlo automáticamente.

## Iniciar el frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección que muestre Vite (normalmente `http://localhost:5173`). Durante el desarrollo, Vite redirige las peticiones `/api` al backend en el puerto 8080.
