# Inventario PYME

Proyecto final del curso IF0009 Desarrollo de Software IV (UCR, II ciclo 2026).

Es un sistema para manejar el inventario, las ventas y los envíos de una pequeña empresa.
Por ahora tiene la base de datos, la API y la parte web. La app de celular va en la siguiente etapa.

## Cómo está armado

Todo corre en Docker con 4 contenedores:

- **inventario_db**: MySQL 8.4. Los scripts están en `db_dump/` (puerto 3307).
- **inventario_phpmyadmin**: para ver la base de datos (puerto 8081).
- **inventario_api**: la API en PHP con Slim 4, Eloquent y JWT. Está en `Data/` (puerto 8080).
- **inventario_web**: el front en Angular 21, servido con nginx. Está en `Presentation/` (puerto 8000).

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
2. Copiar los dos archivos de `secrets/*.txt.example` quitándoles el `.example` y poner contraseñas.
3. Correr:

```bash
docker-compose up -d
```

Luego se abre:

- Web: http://localhost:8000
- API: http://localhost:8080/api
- Swagger: http://localhost:8080/docs/
- phpMyAdmin: http://localhost:8081 (usuario `root`, la clave es la de `secrets/db_root_password.txt`)

Usuarios de prueba:

- Admin: `admin@pyme.cr` / `Admin123!`
- Vendedor: `ventas@pyme.cr` / `Vendedor123!`
- Bodega: `bodega@pyme.cr` / `Bodega123!`

Ojo: los scripts de la base solo corren la primera vez. Si se cambia algo en `db_dump/` hay que
borrar el volumen con `docker-compose down -v` y volver a levantar. `03_mas_ventas.sql` mete unas 85 ventas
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

Queda en http://localhost:4200 y las llamadas a `/api` se mandan a `localhost:8080` (la API sí tiene que estar corriendo).

## Permisos por rol

- Productos, categorías y proveedores: todos pueden ver, solo Admin y Bodega pueden modificar.
- Clientes: todos pueden ver, solo Admin y Vendedor pueden modificar.
- Ventas: todos pueden ver, solo Admin y Vendedor pueden vender o anular.
- Movimientos de inventario: todos ven el kardex, solo Admin y Bodega registran entradas, salidas y ajustes.
- Reportes: todos.
- Usuarios: solo Admin.

Lo que falta está en [pendientes.md](pendientes.md).
