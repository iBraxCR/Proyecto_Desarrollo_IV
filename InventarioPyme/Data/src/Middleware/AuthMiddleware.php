<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Exceptions\Errors;
use App\Services\JwtService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface as Handler;

final class AuthMiddleware implements MiddlewareInterface
{
    public function __construct(private readonly JwtService $jwt)
    {
    }

    public function process(Request $request, Handler $handler): Response
    {
        $header = $request->getHeaderLine('Authorization');
        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            throw Errors::unauthorized('Debe iniciar sesión (falta el token).');
        }

        $user = $this->jwt->verify($matches[1]);
        return $handler->handle($request->withAttribute('user', $user));
    }
}
