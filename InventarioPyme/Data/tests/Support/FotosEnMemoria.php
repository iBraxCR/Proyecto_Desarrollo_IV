<?php
declare(strict_types=1);

namespace Tests\Support;

use App\Core\FotoStorage;

// guarda las fotos en un arreglo en vez del disco
final class FotosEnMemoria extends FotoStorage
{
    public array $archivos = [];

    public function __construct()
    {
        parent::__construct('/no-se-usa');
    }

    public function guardar(string $nombre, string $contenido): void
    {
        $this->archivos[$nombre] = $contenido;
    }

    public function leer(string $nombre): ?string
    {
        return $this->archivos[$nombre] ?? null;
    }

    public function borrar(string $nombre): void
    {
        unset($this->archivos[$nombre]);
    }
}
