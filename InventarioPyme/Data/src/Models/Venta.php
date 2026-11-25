<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Venta extends Model
{
    protected $table = 'ventas';
    public $timestamps = false;
    protected $fillable = [
        'cliente_id', 'usuario_id', 'fecha', 'metodo_pago', 'estado',
        'subtotal', 'impuesto', 'total', 'notas',
    ];
    protected $casts = [
        'id' => 'integer',
        'cliente_id' => 'integer',
        'usuario_id' => 'integer',
        'subtotal' => 'float',
        'impuesto' => 'float',
        'total' => 'float',
    ];

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class, 'cliente_id');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }

    public function envio(): HasOne
    {
        return $this->hasOne(Envio::class, 'venta_id');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetalleVenta::class, 'venta_id');
    }
}
