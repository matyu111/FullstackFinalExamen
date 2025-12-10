# FitSupplement

Proyecto full‑stack para tienda de suplementos. Backend en Spring Boot 3.1.5, frontend en React + Vite.

## Puertos y URLs

- Backend: `http://localhost:8081`
  - Swagger UI: `http://localhost:8081/swagger-ui.html`
  - OpenAPI json: `http://localhost:8081/api-docs`
- Frontend (desarrollo): normalmente `http://localhost:5177/` (Vite puede elegir otro puerto si 5177 está ocupado).
  - El proxy de Vite redirige `/api` al backend `http://localhost:8081`.
  - El cliente `axios` usa `VITE_API_URL` o, si no está definida, `http://localhost:8081`.

## Requisitos

- Java 17 y Maven 3.8+
- Node.js 18+ y npm
- MySQL 8+ y MySQL Workbench

## Configuración de Base de Datos

1. Crea la base de datos `fitsupplement_db` en MySQL:
   ```sql
   CREATE DATABASE IF NOT EXISTS fitsupplement_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Abre `backend/src/main/resources/application.properties` y ajusta credenciales:
   - `spring.datasource.url=jdbc:mysql://localhost:3306/fitsupplement_db`
   - `spring.datasource.username=<tu_usuario>`
   - `spring.datasource.password=<tu_password>`
3. Importa el poblamiento de ejemplo desde MySQL Workbench:
   - Archivo: `backend/sql/seed_mysql.sql`
   - Este script inserta usuarios y productos con imágenes (URLs públicas).
   - El backend también crea automáticamente el usuario admin `admin@profesor.com` con contraseña `np` si no existe.

### Contraseñas y hashes

- Los usuarios del script `.sql` tienen `password` en hash BCrypt. Si quieres usar una contraseña conocida, reemplaza el hash por uno generado para tu clave.
- Ejemplo para generar un hash en Java:
  ```java
  import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
  System.out.println(new BCryptPasswordEncoder().encode("TuClaveSegura123!"));
  ```

## Cómo ejecutar (MySQL, perfil por defecto)

1. Backend:
   - En una terminal:
     ```bash
     cd FitSupplement/backend
     mvn spring-boot:run
     ```
   - Arranca en `http://localhost:8081` (perfil por defecto usa MySQL).
2. Frontend:
   - En otra terminal:
     ```bash
     cd FitSupplement/fitsupplement-frontend
     npm install
     npm run dev -- --port 5177
     ```
   - Abre `http://localhost:5177/`.

## Uso rápido

- Login de administrador (semilla automática del backend):
  - Usuario: `admin@profesor.com`
  - Contraseña: `Admin123!`

## Credenciales de prueba

Para facilitar pruebas locales añadimos dos cuentas de ejemplo (no usar en producción). Si prefieres, puedes importar/editar `backend/sql/seed_mysql.sql` para cambiar los usuarios o sus hashes.

- **Administrador**

  - Usuario (email): `admin@local.test`
  - Contraseña: `A8!vR9u$kQ2z` (ejemplo de contraseña segura)
  - Rol: `ROLE_ADMIN`

- **Usuario normal**
  - Usuario (email): `user@local.test`
  - Contraseña: `P4s$w0rd!x7Gm` (ejemplo de contraseña segura)
  - Rol: `ROLE_USER`

## Notas de seguridad

- Estos credenciales son para pruebas locales únicamente. En entornos reales, reemplázalos por contraseñas generadas y seguras.
- El backend almacena contraseñas con BCrypt. Para generar un hash BCrypt desde Java:

```java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
System.out.println(new BCryptPasswordEncoder().encode("TuClaveSegura123!"));
```

- Si usas el script `backend/sql/seed_mysql.sql`, reemplaza los hashes de ejemplo por hashes generados con la contraseña que elijas.
- Endpoints principales:
  - `GET /api/products` — lista de productos
  - `GET /api/products/{id}` — detalle
  - `GET /api/products/category/{categoria}` — por categoría
  - `POST /api/auth/login` — autenticación JWT

## Perfil de desarrollo (H2)

- Opcionalmente puedes ejecutar con H2 en memoria:
  ```bash
  mvn spring-boot:run -Dspring-boot.run.profiles=dev
  ```
  - Puerto: `8081`
  - Consola H2: `http://localhost:8081/h2-console`

## Notas

- Si alguna imagen externa falla, el frontend usa un fallback por categoría/ID a assets locales.
- Swagger/OpenAPI están habilitados y accesibles sin autenticación.
- Asegúrate que MySQL esté corriendo antes de iniciar el backend.

## Cambios recientes (10-12-2025)

He integrado la funcionalidad de "boleta" (receipt) para clientes y la alineé con la vista del administrador:

- Nuevo componente cliente: `src/components/ReceiptModal/ReceiptModal.jsx` y estilos en `ReceiptModal.css`.
- El modal de boleta muestra: ID de orden, cliente (`user.nombre`), fecha (`fechaCompra`), lista de items con `product.nombre`, `cantidad`, `precioUnitario` y `precioTotal`, además de `subtotal`, `tax` e `total`.
- Flujo cliente actualizado:
  - `src/pages/Carrito/Carrito.jsx`: ahora guarda la respuesta del endpoint de creación de orden (`orderResult`) y abre el `ReceiptModal` automáticamente tras confirmar el pago.
  - `src/pages/Checkout/Checkout.jsx`: conserva la lógica de crear la orden y contiene un botón `Ver Boleta` que abre el `ReceiptModal` cuando hay un `orderResult`.
- Servicio usado para crear/consultar órdenes: `src/services/cartService.js` (`POST /api/orders`, `GET /api/orders/user/:id`, `GET /api/orders`).

Estos cambios hacen que la boleta que ve el cliente sea consistente con la presentación que ya existía en la ruta de administrador `/admin/ventas`.

Si el backend devuelve campos con nombres distintos, el modal incluye fallbacks pero es mejor revisar el JSON devuelto (`orderResult`) para ajustar exactamente los campos si hace falta.

## Notas sobre el repositorio remoto

- El proyecto fue subido al repositorio remoto `https://github.com/matyu111/FullstackFinalExamen` (rama `main`).
- Observación importante: el artefacto `FitSupplement/backend/target/backend-0.0.1-SNAPSHOT.jar` fue incluido en el commit inicial y supera los 50MB, por lo que GitHub mostró una advertencia.

Recomendaciones:

- Añadir `backend/target/` al `.gitignore` para evitar subir artefactos de build.
- Eliminar el JAR grande del repositorio (y del historial) o usar Git LFS para archivos binarios grandes.

Ejemplo de pasos para limpiar y evitar el JAR en el repo (ejecutar desde la raíz del proyecto):

```powershell
# 1) Añadir target al .gitignore
Add-Content -Path .gitignore -Value "\n# Build artifacts\nFitSupplement/backend/target/"

# 2) Eliminar el archivo del repo pero mantenerlo localmente
git rm --cached FitSupplement/backend/target/backend-0.0.1-SNAPSHOT.jar
git commit -m "chore: remove built jar from repo and ignore target/"
git push
```

Si prefieres que yo realice estos cambios (añadir .gitignore y eliminar el JAR del repo), dímelo y lo hago por ti.

## Cómo probar la boleta localmente (resumen)

1. Backend (MySQL configurado):

```powershell
cd FitSupplement/backend
mvn spring-boot:run
```

2. Frontend:

```powershell
cd FitSupplement/fitsupplement-frontend
npm install --legacy-peer-deps
npm run dev -- --port 5177
```

3. Flujo de prueba:

- Login con una cuenta de usuario (o `admin` si quieres probar desde la vista admin).
- Añadir productos al carrito y proceder al pago.
- Tras confirmar pago desde `/carrito` o `/checkout`, se abrirá la boleta (modal) donde podrás ver los ítems y descargar/imprimir la boleta en PDF desde el navegador.

Si detectas discrepancias en los nombres de campo en la respuesta del backend, pega aquí el JSON de `orderResult` (por ejemplo desde la pestaña Network del navegador) y ajustaré la presentación sin problema.
