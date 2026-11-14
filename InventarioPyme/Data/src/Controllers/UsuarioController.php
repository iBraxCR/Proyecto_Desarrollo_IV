<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\UsuarioService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class UsuarioController extends CrudController
{
    public function __construct(private readonly UsuarioService $usuarios)
    {
        parent::__construct($usuarios);
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $data = $this->usuarios->updateAs((int) $args['id'], self::body($request), self::user($request)['id']);
        return ApiResponse::ok($response, $data);
    }

    public function destroy(Request $request, Response $response, array $args): Response
    {
        $this->usuarios->deleteAs((int) $args['id'], self::user($request)['id']);
        return ApiResponse::noContent($response);
    }

    public function roles(Request $request, Response $response): Response
    {
        return ApiResponse::ok($response, $this->usuarios->roles());
    }
}
