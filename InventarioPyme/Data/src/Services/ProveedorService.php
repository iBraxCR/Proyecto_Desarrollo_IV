<?php
declare(strict_types=1);

namespace App\Services;

final class ProveedorService extends CrudService
{
    protected function entityName(): string
    {
        return 'Proveedor';
    }

    protected function rules(bool $isUpdate): array
    {
        return [
            'nombre' => 'required|string|min:2|max:150',
            'cedula_juridica' => 'required|string|min:9|max:20',
            'contacto' => 'nullable|string|max:120',
            'telefono' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:150',
            'direccion' => 'nullable|string|max:255',
            'activo' => 'bool',
        ];
    }

    protected function uniqueFields(): array
    {
        return ['cedula_juridica' => 'Ya existe un proveedor con esa cédula jurídica.'];
    }
}
