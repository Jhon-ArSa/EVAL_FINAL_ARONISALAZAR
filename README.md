# Proyecto inteligente

Base de una aplicación web con backend en Java y Spring Boot, base de datos MySQL y frontend en React, HTML y CSS. La funcionalidad inteligente se podrá definir e integrar más adelante.

## Estructura

- `backend/`: API REST con Spring Boot y acceso a MySQL mediante JPA.
- `frontend/`: interfaz React con Vite y CSS.

## Requisitos

- JDK 17 o superior y Maven 3.6.3 o superior.
- Node.js 18 o superior y npm.
- MySQL en ejecución.

En este equipo se instaló Maven localmente en `.tools/apache-maven-3.10.3`. Para usarlo desde una terminal PowerShell abierta en la raíz del proyecto, configura el JDK y añade Maven al `PATH` de esa terminal:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-22'
$env:PATH = "$PWD\.tools\apache-maven-3.10.3\bin;$env:JAVA_HOME\bin;$env:PATH"
mvn -version
```

Estos cambios de entorno duran solo hasta cerrar la terminal; repítelos en cada terminal nueva donde uses Maven.

## Preparar la base de datos

En MySQL, ejecuta:

```sql
CREATE DATABASE proyecto_inteligente CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE proyecto_inteligente;
SOURCE backend/schema.sql;
```

Ejecuta `SOURCE` desde el cliente de MySQL iniciado en la raíz del proyecto; también puedes abrir y ejecutar el contenido de `backend/schema.sql` en tu herramienta MySQL. El backend lee `backend/.env`: configura allí `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` para tu instalación de MySQL. También necesita un `JWT_SECRET` aleatorio de al menos 32 bytes UTF-8. El archivo `.env` contiene datos sensibles y está excluido de Git; utiliza `backend/.env.example` como plantilla si necesitas crear otro. Las variables de entorno del sistema tienen prioridad sobre los valores del archivo. Por ejemplo, en PowerShell:

```powershell
$env:DB_USERNAME = "tu_usuario"
$env:DB_PASSWORD = "tu_contraseña"
$env:DB_URL = "jdbc:mysql://localhost:3306/proyecto_inteligente?useSSL=false&serverTimezone=UTC"
$env:JWT_SECRET = "reemplaza-esto-por-un-secreto-largo-y-aleatorio"
```

## Iniciar el backend

En una terminal, desde la raíz del proyecto:

```powershell
cd backend
mvn spring-boot:run
```

La API estará disponible en `http://localhost:8080`. MySQL debe estar activo y la base creada para que el backend arranque. JPA está configurado para validar el esquema, sin modificarlo automáticamente.

## Persistencia de estudiantes

La entidad `Estudiante` se guarda en la tabla `estudiantes`, con ID autogenerado, código, DNI, nombres, apellidos, correo electrónico y carrera profesional. Todos los campos son obligatorios; el código y el DNI son únicos. Se guardan como texto para conservar posibles ceros iniciales. `EstudianteRepository` ofrece las operaciones de `JpaRepository` y consultas por código y DNI.

Si ya tenías la base creada, vuelve a ejecutar `backend/schema.sql` sobre `proyecto_inteligente` para crear la tabla nueva sin borrar las existentes.

## API de estudiantes

Todas las rutas requieren el encabezado `Authorization: Bearer <token>`, obtenido mediante `POST /login`.

| Método y ruta | Operación | Respuesta exitosa |
| --- | --- | --- |
| `GET /students` | Listar estudiantes | 200 y lista JSON |
| `GET /students/{id}` | Consultar un estudiante | 200 y estudiante JSON |
| `POST /students` | Registrar un estudiante | 201, estudiante y encabezado `Location` |
| `PUT /students/{id}` | Reemplazar los datos de un estudiante | 200 y estudiante actualizado |
| `DELETE /students/{id}` | Eliminar un estudiante | 204 sin contenido |

Para `POST` y `PUT` envía todos los campos en JSON (el ID se genera automáticamente):

```json
{
  "codigo": "2026001",
  "dni": "00123456",
  "nombres": "Ana",
  "apellidos": "Pérez",
  "correoElectronico": "ana@ejemplo.com",
  "carreraProfesional": "Ingeniería de sistemas"
}
```

Los campos son obligatorios. Las solicitudes con datos inválidos responden 400, un código o DNI duplicado responde 409, un ID inexistente responde 404 y una solicitud sin token válido responde 401. Para actualizar, `PUT` requiere el objeto completo.

## Autenticación

Las rutas `POST /register` y `POST /login` son públicas. El resto requiere `Authorization: Bearer <token>`. El registro recibe correo y contraseña de 8 a 72 caracteres (máximo 72 bytes UTF-8); el correo es único y se guarda en minúsculas. Las contraseñas se almacenan con BCrypt. Un correo ya registrado devuelve 409; las credenciales incorrectas, 401. El token firmado con HS256 dura una hora por defecto; configura `JWT_EXPIRATION_SECONDS` para cambiarlo. Mantén `JWT_SECRET` fuera del código y utiliza HTTPS en producción.

Ejemplo en PowerShell, con el backend iniciado:

```powershell
$datos = @{ email = 'persona@ejemplo.com'; password = 'clave-segura-123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8080/register -ContentType 'application/json' -Body $datos
$sesion = Invoke-RestMethod -Method Post -Uri http://localhost:8080/login -ContentType 'application/json' -Body $datos
Invoke-RestMethod -Uri http://localhost:8080/api/estado -Headers @{ Authorization = "Bearer $($sesion.token)" }
```

La interfaz incluye inicio de sesión y cierre de sesión. El token se mantiene en memoria y se pierde al recargar la página. Por ahora no hay formulario de registro: crea el usuario mediante `POST /register` antes de iniciar sesión.

## Iniciar el frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección que muestre Vite (normalmente `http://localhost:5173`). Durante el desarrollo, Vite redirige las peticiones `/api` al backend en el puerto 8080.
