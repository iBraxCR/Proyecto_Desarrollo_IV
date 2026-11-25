# Guion del video (10 a 15 minutos)

Idea: mostrar que funciona, no leer diapositivas. Tener Docker ya levantado, la web abierta con Admin,
el emulador con la app abierta y VS Code con el proyecto.

## 0:00 – 1:00 · Presentación

- Nombre, curso y proyecto: Inventario PYME, para manejar inventario, ventas y envíos de una tienda pequeña.
- Las tres partes: API, web y app de celular, todo con Docker.

## 1:00 – 3:00 · Docker y cómo se levanta

- Mostrar `docker-compose.yml`: los 4 contenedores (MySQL, API, web y phpMyAdmin), los volúmenes y el secret de la contraseña.
- Mostrar los Dockerfile: `Data/Dockerfile` (Apache con PHP y la API) y `Presentation/Dockerfile` (compila Angular y lo sirve con nginx).
- Mostrar `Presentation/nginx.conf`: cómo nginx pasa `/api` al contenedor de la API.
- En la terminal: `docker-compose down` y `docker-compose up -d`, luego `docker-compose ps` para ver que quedan "healthy".
- Abrir https://joschua.treecodes.net/desarrollo/docs/ (Swagger) y, en la compu, http://localhost:8000/phpmyadmin/ con las tablas
  (en el servidor phpMyAdmin no se publica).

## 3:00 – 5:00 · API por dentro

- Abrir `routes.php`: rutas públicas, rutas con token y rutas por rol.
- Seguir una venta de punta a punta: `VentaController` → `VentaService` (valida stock, calcula IVA, todo en una transacción) → `VentaRepository`.
- Mostrar el formato de respuesta y un error 422 en Swagger (mandar una venta sin productos).
- Correr las pruebas: `docker exec inventario_api vendor/bin/phpunit --testdox` (72 pruebas).

## 5:00 – 9:00 · Web

1. Login con un correo equivocado 5 veces: sale el bloqueo. Después entrar con Admin.
2. Inicio con los números del día y del mes.
3. Hacer una venta: buscar producto, cambiar cantidad, elegir cliente y forma de pago. Ver que el stock bajó en Productos y que apareció en Movimientos.
4. Desde el detalle de la venta, crear el envío.
5. Reportes: cambiar el rango de fechas, ver tabla, exportar un CSV y abrirlo.
6. Usuarios: crear un vendedor. Salir y entrar con él para mostrar que no ve Usuarios ni Proveedores.
7. Mostrar rápido en el código: `roleGuard` en `app.routes.ts`, el interceptor que pone el token y un formulario con Signal Forms.

## 9:00 – 12:00 · App del celular

1. Login en el emulador (o en el celular): solo correo y contraseña, el servidor lo encuentra sola.
2. Productos con stock bajo; registrar un conteo con "Contar".
3. Buscar un producto escribiendo su código de barras en la pestaña "Código".
4. Envíos: abrir el envío que se creó en la web, marcar "Salió", tomar la foto y confirmar la entrega con GPS.
5. Volver a la web y mostrar el envío entregado con la foto y la ubicación en el mapa.

## 12:00 – 13:00 · Cierre

- Lo que más costó y lo que se aprendió (por ejemplo: la transacción de la venta, subir fotos de forma segura, que el celular se conecte a Docker).
- Dónde está la documentación: README, Swagger, documento técnico y manual.

## Notas para la defensa

Preguntas que probablemente hagan y qué responder:

- **¿Por qué capas?** El controlador solo recibe y responde; las reglas están en el servicio, y el servicio no sabe de MySQL porque usa una interfaz de repositorio. Por eso las pruebas usan repositorios en memoria.
- **¿Cómo funciona el JWT?** Al hacer login la API firma un token con el id, el rol y el vencimiento (8 h). La web lo guarda y el interceptor lo manda en cada petición. `AuthMiddleware` revisa la firma y `RoleMiddleware` el rol.
- **¿Qué pasa si dos personas venden el último producto al mismo tiempo?** La venta bloquea las filas de los productos (`lockForUpdate`) dentro de una transacción, así que la segunda ve el stock ya rebajado y le sale el error de stock insuficiente.
- **¿Por qué no se borra una venta?** Se anula: el stock vuelve y queda registrado en el kardex. Borrar haría perder la historia.
- **¿Dónde se guardan las contraseñas?** Solo el hash con bcrypt (`password_hash`). Nadie puede ver la contraseña, ni el admin.
- **¿Cómo se protegen las fotos?** Están fuera de la carpeta pública y solo se ven pidiéndolas a la API con un token. Se revisa que sean imágenes de verdad y que no pasen de 5 MB.
- **¿Qué hardware usa la app?** Cámara (foto de entrega), GPS (ubicación de la entrega) y almacenamiento local (sesión y servidor).
- **Normalización:** tercera forma normal; la única copia es el precio en el detalle de la venta, a propósito, para que no cambie si después cambia el precio del producto.
