-- Datos de prueba
-- Usuarios (las claves estan en el README):
--   admin@pyme.cr, ventas@pyme.cr, bodega@pyme.cr
SET NAMES utf8mb4;
USE inventario_pyme;

INSERT INTO roles (nombre, descripcion) VALUES
  ('Admin',    'Acceso total: usuarios, catálogos, reportes'),
  ('Vendedor', 'Registra ventas, clientes y envíos'),
  ('Bodega',   'Gestiona productos, stock y despachos');

INSERT INTO usuarios (rol_id, nombre_completo, email, password_hash) VALUES
  (1, 'Administradora General', 'admin@pyme.cr',  '$2a$10$iLE423J7jlJZZhimK/U2g.c2Ab55fkQWIYHIjJhVJhSrlJU9wdMBy'),
  (2, 'Carlos Vendedor',        'ventas@pyme.cr', '$2a$10$BRnkU0vk2G31dAxFCWHc.uolVkt/vZU7b1XQ62w8yDT8kLLcx26.W'),
  (3, 'Laura Bodega',           'bodega@pyme.cr', '$2a$10$GBx0p/2YxH2EP4Tr/RMcd.LrqYiTL88EA5FQ9Ky0.kvMeaMdeE/em');

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Café y bebidas',  'Café de especialidad, tés y bebidas'),
  ('Abarrotes',       'Productos secos y despensa'),
  ('Limpieza',        'Artículos de limpieza para hogar y oficina'),
  ('Papelería',       'Útiles de oficina y escolares'),
  ('Electrónica',     'Accesorios y pequeños dispositivos');

INSERT INTO proveedores (nombre, cedula_juridica, contacto, telefono, email, direccion) VALUES
  ('Beneficio Tarrazú S.A.',      '3-101-456789', 'Ana Mora',     '2546-1100', 'ventas@tarrazu.cr',   'San Marcos de Tarrazú'),
  ('Distribuidora Central Ltda.', '3-102-334455', 'José Vargas',  '2222-8080', 'pedidos@dcentral.cr', 'San José, Barrio Amón'),
  ('Limpio Total S.A.',           '3-101-778899', 'María Solís',  '2440-3030', 'info@limpiototal.cr', 'Alajuela centro'),
  ('TecnoImport CR',              '3-101-990011', 'Diego Rojas',  '2290-4545', 'ventas@tecnoimport.cr','Heredia, Belén');

INSERT INTO productos (categoria_id, proveedor_id, sku, codigo_barras, nombre, precio_compra, precio_venta, stock, stock_minimo) VALUES
  (1, 1, 'CAF-001', '7441001000011', 'Café Tarrazú molido 500 g',       3200, 5200, 80, 15),
  (1, 1, 'CAF-002', '7441001000028', 'Café Tarrazú grano 1 kg',         6100, 9800, 35, 10),
  (1, 2, 'BEB-001', '7441001000035', 'Té verde caja 25 bolsas',          900, 1650, 60, 12),
  (2, 2, 'ABA-001', '7441001000042', 'Arroz 99% grano entero 2 kg',     1450, 2350, 120, 30),
  (2, 2, 'ABA-002', '7441001000059', 'Frijol negro 900 g',              1100, 1800, 90, 25),
  (2, 2, 'ABA-003', '7441001000066', 'Aceite de girasol 1 L',           1700, 2650, 8, 15),
  (3, 3, 'LIM-001', '7441001000073', 'Desinfectante lavanda 3.8 L',     2100, 3900, 40, 10),
  (3, 3, 'LIM-002', '7441001000080', 'Jabón líquido de manos 1 L',      1250, 2300, 5, 12),
  (3, 3, 'LIM-003', '7441001000097', 'Papel higiénico 12 rollos',       3300, 5400, 55, 15),
  (4, 2, 'PAP-001', '7441001000103', 'Resma papel carta 500 hojas',     2600, 3950, 70, 20),
  (4, 2, 'PAP-002', '7441001000110', 'Bolígrafos azules caja 12',        950, 1900, 3, 10),
  (5, 4, 'ELE-001', '7441001000127', 'Audífonos Bluetooth',             8500, 15900, 18, 5),
  (5, 4, 'ELE-002', '7441001000134', 'Cargador USB-C 20 W',             4200, 8900, 25, 8),
  (5, 4, 'ELE-003', '7441001000141', 'Mouse inalámbrico',               3900, 7500, 4, 6),
  (5, 4, 'ELE-004', '7441001000158', 'Cable HDMI 2 m',                  1800, 3900, 30, 8);

INSERT INTO clientes (cedula, nombre_completo, email, telefono, provincia, direccion) VALUES
  ('1-1234-0567', 'María Fernández Rojas',  'maria.fr@correo.cr',  '8811-2233', 'San José',   'Curridabat, Freses'),
  ('2-0456-0789', 'Andrés Quesada Mora',    'aquesada@correo.cr',  '8722-3344', 'Alajuela',   'Grecia centro'),
  ('3-0567-0123', 'Sofía Brenes Chaves',    'sofia.b@correo.cr',   '8633-4455', 'Cartago',    'Paraíso, 200 m sur del parque'),
  ('4-0678-0234', 'Luis Jiménez Castro',    'ljimenez@correo.cr',  '8544-5566', 'Heredia',    'San Pablo, Rincón de Ricardo'),
  ('5-0789-0345', 'Valeria Araya Solano',   'varaya@correo.cr',    '8455-6677', 'Guanacaste', 'Liberia, Barrio Los Ángeles'),
  ('6-0890-0456', 'Pablo Ugalde Vega',      'pugalde@correo.cr',   '8366-7788', 'Puntarenas', 'Esparza centro'),
  ('7-0901-0567', 'Daniela Campos León',    'dcampos@correo.cr',   '8277-8899', 'Limón',      'Guápiles, Pococí'),
  ('3-101-555666', 'Soda La Esquina S.A.',  'soda.esquina@correo.cr','2551-0099','Cartago',   'Tres Ríos, La Unión');

-- ventas de junio a noviembre
INSERT INTO ventas (cliente_id, usuario_id, fecha, metodo_pago, estado) VALUES
  (1, 2, '2026-06-05 10:15:00', 'SINPE',         'Pagada'),
  (2, 2, '2026-06-18 15:40:00', 'Tarjeta',       'Pagada'),
  (3, 2, '2026-07-02 09:05:00', 'Efectivo',      'Pagada'),
  (8, 1, '2026-07-21 11:30:00', 'Transferencia', 'Pagada'),
  (4, 2, '2026-08-08 16:20:00', 'SINPE',         'Pagada'),
  (5, 2, '2026-08-27 13:10:00', 'Tarjeta',       'Anulada'),
  (6, 2, '2026-09-10 10:45:00', 'SINPE',         'Pagada'),
  (7, 2, '2026-09-29 17:00:00', 'Tarjeta',       'Pagada'),
  (8, 1, '2026-10-06 08:50:00', 'Transferencia', 'Pagada'),
  (1, 2, '2026-10-22 14:35:00', 'SINPE',         'Pagada'),
  (2, 2, '2026-11-03 12:00:00', 'Efectivo',      'Pagada'),
  (4, 2, '2026-11-11 18:25:00', 'Tarjeta',       'Pendiente');

INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES
  (1, 1, 2, 5200, 10400), (1, 3, 1, 1650, 1650),
  (2, 12, 1, 15900, 15900), (2, 13, 1, 8900, 8900),
  (3, 4, 3, 2350, 7050), (3, 5, 2, 1800, 3600), (3, 6, 1, 2650, 2650),
  (4, 1, 10, 5200, 52000), (4, 2, 4, 9800, 39200), (4, 9, 5, 5400, 27000),
  (5, 10, 2, 3950, 7900), (5, 11, 3, 1900, 5700),
  (6, 14, 1, 7500, 7500),
  (7, 7, 2, 3900, 7800), (7, 8, 2, 2300, 4600),
  (8, 12, 2, 15900, 31800), (8, 15, 2, 3900, 7800),
  (9, 1, 12, 5200, 62400), (9, 3, 6, 1650, 9900),
  (10, 2, 1, 9800, 9800), (10, 13, 1, 8900, 8900),
  (11, 4, 2, 2350, 4700), (11, 9, 1, 5400, 5400),
  (12, 14, 2, 7500, 15000), (12, 15, 1, 3900, 3900);

-- se calculan los totales con el 13% de IVA
UPDATE ventas v
JOIN (SELECT venta_id, SUM(subtotal) AS sub FROM detalle_ventas GROUP BY venta_id) d ON d.venta_id = v.id
SET v.subtotal = d.sub,
    v.impuesto = ROUND(d.sub * 0.13, 2),
    v.total    = ROUND(d.sub * 1.13, 2);

INSERT INTO envios (venta_id, transportista, numero_guia, provincia, direccion_entrega, costo, estado, fecha_envio, fecha_entrega) VALUES
  (2,  'Correos de Costa Rica', 'CR100200300', 'Alajuela',   'Grecia centro',                 2500, 'Entregado',   '2026-06-19 08:00:00', '2026-06-21 13:00:00'),
  (4,  'Mensajero propio',       NULL,          'Cartago',    'Tres Ríos, La Unión',              0, 'Entregado',   '2026-07-21 14:00:00', '2026-07-21 16:30:00'),
  (7,  'Moovin',                'MV-77812',    'Puntarenas', 'Esparza centro',                3500, 'Entregado',   '2026-09-11 09:00:00', '2026-09-12 11:00:00'),
  (8,  'Correos de Costa Rica', 'CR100200555', 'Limón',      'Guápiles, Pococí',              3000, 'Devuelto',    '2026-09-30 08:00:00', NULL),
  (9,  'Mensajero propio',       NULL,          'Cartago',    'Tres Ríos, La Unión',              0, 'Entregado',   '2026-10-06 13:00:00', '2026-10-06 15:00:00'),
  (10, 'Moovin',                'MV-80144',    'San José',   'Curridabat, Freses',            2000, 'En tránsito', '2026-11-12 10:00:00', NULL),
  (12, 'Correos de Costa Rica',  NULL,          'Heredia',    'San Pablo, Rincón de Ricardo',  2500, 'Pendiente',    NULL,                 NULL);

-- entrada inicial al kardex de cada producto
INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, stock_resultante, motivo, fecha)
SELECT id, 3, 'Entrada', stock, stock, 'Inventario inicial', '2026-06-01 08:00:00' FROM productos;
