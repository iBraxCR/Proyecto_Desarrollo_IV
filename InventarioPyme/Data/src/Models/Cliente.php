<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    protected $table = 'clientes';
    public $timestamps = false;
    protected $fillable = ['cedula', 'nombre_completo', 'email', 'telefono', 'provincia', 'direccion'];
    protected $casts = ['id' => 'integer'];
}
