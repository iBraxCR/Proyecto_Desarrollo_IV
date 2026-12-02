# Inventario PYME

Proyecto final del curso IF0009 Desarrollo de Software IV (UCR, II ciclo 2026).

Es un sistema para manejar el inventario, las ventas y los envíos de una pequeña empresa.
Tiene la base de datos, la API, la página web y una app para Android. El documento técnico y el manual de usuario
están en [docs/](docs/) (en PDF).

Está publicado en **https://joschua.treecodes.net/desarrollo/** (ver [Servidor publicado](#servidor-publicado)).

## Cómo está armado

Todo corre en Docker con 4 contenedores:

- **inventario_db**: MySQL 8.4. Los scripts están en `db_dump/` (puerto 3307, solo desde esta compu).
- **inventario_api**: la API en PHP con Slim 4, Eloquent y JWT, en Apache. Sirve `/api` y el Swagger en `/docs`.
  Se arma con `Data/Dockerfile` (Apache configurado en `Data/apache.conf`).
- **inventario_web**: la web en Angular 21 servida con nginx. Se arma con `Presentation/Dockerfile`: primero compila
  Angular y después copia lo compilado a nginx (`Presentation/nginx.conf`).
- **inventario_phpmyadmin**: phpMyAdmin con su imagen oficial, para ver la base de datos.

Se entra a todo por el puerto 8000, que es el de la web: nginx sirve la página y pasa `/api` y `/docs` al contenedor
de la API y `/phpmyadmin` al de phpMyAdmin. Así la web y la API quedan en el mismo origen (sin problemas de CORS)
y el celular solo necesita una dirección. La API y phpMyAdmin no publican puertos propios.
La base de datos va aparte para poder reiniciar o reconstruir lo demás sin tocar los datos.

La app del celular está aparte en `Mobile/` (Ionic + Angular + Capacitor) y usa la misma API.

En la API separamos el código así:

- `Controllers/` reciben la petición y devuelven la respuesta
- `Services/` tienen las validaciones y reglas (por ejemplo, que el precio de venta no sea menor al de compra)
- `Repositories/` hacen las consultas con Eloquent
- `Models/` son los modelos de Eloquent
- `Middleware/` revisa el token, el rol y CORS
- `Core/` tiene cosas compartidas: validador, paginación, manejo de errores y el formato de respuesta

Todas las respuestas tienen la misma forma: `{ success, data, meta }` cuando sale bien y
`{ success: false, error: { message, details } }` cuando hay error.

## Cómo levantarlo

Hay que tener Docker Desktop instalado. Todos los comandos se corren dentro de la carpeta `InventarioPyme/`.

1. Copiar `.env.example` a `.env` y poner un `JWT_SECRET` largo (mínimo 32 caracteres).
2. Copiar `secrets/db_password.txt.example` a `secrets/db_password.txt` y poner una contraseña (es la que usa la API).
3. Copiar `secrets/db_root_password.txt.example` a `secrets/db_root_password.txt` y poner otra contraseña (es la del usuario `root` de MySQL).
4. Correr:

```bash
docker-compose up -d
```

Luego se abre:

- Web: http://localhost:8000
- API: http://localhost:8000/api
- Swagger: http://localhost:8000/docs/
- phpMyAdmin: http://localhost:8000/phpmyadmin/ (usuario `root`, contraseña la de `secrets/db_root_password.txt`)
- MySQL para HeidiSQL o Workbench: `127.0.0.1`, puerto `3307`, usuario `root`, la misma contraseña

El puerto 3307 solo se abre en la misma compu (no desde la red).

Si la base ya existía de antes (cuando root no tenía contraseña), MySQL no la cambia solo porque la clave
solo se aplica al crear el volumen. Se le pone una vez con:

```bash
docker exec inventario_db sh -c 'P=$(cat /run/secrets/db_root_password); mysql -uroot -e "ALTER USER root@\"%\" IDENTIFIED BY \"$P\"; ALTER USER root@localhost IDENTIFIED BY \"$P\";"'
```

Si se cambia algo de la web hay que reconstruir con `docker-compose up -d --build`. Los cambios en la API
(`Data/src`) se ven sin reconstruir.

Usuarios de prueba:

- Admin: `admin@pyme.cr` / `Admin123!`
- Vendedor: `ventas@pyme.cr` / `Vendedor123!`
- Bodega: `bodega@pyme.cr` / `Bodega123!`

Ojo: los scripts de la base solo corren la primera vez. Si se cambia algo en `db_dump/` hay que
borrar el volumen con `docker-compose down -v` y volver a levantar. `04_intentos_login.sql` crea la tabla para el límite de intentos de login. Si la base ya existía, se puede correr
ese script a mano en phpMyAdmin. `03_mas_ventas.sql` mete unas 85 ventas
de junio a noviembre para que los reportes tengan algo que mostrar.

## Pruebas

```bash
docker exec inventario_api vendor/bin/phpunit --testdox
# solo la prueba contra la base real (hace rollback al final, no deja datos)
docker exec inventario_api vendor/bin/phpunit --testsuite Integration
cd Presentation && npm test -- --watch=false
```

## Trabajar el front sin Docker

```bash
cd Presentation
npm install
npm start
```

Queda en http://localhost:4200 y las llamadas a `/api` se mandan a `localhost:8000` (Docker sí tiene que estar corriendo).

## App móvil

Está en `Mobile/`, hecha con Ionic 8, Angular 21 y Capacitor 7. Es para bodega y para quien reparte:

- Ver productos y stock, buscar y filtrar los que tienen stock bajo
- Buscar un producto escribiendo su código de barras o SKU
- Registrar entradas, salidas y conteos (en "Contar" se escribe lo que hay en el estante y la app manda la diferencia)
- Ver los envíos por estado, marcar que salieron y confirmar la entrega con foto y GPS

Para probarla en la compu (la API tiene que estar levantada):

```bash
cd Mobile
npm install
npm start
```

Queda en http://localhost:8100. Se ve mejor con el modo celular del navegador (F12).

Para el celular Android:

```bash
cd Mobile
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

El APK queda en `Mobile/android/app/build/outputs/apk/debug/app-debug.apk`. La primera vez Gradle baja Java 21 solo.

La app no pide el servidor. El APK que se entrega se compila apuntando al servidor publicado:

```bash
SERVIDOR=https://joschua.treecodes.net/desarrollo npm run build
npx cap sync android
```

En PowerShell: `$env:SERVIDOR="https://joschua.treecodes.net/desarrollo"; npm run build`.

`scripts/servidores.mjs` anota esa dirección y la app solo usa esa. Funciona con datos móviles o cualquier Wi-Fi.
La app solo permite https (no hay `usesCleartextTraffic`), así que si se compila sin `SERVIDOR` las direcciones de la
red local (`http://IP:8000`, `10.0.2.2`) no sirven en el celular; para probar en la compu se usa `npm start`.
Ojo con `npm test`: vuelve a generar `servidores.ts` sin `SERVIDOR`, por eso el build va después de las pruebas.

Ojo con Laragon: su Apache usa el 8080, por eso Docker quedó en el 8000.

## Servidor publicado

Corre en un VPS con los mismos 4 contenedores: https://joschua.treecodes.net/desarrollo/

- El nginx del VPS tiene HTTPS (con Cloudflare delante) y pasa `/desarrollo/` al contenedor web, que solo escucha
  en `127.0.0.1:8100` (puerto puesto en `docker-compose.override.yml`, que solo existe en el servidor).
- La web se compila con el prefijo: `BASE_HREF=/desarrollo/` en el `.env` y `docker compose up -d --build web`.
  La dirección de la API sale del `<base href>`, así que el código es el mismo en la compu (`/api`) y en el servidor
  (`/desarrollo/api`). Los redirects de nginx son relativos para no perder el prefijo.
- `CORS_ORIGINS` tiene el dominio y `https://localhost` (el origen de la app del celular). Sin eso la app no entra.
- phpMyAdmin no se publica (da 404) y MySQL solo escucha en `127.0.0.1:3307`.
- La API recibe la IP real del visitante (`CF-Connecting-IP`) para guardar los intentos de login.
- Es una demo: los usuarios tienen las contraseñas de prueba de arriba.

## Pantallas de la web

Inicio, ventas (vender, historial, anular), envíos, clientes, productos, movimientos (kardex), proveedores, categorías,
reportes, usuarios (solo Admin) y "Mi cuenta" para cambiar la contraseña propia.

Reportes: ventas por período, productos más vendidos, envíos por estado y provincia, valor del inventario por
categoría y productos por reponer. Todos con tabla y exportar a CSV.

Seguridad extra: después de 5 intentos fallidos de login con el mismo correo hay que esperar 15 minutos.

## Permisos por rol

- Productos, categorías y proveedores: todos pueden ver, solo Admin y Bodega pueden modificar.
- Clientes: todos pueden ver, solo Admin y Vendedor pueden modificar.
- Ventas: todos pueden ver, solo Admin y Vendedor pueden vender o anular.
- Movimientos de inventario: todos ven el kardex, solo Admin y Bodega registran entradas, salidas y ajustes.
- Envíos: todos pueden ver; Admin y Vendedor los crean y editan; Admin y Bodega los despachan, confirman la entrega y suben la foto.
- Reportes: todos.
- Usuarios: solo Admin.

Lo que falta está en [pendientes.md](pendientes.md).
