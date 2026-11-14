<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;

final class ProductoService extends CrudService
{
    protected function entityName(): string
    {
        return 'Producto';
    }

    protected function rules(bool $isUpdate): array
    {
        $rules = [
            'categoria_id' => 'required|int|min:1',
            'proveedor_id' => 'nullable|int|min:1',
            'sku' => 'required|string|min:3|max:40',
            'codigo_barras' => 'nullable|string|max:50',
            'nombre' => 'required|string|min:2|max:150',
            'descripcion' => 'nullable|string|max:2000',
            'precio_compra' => 'numeric|min:0|max:9999999999',
            'precio_venta' => 'required|numeric|min:0|max:9999999999',
            'stock_minimo' => 'int|min:0',
            'imagen_url' => 'nullable|string|max:255',
            'activo' => 'bool',
        ];

        // el stock solo se pone al crear, despues se mueve con el kardex
        if (!$isUpdate) {
            $rules['stock'] = 'int|min:0';
        }

        return $rules;
    }

    protected function uniqueFields(): array
    {
        return [
            'sku' => 'Ya existe un producto con ese SKU.',
            'codigo_barras' => 'Ya existe un producto con ese código de barras.',
        ];
    }

    protected function prepare(array $data, ?array $current): array
    {
        if (isset($data['sku'])) {
            $data['sku'] = strtoupper($data['sku']);
        }

        $compra = $data['precio_compra'] ?? $current['precio_compra'] ?? 0;
        $venta = $data['precio_venta'] ?? $current['precio_venta'] ?? 0;
        if ($venta < $compra) {
            throw Errors::validation(
                ['precio_venta' => 'El precio de venta no puede ser menor al precio de compra.'],
            );
        }

        return $data;
    }
}
