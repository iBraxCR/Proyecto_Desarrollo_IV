-- Base de datos del proyecto Inventario PYME
-- Docker corre este archivo la primera vez que se crea el contenedor
SET NAMES utf8mb4;
SET time_zone = '-06:00';

CREATE DATABASE IF NOT EXISTS inventario_pyme
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventario_pyme;

-- Seguridad
CREATE TABLE roles (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(30)  NOT NULL,
    descripcion VARCHAR(150) NULL,
    CONSTRAINT uq_roles_nombre UNIQUE (nombre)
) ENGINE=InnoDB;

CREATE TABLE usuarios (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rol_id          INT UNSIGNED NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    email           VARCHAR(150) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    activo          TINYINT(1)   NOT NULL DEFAULT 1,
    ultimo_acceso   DATETIME     NULL,
    creado_en       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_usuarios_email UNIQUE (email),
    CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Catálogos
CREATE TABLE categorias (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(80)  NOT NULL,
    descripcion VARCHAR(255) NULL,
    CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
) ENGINE=InnoDB;

CREATE TABLE proveedores (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(150) NOT NULL,
    cedula_juridica VARCHAR(20)  NOT NULL,
    contacto        VARCHAR(120) NULL,
    telefono        VARCHAR(20)  NULL,
    email           VARCHAR(150) NULL,
    direccion       VARCHAR(255) NULL,
    activo          TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT uq_proveedores_cedula UNIQUE (cedula_juridica)
) ENGINE=InnoDB;

CREATE TABLE productos (
    id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    categoria_id   INT UNSIGNED  NOT NULL,
    proveedor_id   INT UNSIGNED  NULL,
    sku            VARCHAR(40)   NOT NULL,
    codigo_barras  VARCHAR(50)   NULL,
    nombre         VARCHAR(150)  NOT NULL,
    descripcion    TEXT          NULL,
    precio_compra  DECIMAL(12,2) NOT NULL DEFAULT 0,
    precio_venta   DECIMAL(12,2) NOT NULL,
    stock          INT           NOT NULL DEFAULT 0,
    stock_minimo   INT           NOT NULL DEFAULT 0,
    imagen_url     VARCHAR(255)  NULL,
    activo         TINYINT(1)    NOT NULL DEFAULT 1,
    creado_en      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_productos_sku UNIQUE (sku),
    CONSTRAINT uq_productos_barras UNIQUE (codigo_barras),
    CONSTRAINT ck_productos_precios CHECK (precio_venta >= 0 AND precio_compra >= 0),
    CONSTRAINT ck_productos_stock CHECK (stock >= 0 AND stock_minimo >= 0),
    CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_productos_proveedor FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX ix_productos_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE clientes (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    cedula          VARCHAR(20)  NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    email           VARCHAR(150) NULL,
    telefono        VARCHAR(20)  NULL,
    provincia       ENUM('San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón') NULL,
    direccion       VARCHAR(255) NULL,
    creado_en       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_clientes_cedula UNIQUE (cedula)
) ENGINE=InnoDB;

-- Operación: ventas, detalle, envíos y kardex
CREATE TABLE ventas (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    cliente_id  INT UNSIGNED  NOT NULL,
    usuario_id  INT UNSIGNED  NOT NULL,
    fecha       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metodo_pago ENUM('Efectivo','Tarjeta','SINPE','Transferencia') NOT NULL,
    estado      ENUM('Pendiente','Pagada','Anulada') NOT NULL DEFAULT 'Pagada',
    subtotal    DECIMAL(12,2) NOT NULL DEFAULT 0,
    impuesto    DECIMAL(12,2) NOT NULL DEFAULT 0,
    total       DECIMAL(12,2) NOT NULL DEFAULT 0,
    notas       VARCHAR(255)  NULL,
    CONSTRAINT fk_ventas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_ventas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX ix_ventas_fecha (fecha)
) ENGINE=InnoDB;

CREATE TABLE detalle_ventas (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    venta_id        INT UNSIGNED  NOT NULL,
    producto_id     INT UNSIGNED  NOT NULL,
    cantidad        INT           NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    subtotal        DECIMAL(12,2) NOT NULL,
    CONSTRAINT uq_detalle_venta_producto UNIQUE (venta_id, producto_id),
    CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0),
    CONSTRAINT fk_detalle_venta FOREIGN KEY (venta_id) REFERENCES ventas(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES productos(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE envios (
    id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    venta_id          INT UNSIGNED  NOT NULL,
    transportista     ENUM('Correos de Costa Rica','Moovin','Mensajero propio','Retiro en tienda') NOT NULL,
    numero_guia       VARCHAR(60)   NULL,
    provincia         ENUM('San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón') NOT NULL,
    direccion_entrega VARCHAR(255)  NOT NULL,
    costo             DECIMAL(12,2) NOT NULL DEFAULT 0,
    estado            ENUM('Pendiente','En tránsito','Entregado','Devuelto') NOT NULL DEFAULT 'Pendiente',
    fecha_envio       DATETIME      NULL,
    fecha_entrega     DATETIME      NULL,
    latitud           DECIMAL(10,7) NULL,  -- se llenará desde la app móvil (GPS)
    longitud          DECIMAL(10,7) NULL,
    foto_entrega_url  VARCHAR(255)  NULL,  -- evidencia con cámara desde la app móvil
    CONSTRAINT uq_envios_venta UNIQUE (venta_id),
    CONSTRAINT fk_envios_venta FOREIGN KEY (venta_id) REFERENCES ventas(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE movimientos_inventario (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    producto_id INT UNSIGNED NOT NULL,
    usuario_id  INT UNSIGNED NOT NULL,
    venta_id    INT UNSIGNED NULL,
    tipo        ENUM('Entrada','Salida','Ajuste') NOT NULL,
    cantidad    INT          NOT NULL,
    stock_resultante INT     NOT NULL,
    motivo      VARCHAR(255) NULL,
    fecha       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mov_producto FOREIGN KEY (producto_id) REFERENCES productos(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_venta FOREIGN KEY (venta_id) REFERENCES ventas(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX ix_mov_fecha (fecha)
) ENGINE=InnoDB;

-- Vista de apoyo para reportes
CREATE VIEW vw_productos_stock_bajo AS
SELECT p.id, p.sku, p.nombre, c.nombre AS categoria, p.stock, p.stock_minimo
FROM productos p
JOIN categorias c ON c.id = p.categoria_id
WHERE p.activo = 1 AND p.stock <= p.stock_minimo;
