<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MovimientoInventario extends Model
{
    protected $table = 'movimientos_inventario';
    public $timestamps = false;
    protected $fillable = ['producto_id', 'usuario_id', 'venta_id', 'tipo', 'cantidad', 'stock_resultante', 'motivo', 'fecha'];
    protected $casts = [
        'id' => 'integer',
        'producto_id' => 'integer',
        'usuario_id' => 'integer',
        'venta_id' => 'integer',
        'cantidad' => 'integer',
        'stock_resultante' => 'integer',
    ];

    public function producto(): BelongsTo
    {
        return $this->belongsTo(Producto::class, 'producto_id');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }
}
