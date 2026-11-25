<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Core\Exceptions\Errors;
use App\Services\EnvioService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Message\UploadedFileInterface;

final class EnvioController extends CrudController
{
    public function __construct(private readonly EnvioService $envios)
    {
        parent::__construct($envios);
    }

    public function estado(Request $request, Response $response, array $args): Response
    {
        return ApiResponse::ok($response, $this->envios->cambiarEstado((int) $args['id'], self::body($request)));
    }

    public function subirFoto(Request $request, Response $response, array $args): Response
    {
        $archivo = $request->getUploadedFiles()['foto'] ?? null;
        if (!$archivo instanceof UploadedFileInterface) {
            throw Errors::validation(['foto' => 'Adjunte la foto en el campo "foto".']);
        }
        if ($archivo->getError() !== UPLOAD_ERR_OK) {
            $grande = in_array($archivo->getError(), [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
            throw Errors::validation(['foto' => $grande ? 'La foto debe pesar menos de 5 MB.' : 'No se pudo recibir la foto.']);
        }
        if (($archivo->getSize() ?? 0) > EnvioService::FOTO_MAX_BYTES) {
            throw Errors::validation(['foto' => 'La foto debe pesar menos de 5 MB.']);
        }

        $envio = $this->envios->registrarFoto((int) $args['id'], (string) $archivo->getStream());
        return ApiResponse::ok($response, $envio);
    }

    public function verFoto(Request $request, Response $response, array $args): Response
    {
        $foto = $this->envios->foto((int) $args['id']);
        $response->getBody()->write($foto['contenido']);
        return $response
            ->withHeader('Content-Type', $foto['tipo'])
            ->withHeader('Cache-Control', 'private, max-age=3600')
            ->withHeader('X-Content-Type-Options', 'nosniff');
    }
}
