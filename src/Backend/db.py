import os
from contextlib import contextmanager

import pymysql


DB_CONFIG = {
    "host": os.getenv("MYSQL_HOST", "127.0.0.1"),
    "port": int(os.getenv("MYSQL_PORT", "3306")),
    "user": os.getenv("MYSQL_USER", "root"),
    "password": os.getenv("MYSQL_PASSWORD", ""),
    "database": os.getenv("MYSQL_DATABASE", "datavision_energy"),
    "charset": "utf8mb4",
    "cursorclass": pymysql.cursors.DictCursor,
}


def initialize_database() -> None:
    server_config = {key: value for key, value in DB_CONFIG.items() if key != "database"}
    connection = pymysql.connect(**server_config)
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "CREATE DATABASE IF NOT EXISTS datavision_energy "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        connection.commit()
    finally:
        connection.close()

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS areas (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    nombre VARCHAR(150) NOT NULL UNIQUE,
                    tipo_espacio VARCHAR(80) NULL
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS medidores (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    medidor_id VARCHAR(80) NOT NULL UNIQUE,
                    area_id INT NULL,
                    estado VARCHAR(30) NOT NULL DEFAULT 'Activo',
                    FOREIGN KEY (area_id) REFERENCES areas(id)
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS registros_consumo (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    medidor_id VARCHAR(80) NOT NULL,
                    area VARCHAR(150) NOT NULL,
                    fecha DATETIME NULL,
                    consumo_kwh DECIMAL(12,3) NOT NULL,
                    costo_cop DECIMAL(14,2) NULL,
                    periodo VARCHAR(30) NULL,
                    estado_registro VARCHAR(30) NOT NULL DEFAULT 'Correcto',
                    fecha_carga TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_registros_fecha (fecha),
                    INDEX idx_registros_area (area)
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS usuarios (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    nombre VARCHAR(150) NOT NULL,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    password_hash VARCHAR(255) NOT NULL,
                    rol VARCHAR(60) NOT NULL DEFAULT 'Administrador',
                    activo BOOLEAN NOT NULL DEFAULT TRUE,
                    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS sesiones (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    usuario_id BIGINT NOT NULL,
                    token_hash VARCHAR(64) NOT NULL UNIQUE,
                    expires_at DATETIME NOT NULL,
                    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
                )
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS recuperaciones_password (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    usuario_id BIGINT NOT NULL,
                    token_hash VARCHAR(64) NOT NULL UNIQUE,
                    expires_at DATETIME NOT NULL,
                    usado BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
                )
                """
            )
        connection.commit()


@contextmanager
def get_connection():
    connection = pymysql.connect(**DB_CONFIG)
    try:
        yield connection
    finally:
        connection.close()
