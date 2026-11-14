<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Usuario extends Model
{
    protected $table = 'usuarios';
    public $timestamps = false;
    protected $fillable = ['rol_id', 'nombre_completo', 'email', 'password_hash', 'activo', 'ultimo_acceso'];
    protected $hidden = ['password_hash'];
    protected $casts = ['id' => 'integer', 'rol_id' => 'integer', 'activo' => 'boolean'];

    public function rol(): BelongsTo
    {
        return $this->belongsTo(Rol::class, 'rol_id');
    }
}
