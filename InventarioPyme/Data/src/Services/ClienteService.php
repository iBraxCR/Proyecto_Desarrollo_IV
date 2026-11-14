<?php
declare(strict_types=1);

namespace App\Services;

final class ClienteService extends CrudService
{
    public const PROVINCIAS = 'San José,Alajuela,Cartago,Heredia,Guanacaste,Puntarenas,Limón';

    protected function entityName(): string
    {
        return 'Cliente';
    }

    protected function rules(bool $isUpdate): array
    {
        return [
            'cedula' => 'required|string|min:9|max:20',
            'nombre_completo' => 'required|string|min:3|max:150',
            'email' => 'nullable|email|max:150',
            'telefono' => 'nullable|string|max:20',
            'provincia' => 'nullable|string|in:' . self::PROVINCIAS,
            'direccion' => 'nullable|string|max:255',
        ];
    }

    protected function uniqueFields(): array
    {
        return ['cedula' => 'Ya existe un cliente con esa cédula.'];
    }
}
