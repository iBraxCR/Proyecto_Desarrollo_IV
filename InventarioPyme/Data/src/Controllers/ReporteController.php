<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\ReporteService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class ReporteController
{
    public function __construct(private readonly ReporteService $reportes)
    {
    }

    public function ventas(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->reportes->ventasPorPeriodo($request->getQueryParams()));
    }

    public function masVendidos(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->reportes->masVendidos($request->getQueryParams()));
    }

    public function envios(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->reportes->envios($request->getQueryParams()));
    }

    public function inventario(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->reportes->inventario());
    }

    public function resumen(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->reportes->resumen());
    }
}
