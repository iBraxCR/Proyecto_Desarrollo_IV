# Pendientes

Entrega el 02/12/2026. Última revisión: 24/11/2026.

## Lo que ya está

- [x] Docker con base de datos, API, web y phpMyAdmin, cada uno en su contenedor (`Data/Dockerfile` y `Presentation/Dockerfile`)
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
- [x] Envíos: CRUD y cambio de estado (Pendiente, En tránsito, Entregado, Devuelto), número de guía y fechas
- [x] Endpoint para subir la foto de entrega (se guarda fuera de public, en el volumen `fotos_entrega`)
- [x] Pruebas de EnvioService
- [x] Agregar los endpoints de envíos a Swagger y a api.http

Web
- [x] Envíos: lista por estado, detalle y cambiar estado (se crean desde el detalle de la venta; en la web ya se puede guardar el GPS y subir la foto)
- [x] Pantalla de clientes (lista, buscar, filtrar por provincia, crear, editar y quitar)
- [x] Pantalla de proveedores (lista, buscar, activos/inactivos, crear, editar y quitar)

App móvil
- [x] Hecha con Ionic + Angular + Capacitor, en `Mobile/`
- [x] Login contra la misma API (la sesión queda guardada en el celular)
- [x] La app encuentra el servidor sola, ya no se escribe la dirección
- [x] Ver productos y stock, y registrar entradas, salidas y conteos
- [x] Buscar producto por código de barras o SKU (se quitó el escáner con cámara; la cámara queda para la foto de entrega)
- [x] GPS y foto para confirmar la entrega de un envío
- [x] Barra de estado del celular con iconos oscuros (antes no se veía la hora)
- [x] Apunta al servidor publicado por https (probada en el emulador contra la VPS con Bodega: productos y envíos) (24/11)
- [x] Arreglado: después de volver a entrar con la sesión vencida la lista seguía diciendo "Token inválido" (24/11)
- No se prueba en un celular de verdad: tengo iPhone y la app es para Android. La cámara y el GPS solo se vieron en el emulador

Reportes
- [x] Envíos por estado y por provincia (gráfico, tabla y exportar)

## Lo demás

- [ ] Crear el repositorio en Git (el enunciado pide commits de todos los miembros: avisarle al profe que quedé solo)
- [x] Pantallas de usuarios (solo Admin) y categorías
- [x] Reporte de stock bajo y valor del inventario por categoría
- [x] Limitar intentos de login (5 en 15 min) y que cada usuario pueda cambiar su contraseña ("Mi cuenta")
- [x] Swagger y api.http con los endpoints nuevos
- [x] Subido al VPS: https://joschua.treecodes.net/desarrollo/ con HTTPS y Cloudflare (24/11)
- [x] Web bajo el prefijo /desarrollo/ (BASE_HREF), Swagger y redirects arreglados, CORS para la app (24/11)
- [x] APK compilado con el dominio (24/11)
- Las contraseñas de prueba se quedan así (es una demo, se muestran en el login). Los envíos de prueba se quedan
- [ ] Hacer commit de los cambios: están sin commit en la VPS y en la compu. Hacerlo desde un solo lado
  (los 2 archivos del login de la app y el mensaje de error solo están en la compu)

## Entrega

- [x] Documento técnico: introducción, arquitectura, modelo E-R, API, seguridad, pruebas e instalación
- [x] Manual de usuario con capturas de la web y la app
- [x] Word y PDF actualizados con los 4 contenedores, la búsqueda por código y el servidor automático (24/11)
- [x] Documento técnico (7.6 Servidor publicado), manual, README y guion con la dirección del servidor (24/11).
  Los Word están en Descargas (`Inventario PYME - ... - Joschua.docx`) y los PDF ya copiados a `docs/`
- [x] Guion para el video (`docs/guion-video.md`)
- [ ] Video de 10 a 15 minutos
- [ ] Preparar la defensa

## Fechas

1. **23/11**: ventas y kardex funcionando en la API y la web ✔
2. **26/11**: envíos en la API y la web ✔
3. **28/11**: reportes, app móvil y pantallas que faltan ✔ (24/11)
4. **30/11**: subido a la nube ✔ (24/11), documento y manual ✔
5. **01/12**: grabar el video
