<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\MovimientoService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class MovimientoController
{
    public function __construct(private readonly MovimientoService $movimientos)
    {
    }

    public function index(Request $request, Response $response): Response
    {
        $result = $this->movimientos->list($request->getQueryParams());
        return ApiResponse::ok($response, $result['items'], 200, $result['meta']);
    }

    public function store(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();
        $user = $request->getAttribute('user');
        $mov = $this->movimientos->registrar(is_array($body) ? $body : [], (int) $user['id']);
        return ApiResponse::ok($response, $mov, 201);
    }
}
