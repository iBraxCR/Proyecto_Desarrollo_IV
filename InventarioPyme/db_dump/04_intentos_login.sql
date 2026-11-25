-- intentos de login fallidos: 5 en 15 minutos y se bloquea ese correo un rato
-- (se puede correr sobre una base que ya existe)
USE inventario_pyme;

CREATE TABLE IF NOT EXISTS intentos_login (
    id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email  VARCHAR(150) NOT NULL,
    ip     VARCHAR(45)  NOT NULL DEFAULT '',
    fecha  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX ix_intentos_email_fecha (email, fecha)
) ENGINE=InnoDB;
