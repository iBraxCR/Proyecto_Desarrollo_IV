<?php
declare(strict_types=1);

namespace App\Core;

use App\Core\Exceptions\ApiException;
use Psr\Http\Message\ResponseFactoryInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Exception\HttpException;
use Throwable;

final class ErrorHandler
{
    public function __construct(
        private readonly ResponseFactoryInterface $responseFactory,
        private readonly bool $showDetails = false,
    ) {
    }

    public function __invoke(
        Request $request,
        Throwable $exception,
        bool $displayErrorDetails,
        bool $logErrors,
        bool $logErrorDetails,
    ): Response {
        $response = $this->responseFactory->createResponse();

        if ($exception instanceof ApiException) {
            return ApiResponse::error($response, $exception->getMessage(), $exception->status(), $exception->details());
        }

        if ($exception instanceof HttpException) {
            $code = $exception->getCode();
            $message = match ($code) {
                404 => 'Ruta no encontrada.',
                405 => 'Método HTTP no permitido para esta ruta.',
                default => $exception->getMessage(),
            };
            return ApiResponse::error($response, $message, $code);
        }

        error_log(sprintf(
            '[API] %s %s -> %s: %s en %s:%d',
            $request->getMethod(),
            (string) $request->getUri()->getPath(),
            $exception::class,
            $exception->getMessage(),
            $exception->getFile(),
            $exception->getLine(),
        ));

        $message = $this->showDetails ? $exception->getMessage() : 'Error interno del servidor.';
        return ApiResponse::error($response, $message, 500);
    }
}
