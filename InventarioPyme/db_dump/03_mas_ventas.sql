-- Mas ventas de prueba para que los reportes tengan datos (junio a noviembre)
-- Son ventas viejas, por eso no rebajan el stock actual.
-- Si la base ya existe se puede correr a mano desde phpMyAdmin.
SET NAMES utf8mb4;
USE inventario_pyme;

-- una venta cada 2 dias aprox, con cliente, vendedor y metodo de pago variados
INSERT INTO ventas (cliente_id, usuario_id, fecha, metodo_pago, estado)
WITH RECURSIVE n AS (
    SELECT 1 AS i
    UNION ALL
    SELECT i + 1 FROM n WHERE i < 85
)
SELECT
    1 + (i * 7) % 8,
    IF(i % 3 = 0, 1, 2),
    TIMESTAMP('2026-06-01 08:30:00') + INTERVAL (i * 2) DAY + INTERVAL ((i * 37) % 540) MINUTE,
    ELT(1 + (i % 4), 'Efectivo', 'Tarjeta', 'SINPE', 'Transferencia'),
    IF(i % 17 = 0, 'Anulada', 'Pagada')
FROM n;

-- de 1 a 3 productos por venta
INSERT IGNORE INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
SELECT v.id, p.id, 1 + (v.id + k.k) % 4, p.precio_venta, p.precio_venta * (1 + (v.id + k.k) % 4)
FROM ventas v
JOIN (SELECT 1 AS k UNION ALL SELECT 2 UNION ALL SELECT 3) k ON k.k <= 1 + v.id % 3
JOIN productos p ON p.id = 1 + (v.id * (2 * k.k + 1) + k.k * 5) % 15
WHERE v.id > 12;

UPDATE ventas v
JOIN (SELECT venta_id, SUM(subtotal) AS sub FROM detalle_ventas GROUP BY venta_id) d ON d.venta_id = v.id
SET v.subtotal = d.sub,
    v.impuesto = ROUND(d.sub * 0.13, 2),
    v.total    = ROUND(d.sub * 1.13, 2)
WHERE v.id > 12;
