<?php
declare(strict_types=1);

use App\Core\ErrorHandler;
use App\Middleware\CorsMiddleware;
use DI\ContainerBuilder;
use Illuminate\Database\Capsule\Manager as Capsule;
use Psr\Http\Message\ResponseFactoryInterface;
use Slim\Factory\AppFactory;

require __DIR__ . '/../../vendor/autoload.php';

date_default_timezone_set('America/Costa_Rica');

$builder = new ContainerBuilder();
$builder->addDefinitions(require __DIR__ . '/container.php');
$container = $builder->build();

// conexion de Eloquent
$container->get(Capsule::class);

AppFactory::setContainer($container);
$app = AppFactory::create();

$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

$debug = $container->get('settings')['debug'];
$errorMiddleware = $app->addErrorMiddleware($debug, true, false);
$errorMiddleware->setDefaultErrorHandler(
    new ErrorHandler($container->get(ResponseFactoryInterface::class), $debug)
);

// CORS va de ultimo para que tambien aplique a los errores
$app->add(CorsMiddleware::class);

(require __DIR__ . '/routes.php')($app);

$app->run();
