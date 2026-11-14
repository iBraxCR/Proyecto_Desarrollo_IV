<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\CrudService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

abstract class CrudController
{
    public function __construct(protected readonly CrudService $service)
    {
    }

    public function index(Request $request, Response $response): Response
    {
        $result = $this->service->list($request->getQueryParams());
        return ApiResponse::ok($response, $result['items'], 200, $result['meta']);
    }

    public function show(Request $request, Response $response, array $args): Response
    {
        return ApiResponse::ok($response, $this->service->get((int) $args['id']));
    }

    public function store(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->service->create(self::body($request)), 201);
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        return ApiResponse::ok($response, $this->service->update((int) $args['id'], self::body($request)));
    }

    public function destroy(Request $request, Response $response, array $args): Response
    {
        $this->service->delete((int) $args['id']);
        return ApiResponse::noContent($response);
    }

    protected static function body(Request $request): array
    {
        $body = $request->getParsedBody();
        return is_array($body) ? $body : [];
    }

    protected static function user(Request $request): array
    {
        return $request->getAttribute('user');
    }
}
