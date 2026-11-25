<?php
declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\CategoriaController;
use App\Controllers\EnvioController;
use App\Controllers\ClienteController;
use App\Controllers\MovimientoController;
use App\Controllers\ProductoController;
use App\Controllers\ProveedorController;
use App\Controllers\ReporteController;
use App\Controllers\UsuarioController;
use App\Controllers\VentaController;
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
            $private->post('/auth/password', [AuthController::class, 'cambiarPassword']);

            crudRoutes($private, '/categorias', CategoriaController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/proveedores', ProveedorController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/productos', ProductoController::class, ['Admin', 'Bodega']);
            crudRoutes($private, '/clientes', ClienteController::class, ['Admin', 'Vendedor']);

            $vender = RoleMiddleware::only('Admin', 'Vendedor');
            $private->get('/ventas', [VentaController::class, 'index']);
            $private->get('/ventas/{id:[0-9]+}', [VentaController::class, 'show']);
            $private->post('/ventas', [VentaController::class, 'store'])->add($vender);
            $private->post('/ventas/{id:[0-9]+}/anular', [VentaController::class, 'anular'])->add($vender);

            $private->get('/movimientos', [MovimientoController::class, 'index']);
            $private->post('/movimientos', [MovimientoController::class, 'store'])
                ->add(RoleMiddleware::only('Admin', 'Bodega'));

            // envios: ventas los crea, bodega los despacha y confirma la entrega
            crudRoutes($private, '/envios', EnvioController::class, ['Admin', 'Vendedor']);
            $despachar = RoleMiddleware::only('Admin', 'Bodega');
            $private->post('/envios/{id:[0-9]+}/estado', [EnvioController::class, 'estado'])->add($despachar);
            $private->post('/envios/{id:[0-9]+}/foto', [EnvioController::class, 'subirFoto'])->add($despachar);
            $private->get('/envios/{id:[0-9]+}/foto', [EnvioController::class, 'verFoto']);

            $private->get('/reportes/resumen', [ReporteController::class, 'resumen']);
            $private->get('/reportes/ventas', [ReporteController::class, 'ventas']);
            $private->get('/reportes/mas-vendidos', [ReporteController::class, 'masVendidos']);
            $private->get('/reportes/envios', [ReporteController::class, 'envios']);
            $private->get('/reportes/inventario', [ReporteController::class, 'inventario']);

            $private->group('', function (RouteCollectorProxy $admin): void {
                $admin->get('/roles', [UsuarioController::class, 'roles']);
                crudRoutes($admin, '/usuarios', UsuarioController::class, ['Admin']);
            })->add(RoleMiddleware::only('Admin'));
        })->add(AuthMiddleware::class);
    });
};
