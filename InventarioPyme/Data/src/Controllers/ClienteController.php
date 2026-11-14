<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\ClienteService;

final class ClienteController extends CrudController
{
    public function __construct(ClienteService $service)
    {
        parent::__construct($service);
    }
}
