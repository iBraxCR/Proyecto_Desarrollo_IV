<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\VentaService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class VentaController
{
    public function __construct(private readonly VentaService $ventas)
    {
    }

    public function index(Request $request, Response $response): Response
    {
        $result = $this->ventas->list($request->getQueryParams());
        return ApiResponse::ok($response, $result['items'], 200, $result['meta']);
    }

    public function show(Request $request, Response $response, array $args): Response
    {
        return ApiResponse::ok($response, $this->ventas->get((int) $args['id']));
    }

    public function store(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();
        $user = $request->getAttribute('user');
        $venta = $this->ventas->crear(is_array($body) ? $body : [], (int) $user['id']);
        return ApiResponse::ok($response, $venta, 201);
    }

    public function anular(Request $request, Response $response, array $args): Response
    {
        $user = $request->getAttribute('user');
        return ApiResponse::ok($response, $this->ventas->anular((int) $args['id'], (int) $user['id']));
    }
}
