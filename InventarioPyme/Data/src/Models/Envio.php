<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Envio extends Model
{
    protected $table = 'envios';
    public $timestamps = false;
    protected $fillable = [
        'venta_id', 'transportista', 'numero_guia', 'provincia', 'direccion_entrega', 'costo',
        'estado', 'fecha_envio', 'fecha_entrega', 'latitud', 'longitud', 'foto_entrega_url',
    ];
    protected $casts = [
        'id' => 'integer',
        'venta_id' => 'integer',
        'costo' => 'float',
        'latitud' => 'float',
        'longitud' => 'float',
    ];
    // el nombre del archivo no se muestra, solo la ruta para pedir la foto con token
    protected $hidden = ['foto_entrega_url'];
    protected $appends = ['foto_url'];

    public function venta(): BelongsTo
    {
        return $this->belongsTo(Venta::class, 'venta_id');
    }

    public function getFotoUrlAttribute(): ?string
    {
        return $this->foto_entrega_url ? "/api/envios/{$this->id}/foto" : null;
    }
}
