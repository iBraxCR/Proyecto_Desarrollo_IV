<?php
declare(strict_types=1);

use App\Core\Env;
use App\Core\FotoStorage;
use App\Repositories\EnvioRepository;
use App\Repositories\EnvioRepositoryInterface;
use App\Middleware\AuthMiddleware;
use App\Middleware\CorsMiddleware;
use App\Repositories\CategoriaRepository;
use App\Repositories\ClienteRepository;
use App\Repositories\MovimientoRepository;
use App\Repositories\MovimientoRepositoryInterface;
use App\Repositories\ProductoRepository;
use App\Repositories\IntentosLoginInterface;
use App\Repositories\IntentosLoginRepository;
use App\Repositories\ReporteRepository;
use App\Repositories\ReporteRepositoryInterface;
use App\Repositories\VentaRepository;
use App\Repositories\VentaRepositoryInterface;
use App\Repositories\ProveedorRepository;
use App\Repositories\UsuarioRepository;
use App\Repositories\UsuarioRepositoryInterface;
use App\Services\CategoriaService;
use App\Services\ClienteService;
use App\Services\JwtService;
use App\Services\ProductoService;
use App\Services\ProveedorService;
use Illuminate\Database\Capsule\Manager as Capsule;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseFactoryInterface;
use Slim\Psr7\Factory\ResponseFactory;

use function DI\autowire;
use function DI\get;

return [
    'settings' => [
        'debug' => Env::get('APP_DEBUG', 'false') === 'true',
        'cors_origins' => array_map('trim', explode(',', Env::get('CORS_ORIGINS', 'http://localhost:4200'))),
        'jwt_ttl' => (int) Env::get('JWT_TTL', '28800'),
    ],

    Capsule::class => static function (): Capsule {
        $capsule = new Capsule();
        $capsule->addConnection([
            'driver' => 'mysql',
            'host' => Env::get('DB_HOST', 'db'),
            'port' => Env::get('DB_PORT', '3306'),
            'database' => Env::get('DB_NAME', 'inventario_pyme'),
            'username' => Env::get('DB_USER'),
            'password' => Env::get('DB_PASSWORD'),
            'charset' => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
            'timezone' => '-06:00',
        ]);
        $capsule->setAsGlobal();
        $capsule->bootEloquent();
        return $capsule;
    },

    ResponseFactoryInterface::class => autowire(ResponseFactory::class),

    JwtService::class => static fn(ContainerInterface $c): JwtService =>
        new JwtService(Env::get('JWT_SECRET'), $c->get('settings')['jwt_ttl']),

    AuthMiddleware::class => autowire(),

    CorsMiddleware::class => static fn(ContainerInterface $c): CorsMiddleware =>
        new CorsMiddleware($c->get('settings')['cors_origins'], $c->get(ResponseFactoryInterface::class)),

    // servicios con su repositorio
    UsuarioRepositoryInterface::class => get(UsuarioRepository::class),
    IntentosLoginInterface::class => get(IntentosLoginRepository::class),
    CategoriaService::class => autowire()->constructor(get(CategoriaRepository::class)),
    ProveedorService::class => autowire()->constructor(get(ProveedorRepository::class)),
    ClienteService::class => autowire()->constructor(get(ClienteRepository::class)),
    ProductoService::class => autowire()->constructor(get(ProductoRepository::class)),
    MovimientoRepositoryInterface::class => get(MovimientoRepository::class),
    VentaRepositoryInterface::class => get(VentaRepository::class),
    ReporteRepositoryInterface::class => get(ReporteRepository::class),
    EnvioRepositoryInterface::class => get(EnvioRepository::class),
    FotoStorage::class => static fn(): FotoStorage =>
        new FotoStorage(Env::get('FOTOS_DIR', dirname(__DIR__, 2) . '/storage/envios')),
];
