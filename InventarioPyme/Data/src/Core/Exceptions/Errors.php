<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

final class Errors
{
    public static function validation(array $details, string $message = 'Los datos enviados no son válidos.'): ApiException
    {
        return new ApiException($message, 422, $details);
    }

    public static function notFound(string $message = 'Recurso no encontrado.'): ApiException
    {
        return new ApiException($message, 404);
    }

    public static function conflict(string $message): ApiException
    {
        return new ApiException($message, 409);
    }

    public static function unauthorized(string $message = 'Credenciales inválidas.'): ApiException
    {
        return new ApiException($message, 401);
    }

    public static function forbidden(string $message = 'No tiene permisos para esta acción.'): ApiException
    {
        return new ApiException($message, 403);
    }

    public static function tooManyRequests(string $message): ApiException
    {
        return new ApiException($message, 429);
    }

    public static function badRequest(string $message): ApiException
    {
        return new ApiException($message, 400);
    }
}
