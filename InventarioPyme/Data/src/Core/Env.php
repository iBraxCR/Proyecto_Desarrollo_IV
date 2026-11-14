<?php
declare(strict_types=1);

namespace App\Core;

use RuntimeException;

final class Env
{
    public static function get(string $name, ?string $default = null): string
    {
        $file = getenv($name . '_FILE');
        if ($file !== false && is_readable($file)) {
            return trim((string) file_get_contents($file));
        }

        $value = getenv($name);
        if ($value !== false && $value !== '') {
            return $value;
        }
        if ($default === null) {
            throw new RuntimeException("Falta la variable de entorno {$name}.");
        }
        return $default;
    }
}
