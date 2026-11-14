<?php
declare(strict_types=1);

namespace App\Core;

use Psr\Http\Message\ResponseInterface as Response;

final class ApiResponse
{
    private const FLAGS = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION;

    public static function ok(Response $response, mixed $data, int $status = 200, ?array $meta = null): Response
    {
        $payload = ['success' => true, 'data' => $data];
        if ($meta !== null) {
            $payload['meta'] = $meta;
        }
        return self::write($response, $payload, $status);
    }

    public static function error(Response $response, string $message, int $status, array $details = []): Response
    {
        $error = ['message' => $message];
        if ($details !== []) {
            $error['details'] = $details;
        }
        return self::write($response, ['success' => false, 'error' => $error], $status);
    }

    public static function noContent(Response $response): Response
    {
        return $response->withStatus(204);
    }

    private static function write(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write((string) json_encode($payload, self::FLAGS));
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($status);
    }
}
