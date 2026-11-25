<?php
declare(strict_types=1);

namespace App\Core;

use RuntimeException;

// guarda las fotos de entrega fuera de public/ para que solo se vean con token
class FotoStorage
{
    public function __construct(private readonly string $carpeta)
    {
    }

    public function guardar(string $nombre, string $contenido): void
    {
        if (!is_dir($this->carpeta) && !mkdir($this->carpeta, 0775, true) && !is_dir($this->carpeta)) {
            throw new RuntimeException("No se pudo crear la carpeta {$this->carpeta}");
        }
        if (file_put_contents($this->ruta($nombre), $contenido) === false) {
            throw new RuntimeException("No se pudo guardar la foto {$nombre}");
        }
    }

    public function leer(string $nombre): ?string
    {
        $ruta = $this->ruta($nombre);
        return is_file($ruta) ? (string) file_get_contents($ruta) : null;
    }

    public function borrar(string $nombre): void
    {
        $ruta = $this->ruta($nombre);
        if (is_file($ruta)) {
            unlink($ruta);
        }
    }

    private function ruta(string $nombre): string
    {
        // basename por si acaso, el nombre siempre lo genera el servicio
        return $this->carpeta . '/' . basename($nombre);
    }
}
