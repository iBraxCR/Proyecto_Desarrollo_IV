<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\ProveedorService;

final class ProveedorController extends CrudController
{
    public function __construct(ProveedorService $service)
    {
        parent::__construct($service);
    }
}
