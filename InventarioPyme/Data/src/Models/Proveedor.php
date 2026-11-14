<?php
declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Proveedor extends Model
{
    protected $table = 'proveedores';
    public $timestamps = false;
    protected $fillable = ['nombre', 'cedula_juridica', 'contacto', 'telefono', 'email', 'direccion', 'activo'];
    protected $casts = ['id' => 'integer', 'activo' => 'boolean'];
}
