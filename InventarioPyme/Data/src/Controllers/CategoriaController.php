<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CategoriaService;

final class CategoriaController extends CrudController
{
    public function __construct(CategoriaService $service)
    {
        parent::__construct($service);
    }
}
