# Pendientes

Entrega el 02/12/2026. Última revisión: 23/11/2026.

## Lo que ya está

- [x] Docker con base de datos, API, web y phpMyAdmin
- [x] Tablas, llaves foráneas y datos de prueba
- [x] Login con JWT, roles y contraseñas con bcrypt
- [x] CRUD en la API de productos, categorías, proveedores, clientes y usuarios
- [x] Pantallas de inicio y productos (listado, crear y editar)
- [x] Pruebas con PHPUnit y Vitest, README y Swagger

---

## Ventas y movimientos de inventario

Base de datos
- [x] Transacción para registrar una venta: baja el stock, guarda el kardex y los totales al mismo tiempo (se hace en `VentaService` con `lockForUpdate`, si algo falla no queda nada a medias)
- [x] Que no se pueda vender si no hay stock suficiente
- [x] Más ventas de prueba para los reportes (`db_dump/03_mas_ventas.sql`, junio a noviembre)

API
- [x] Ventas: crear con varios productos, listar, ver detalle y anular. Al crear revisar stock, rebajar inventario y calcular IVA
- [x] Movimientos de inventario: entradas, salidas y ajustes, y el historial de cada producto
- [x] Pruebas de VentaService y MovimientoService
- [x] Una prueba contra la base real de crear venta

Web
- [x] Pantalla de venta: buscar producto o escanear código, carrito, cliente y forma de pago
- [x] Historial de ventas con detalle
- [x] Registrar entrada o salida y ver el kardex de un producto
- [x] Agregar datos de ventas en la pantalla de inicio

Reportes
- [x] Ventas por día, semana o mes (gráfico y exportar)
- [x] Productos más vendidos (gráfico y exportar)

## Envíos y app móvil

API
- [ ] Envíos: CRUD y cambio de estado (Pendiente, En tránsito, Entregado, Devuelto), número de guía y fechas
- [ ] Endpoint para subir la foto de entrega
- [ ] Pruebas de EnvioService
- [ ] Agregar los endpoints de envíos a Swagger

Web
- [ ] Envíos: lista por estado, detalle y cambiar estado
- [ ] Pantallas de clientes y proveedores (copiar la estructura de productos)

App móvil
- [ ] Decidir con qué hacerla (Ionic con Angular sería lo más fácil porque ya usamos Angular)
- [ ] Login contra la misma API
- [ ] Ver productos y stock
- [ ] Usar la cámara para leer el código de barras
- [ ] GPS y foto para confirmar la entrega de un envío (la tabla `envios` ya tiene `latitud`, `longitud` y `foto_entrega_url`)

Reportes
- [ ] Envíos por estado y por provincia (gráfico y exportar)

## Lo demás

- [ ] Crear el repositorio en Git
- [ ] Pantallas de usuarios (solo Admin) y categorías
- [ ] Reporte de stock bajo y valor del inventario por categoría
- [ ] Limitar intentos de login y que cada usuario pueda cambiar su contraseña
- [ ] Subirlo a un servidor (Railway, Render, un VPS...)
- [ ] HTTPS en el servidor
- [ ] Configuración de producción: claves nuevas, `CORS_ORIGINS` con el dominio real

## Entrega

- [ ] Documento técnico: introducción, arquitectura, modelo E-R, instalación y una parte por módulo
- [ ] Manual de usuario con capturas de cada módulo
- [ ] Video de 10 a 15 minutos
- [ ] Preparar la defensa

## Fechas

1. **23/11**: ventas y kardex funcionando en la API y la web ✔
2. **26/11**: envíos en la API y la web
3. **28/11**: reportes, app móvil y pantallas que faltan
4. **30/11**: subido a la nube, documento y manual
5. **01/12**: grabar el video
