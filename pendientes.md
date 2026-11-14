# Pendientes

Entrega el 02/12/2026. Última revisión: 14/11/2026.

Cada uno se encarga de su módulo completo (base de datos, API, web y pruebas) para que en la defensa
pueda explicar todo lo que hizo. Joschua ya montó la base del proyecto, por eso le toca menos.

## Lo que ya está (Joschua)

- [x] Docker con base de datos, API, web y phpMyAdmin
- [x] Tablas, llaves foráneas y datos de prueba
- [x] Login con JWT, roles y contraseñas con bcrypt
- [x] CRUD en la API de productos, categorías, proveedores, clientes y usuarios
- [x] Pantallas de inicio y productos (listado, crear y editar)
- [x] Pruebas con PHPUnit y Vitest, README y Swagger

---

## Yeremi: ventas y movimientos de inventario

Base de datos
- [ ] Transacción o procedimiento para registrar una venta (que baje el stock, guarde el kardex y los totales al mismo tiempo)
- [ ] Que no se pueda vender si no hay stock suficiente
- [ ] Meter más ventas de prueba para que los reportes tengan datos

API
- [ ] Ventas: crear con varios productos, listar, ver detalle y anular. Al crear revisar stock, rebajar inventario y calcular IVA
- [ ] Movimientos de inventario: entradas, salidas y ajustes, y el historial de cada producto
- [ ] Pruebas de VentaService y MovimientoService
- [ ] Una prueba contra la base real de crear venta

Web
- [ ] Pantalla de venta: buscar producto o escanear código, carrito, cliente y forma de pago
- [ ] Historial de ventas con detalle
- [ ] Registrar entrada o salida y ver el kardex de un producto
- [ ] Agregar datos de ventas en la pantalla de inicio

Reportes
- [ ] Ventas por día, semana o mes (gráfico y exportar)
- [ ] Productos más vendidos (gráfico y exportar)

## Jahiem: envíos y app móvil

API
- [ ] Envíos: CRUD y cambio de estado (Pendiente, En tránsito, Entregado, Devuelto), número de guía y fechas
- [ ] Endpoint para subir la foto de entrega
- [ ] Pruebas de EnvioService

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

## Joschua

- [ ] Crear el repositorio en Git y darles acceso
- [ ] Pantallas de usuarios (solo Admin) y categorías
- [ ] Reporte de stock bajo y valor del inventario por categoría
- [ ] Limitar intentos de login y que cada usuario pueda cambiar su contraseña
- [ ] Subirlo a un servidor (Railway, Render, un VPS...)
- [ ] HTTPS en el servidor
- [ ] Configuración de producción: claves nuevas, `CORS_ORIGINS` con el dominio real
- [ ] Revisar y unir el trabajo de los demás antes de la entrega

## Entre los tres

- [ ] Cada uno actualiza Swagger con sus endpoints
- [ ] Documento técnico: cada uno escribe la parte de su módulo (Joschua hace introducción, arquitectura, modelo E-R e instalación)
- [ ] Manual de usuario con capturas de cada módulo
- [ ] Video de 10 a 15 minutos (cada uno presenta su parte)
- [ ] Todos hacen commits de su propio trabajo
- [ ] Preparar la defensa

## Fechas

1. **16/11**: repo creado y cada uno con su rama
2. **23/11**: ventas, kardex y envíos funcionando en la API y la web
3. **28/11**: reportes, app móvil y pantallas que faltan
4. **30/11**: subido a la nube, documento y manual
5. **01/12**: grabar el video
