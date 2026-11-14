<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Exceptions\Errors;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface as Handler;

final class RoleMiddleware implements MiddlewareInterface
{
    public function __construct(private readonly array $allowed)
    {
    }

    public static function only(string ...$roles): self
    {
        return new self(array_values($roles));
    }

    public function process(Request $request, Handler $handler): Response
    {
        $user = $request->getAttribute('user');
        if (!is_array($user) || !in_array($user['rol'] ?? '', $this->allowed, true)) {
            throw Errors::forbidden();
        }
        return $handler->handle($request);
    }
}
