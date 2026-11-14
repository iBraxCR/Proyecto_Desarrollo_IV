<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Producto extends Model
{
    protected $table = 'productos';
    public $timestamps = false;
    protected $fillable = [
        'categoria_id', 'proveedor_id', 'sku', 'codigo_barras', 'nombre', 'descripcion',
        'precio_compra', 'precio_venta', 'stock', 'stock_minimo', 'imagen_url', 'activo',
    ];
    protected $casts = [
        'id' => 'integer',
        'categoria_id' => 'integer',
        'proveedor_id' => 'integer',
        'precio_compra' => 'float',
        'precio_venta' => 'float',
        'stock' => 'integer',
        'stock_minimo' => 'integer',
        'activo' => 'boolean',
    ];

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }

    public function proveedor(): BelongsTo
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_id');
    }
}
