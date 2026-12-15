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
USE proyecto_inteligente;
SOURCE backend/schema.sql;
```

Ejecuta `SOURCE` desde el cliente de MySQL iniciado en la raíz del proyecto; también puedes abrir y ejecutar el contenido de `backend/schema.sql` en tu herramienta MySQL. El backend utiliza por defecto `localhost:3306`, el usuario `root` y una contraseña vacía. Puedes cambiar estos valores con las variables de entorno `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`. Debes configurar `JWT_SECRET` con un secreto aleatorio de al menos 32 bytes UTF-8. Por ejemplo, en PowerShell:

```powershell
$env:DB_USERNAME = "tu_usuario"
$env:DB_PASSWORD = "tu_contraseña"
$env:JWT_SECRET = "reemplaza-esto-por-un-secreto-largo-y-aleatorio"
```

## Iniciar el backend

En una terminal, desde la raíz del proyecto:

```powershell
cd backend
mvn spring-boot:run
```

La API estará disponible en `http://localhost:8080`. MySQL debe estar activo y la base creada para que el backend arranque. JPA está configurado para validar el esquema, sin modificarlo automáticamente.

## Autenticación

Las rutas `POST /register` y `POST /login` son públicas. El resto requiere `Authorization: Bearer <token>`. El registro recibe correo y contraseña de 8 a 72 caracteres (máximo 72 bytes UTF-8); el correo es único y se guarda en minúsculas. Las contraseñas se almacenan con BCrypt. Un correo ya registrado devuelve 409; las credenciales incorrectas, 401. El token firmado con HS256 dura una hora por defecto; configura `JWT_EXPIRATION_SECONDS` para cambiarlo. Mantén `JWT_SECRET` fuera del código y utiliza HTTPS en producción.

Ejemplo en PowerShell, con el backend iniciado:

```powershell
$datos = @{ email = 'persona@ejemplo.com'; password = 'clave-segura-123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8080/register -ContentType 'application/json' -Body $datos
$sesion = Invoke-RestMethod -Method Post -Uri http://localhost:8080/login -ContentType 'application/json' -Body $datos
Invoke-RestMethod -Uri http://localhost:8080/api/estado -Headers @{ Authorization = "Bearer $($sesion.token)" }
```

La interfaz inicial solo muestra el estado de protección; todavía no incluye formularios de registro o inicio de sesión.

## Iniciar el frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección que muestre Vite (normalmente `http://localhost:5173`). Durante el desarrollo, Vite redirige las peticiones `/api` al backend en el puerto 8080.
