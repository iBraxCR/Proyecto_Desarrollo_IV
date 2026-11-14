<?php
declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\CategoriaController;
use App\Controllers\ClienteController;
use App\Controllers\ProductoController;
use App\Controllers\ProveedorController;
use App\Controllers\UsuarioController;
use App\Core\ApiResponse;
use App\Middleware\AuthMiddleware;
use App\Middleware\RoleMiddleware;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;
use Slim\Routing\RouteCollectorProxy;

function crudRoutes(RouteCollectorProxy $group, string $path, string $controller, array $writeRoles): void
{
    $write = new RoleMiddleware($writeRoles);
    $group->group($path, function (RouteCollectorProxy $r) use ($controller, $write): void {
        $r->get('', [$controller, 'index']);
        $r->get('/{id:[0-9]+}', [$controller, 'show']);
        $r->post('', [$controller, 'store'])->add($write);
        $r->put('/{id:[0-9]+}', [$controller, 'update'])->add($write);
        $r->delete('/{id:[0-9]+}', [$controller, 'destroy'])->add($write);
    });
}

return static function (App $app): void {
    $app->get('/', fn (Request $req, Response $res): Response =>
        $res->withHeader('Location', '/docs/')->withStatus(302));

    $app->group('/api', function (RouteCollectorProxy $api): void {
        $api->get('/health', fn (Request $req, Response $res): Response =>
            ApiResponse::ok($res, ['status' => 'ok', 'time' => date(DATE_ATOM)]));

        $api->post('/auth/login', [AuthController::class, 'login']);

        // de aqui para abajo pide token
        $api->group('', function (RouteCollectorProxy $private): void {
            $private->get('/auth/me', [AuthController::class, 'me']);

            crudRoutes($private, '/categorias', CategoriaController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/proveedores', ProveedorController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/productos', ProductoController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/clientes', ClienteController::class, ['Admin', 'Vendedor']);

            $private->group('', function (RouteCollectorProxy $admin): void {
                $admin->get('/roles', [UsuarioController::class, 'roles']);
                crudRoutes($admin, '/usuarios', UsuarioController::class, ['Admin']);
            })->add(RoleMiddleware::only('Admin'));
        })->add(AuthMiddleware::class);
    });
};
