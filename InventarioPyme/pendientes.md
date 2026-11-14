# Pendientes

Entrega el 02/12/2026. Última revisión: 14/11/2026.

Lo marcado con [x] ya está listo.

## Base de datos

- [x] Tablas con llaves foráneas, unique y check
- [x] Datos de prueba
- [x] MySQL y phpMyAdmin en Docker
- [ ] Procedimiento o transacción para registrar una venta (que baje el stock, guarde el kardex y los totales al mismo tiempo)
- [ ] Que no se pueda vender si no hay stock suficiente
- [ ] Meter más ventas y clientes de prueba para que los reportes tengan datos
- [ ] Sacar el diagrama E-R como imagen para el documento

## API

- [x] CRUD con paginación de productos, categorías, proveedores, clientes y usuarios
- [x] Manejo de errores y respuestas con el mismo formato
- [x] Pruebas con PHPUnit de los servicios
- [ ] Ventas: crear con varios productos, listar, ver detalle y anular. Al crear hay que revisar stock, rebajar inventario y calcular IVA
- [ ] Envíos: CRUD y cambio de estado (Pendiente, En tránsito, Entregado, Devuelto), número de guía y fechas
- [ ] Movimientos de inventario: entradas, salidas y ajustes, y el historial de cada producto
- [ ] Endpoints para los reportes
- [ ] Pruebas de ventas, envíos y movimientos
- [ ] Alguna prueba contra la base de datos real (login y crear venta)
- [ ] Revisar la cobertura de las pruebas

## Web

- [x] Login, protección de rutas y token en las peticiones
- [x] Pantalla de inicio con indicadores
- [x] Productos: listado con búsqueda y filtros, crear y editar
- [x] Se ve bien en celular
- [ ] Usuarios (lo pide el enunciado): listar, crear, editar, activar/desactivar y cambiar rol. Solo Admin
- [ ] Pantallas de categorías, proveedores y clientes
- [ ] Ventas: buscar producto o escanear código, carrito, cliente y forma de pago. También el historial
- [ ] Envíos: lista por estado, detalle y cambiar estado
- [ ] Movimientos: registrar entrada o salida y ver el kardex de un producto
- [ ] Agregar datos de ventas al inicio
- [ ] Mensaje de confirmación al guardar o borrar
- [ ] Probar con teclado y pasar Lighthouse

## App móvil

- [ ] Decidir con qué hacerla (Ionic con Angular sería lo más fácil porque ya usamos Angular)
- [ ] Login contra la misma API
- [ ] Ver productos y stock
- [ ] Usar la cámara para leer el código de barras
- [ ] GPS y foto para confirmar la entrega de un envío (la tabla `envios` ya tiene `latitud`, `longitud` y `foto_entrega_url`)
- [ ] Endpoint para subir la foto

## Docker y nube

- [x] docker-compose con base de datos, API, web y phpMyAdmin
- [x] Un Dockerfile por servicio
- [ ] Subirlo a un servidor (Railway, Render, un VPS...)
- [ ] HTTPS
- [ ] Configuración de producción: claves nuevas, `CORS_ORIGINS` con el dominio real

## Reportes (mínimo 4, con gráfico y exportar a CSV o PDF)

- [ ] Ventas por día, semana o mes
- [ ] Productos más vendidos
- [ ] Stock bajo y valor del inventario por categoría
- [ ] Envíos por estado y por provincia
- [ ] Si da tiempo: ventas por vendedor o por forma de pago
- [ ] Filtro por fechas

## Seguridad

- [x] JWT con expiración, roles y contraseñas con bcrypt
- [x] Validaciones en el front y en la API
- [x] Claves fuera del código (`.env` y `secrets/`)
- [ ] Limitar intentos de login
- [ ] Que cada usuario pueda cambiar su contraseña
- [ ] Headers de seguridad en la API (ahora solo los pone nginx)

## Documentación y entrega

- [x] README
- [x] Swagger en http://localhost:8080/docs/ (hay que ir actualizándolo)
- [x] Archivo `Data/RESTRequest/api.http` para probar la API
- [ ] Repositorio en Git con commits de todos
- [ ] Documento técnico: introducción, arquitectura, diagramas, modelo E-R, API e instalación
- [ ] Manual de usuario con capturas
- [ ] Video de 10 a 15 minutos
- [ ] Preparar la defensa (cada uno tiene que explicar lo que hizo)

## Orden que vamos a seguir

1. Crear el repo y repartir tareas
2. Ventas y movimientos de inventario
3. Envíos
4. Pantallas de usuarios, clientes, categorías y proveedores
5. Reportes
6. App móvil
7. Subir a la nube
8. Documento, manual y video
