<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\ProductoService;

final class ProductoController extends CrudController
{
    public function __construct(ProductoService $service)
    {
        parent::__construct($service);
    }
}
