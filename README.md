# Campus360 — Gestión de estudiantes

ESTUDIANTE : ARONI SALZAR Jhon Edison 


Aplicación web para registrar y administrar estudiantes. Tiene una API REST con autenticación JWT, una base de datos MySQL y una interfaz adaptable para escritorio y dispositivos móviles.

**Autor:** Aroni Salazar Jhon Edison

## Funcionalidades

- Inicio y cierre de sesión con correo y contraseña.
- Autenticación de las solicitudes mediante JWT.
- Registro, consulta, edición y eliminación de estudiantes.
- Validación de campos y control de códigos y DNI duplicados.
- Persistencia de usuarios y estudiantes en MySQL.
- Interfaz adaptable que conserva la sesión al recargar la página.

La aplicación es una base para una futura web inteligente; todavía no incluye funciones de inteligencia artificial.

## Tecnologías

| Capa | Herramientas |
| --- | --- |
| Backend | Java, Spring Boot, Spring Security, Spring Data JPA, Maven |
| Base de datos | MySQL |
| Frontend | React, Vite, HTML y CSS |
| Comunicación | API REST, JSON y `fetch` |
| Autenticación | JWT con firma HS256 y contraseñas cifradas con BCrypt |

## Estructura del proyecto

```text
parcial/
├── backend/
│   ├── src/main/java/com/proyectointeligente/
│   │   ├── controller/       # Ruta de estado
│   │   ├── estudiante/       # Entidad, repositorio y API de estudiantes
│   │   ├── security/         # Registro, inicio de sesión y seguridad JWT
│   │   └── user/             # Entidad y repositorio de usuarios
│   ├── src/main/resources/application.properties
│   ├── src/test/             # Pruebas del backend
│   ├── .env.example          # Plantilla de configuración
│   ├── schema.sql            # Tablas de MySQL
│   └── pom.xml               # Dependencias Maven
├── frontend/
│   ├── src/                  # Componentes React, estilos y sesión
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Servidor de desarrollo y proxy a la API
└── README.md
```

## Requisitos

- JDK 17 o superior.
- Maven 3.6.3 o superior.
- Node.js 18 o superior y npm.
- MySQL instalado y en ejecución.

Puedes comprobar las versiones desde una terminal:

```powershell
java -version
javac -version
mvn -version
node -v
npm -v
```

### Maven local en este equipo

En este entorno Maven se instaló en `.tools/apache-maven-3.10.3`. Si `mvn` no se reconoce, desde la raíz del proyecto ejecuta:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-22'
$env:PATH = "$PWD\.tools\apache-maven-3.10.3\bin;$env:JAVA_HOME\bin;$env:PATH"
mvn -version
```

Estas variables solo aplican a la terminal actual. La carpeta `.tools` no se incluye en Git; en otro equipo instala Maven y ajusta `JAVA_HOME` a la ubicación de su JDK.

## Configuración inicial

### 1. Crear la base de datos

Ejecuta en MySQL:

```sql
CREATE DATABASE IF NOT EXISTS proyecto_inteligente
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE proyecto_inteligente;
```

Luego ejecuta el contenido de `backend/schema.sql` sobre esa base. Desde el cliente de línea de comandos MySQL abierto en la raíz del proyecto puedes utilizar:

```sql
SOURCE backend/schema.sql;
```

El script crea las tablas `usuarios` y `estudiantes` si aún no existen. No modifica tablas existentes. Spring Data JPA valida el esquema al iniciar; no crea ni actualiza las tablas automáticamente.

### 2. Configurar el backend

Crea `backend/.env` a partir de `backend/.env.example` y cambia los valores según tu instalación. En PowerShell, desde la raíz:

```powershell
Copy-Item backend/.env.example backend/.env -NoClobber
```

Si ya tienes un archivo `.env` configurado, consérvalo. Edita sus valores:

```properties
DB_URL=jdbc:mysql://localhost:3306/proyecto_inteligente?useSSL=false&serverTimezone=UTC
DB_USERNAME=tu_usuario_mysql
DB_PASSWORD=tu_contraseña_mysql
JWT_SECRET=REEMPLAZA_ESTE_VALOR_POR_UN_SECRETO_ALEATORIO
JWT_EXPIRATION_SECONDS=3600
```

`JWT_SECRET` debe tener al menos 32 bytes UTF-8 y ser una clave aleatoria propia. Para generar una desde PowerShell:

```powershell
$bytes = New-Object byte[] 48
$generador = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$generador.GetBytes($bytes)
$generador.Dispose()
[Convert]::ToBase64String($bytes)
```

Copia el resultado en `JWT_SECRET`. No compartas el secreto ni subas `.env` a Git. Las variables de entorno del sistema pueden sobrescribir los valores del archivo. La configuración predeterminada de la URL está pensada para desarrollo local; ajusta la conexión y TLS para el entorno de despliegue.

### 3. Iniciar el backend

En una terminal con Java y Maven configurados:

```powershell
cd backend
mvn spring-boot:run
```

La API se ejecuta por defecto en `http://localhost:8080`. Mantén la terminal abierta. MySQL, la base y las tablas deben estar disponibles antes de iniciar el backend.

### 4. Iniciar el frontend

En otra terminal, desde la raíz del proyecto:

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://localhost:5173`. En desarrollo, Vite envía las rutas `/api`, `/register`, `/login` y `/students` al backend en `http://localhost:8080`. Para un despliegue de producción es necesario configurar el servidor o proxy que atienda esas rutas.

## Usuarios e inicio de sesión

Los usuarios de acceso son distintos de los estudiantes. Primero registra un usuario mediante la API; después podrás usar ese correo y contraseña en la pantalla de inicio de sesión. Todavía no hay un formulario de registro de usuarios.

Ejemplo en PowerShell con el backend en ejecución:

```powershell
$datosUsuario = @{ email = 'persona@ejemplo.com'; password = 'clave-segura-123' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8080/register -ContentType 'application/json' -Body $datosUsuario
$sesion = Invoke-RestMethod -Method Post -Uri http://localhost:8080/login -ContentType 'application/json' -Body $datosUsuario
$cabeceras = @{ Authorization = "Bearer $($sesion.token)" }
Invoke-RestMethod -Uri http://localhost:8080/api/estado -Headers $cabeceras
```

El correo se guarda en minúsculas y debe ser único. La contraseña requiere de 8 a 72 caracteres y un máximo de 72 bytes UTF-8. El inicio de sesión devuelve `token`, `tipo` y `expiraEn` en segundos. El token dura una hora por defecto; puedes modificar ese tiempo con `JWT_EXPIRATION_SECONDS`.

El frontend guarda el token en `localStorage` y lo elimina al cerrar sesión o cuando vence. En producción se debe proteger la aplicación frente a XSS, ya que los scripts de la página pueden acceder a `localStorage`. Una cookie `HttpOnly` segura es una alternativa que requeriría cambios en el backend. Usa HTTPS en producción.

## API REST

### Autenticación

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/register` | Público | Registra un usuario; responde 201 si se crea. |
| POST | `/login` | Público | Autentica un usuario y devuelve un JWT. |
| GET | `/api/estado` | JWT | Comprueba que la API responda. |

Para `/register` y `/login`, envía un cuerpo JSON como este:

```json
{
  "email": "persona@ejemplo.com",
  "password": "clave-segura-123"
}
```

Un registro duplicado responde 409 y las credenciales incorrectas responden 401. Para las rutas protegidas envía `Authorization: Bearer <token>`.

### Estudiantes

| Método | Ruta | Operación | Respuesta exitosa |
| --- | --- | --- | --- |
| GET | `/students` | Lista los estudiantes. | 200 y una lista JSON. |
| GET | `/students/{id}` | Consulta un estudiante. | 200 y el estudiante. |
| POST | `/students` | Registra un estudiante. | 201, el estudiante y `Location`. |
| PUT | `/students/{id}` | Reemplaza los datos de un estudiante. | 200 y el estudiante actualizado. |
| DELETE | `/students/{id}` | Elimina un estudiante. | 204 sin contenido. |

Todas requieren JWT. Para `POST` y `PUT` envía todos los campos siguientes; el servidor genera el ID:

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

Todos los campos son obligatorios; el código y el DNI son únicos. Ambos se almacenan como texto para conservar ceros iniciales. Los datos inválidos responden 400, un token ausente o inválido responde 401, un ID inexistente responde 404 y un código o DNI duplicado responde 409.

Con `$cabeceras` configurada en el ejemplo de inicio de sesión, puedes consultar la lista con:

```powershell
Invoke-RestMethod -Uri http://localhost:8080/students -Headers $cabeceras
```

## Pruebas y compilación

Para ejecutar las pruebas del backend:

```powershell
cd backend
mvn test
```

Las pruebas existentes comprueban, con dependencias simuladas, la seguridad de las rutas y el comportamiento del controlador de estudiantes. No sustituyen una prueba de integración completa con MySQL.

Para generar la versión de producción del frontend:

```powershell
cd frontend
npm install
npm run build
```

El resultado se genera en `frontend/dist/`.

## Solución de problemas

- **`mvn` no se reconoce:** instala Maven o configura el Maven local y el JDK como se explica arriba.
- **El backend no inicia por la base de datos:** comprueba que MySQL esté activo, que exista `proyecto_inteligente`, que hayas ejecutado `schema.sql` y que los datos de `backend/.env` sean correctos.
- **Falta `JWT_SECRET`:** crea el archivo `backend/.env` y configura una clave de al menos 32 bytes.
- **Error 401:** inicia sesión de nuevo y utiliza el token recibido en el encabezado `Authorization`.
- **No se puede conectar desde el frontend:** comprueba que el backend esté en el puerto 8080 y que Vite esté en ejecución.
- **Código o DNI duplicado:** utiliza valores que no estén registrados previamente.
