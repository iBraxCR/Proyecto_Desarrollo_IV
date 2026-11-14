<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\ApiResponse;
use App\Services\AuthService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class AuthController
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function login(Request $request, Response $response): Response
    {
        $body = $request->getParsedBody();
        return ApiResponse::ok($response, $this->auth->login(is_array($body) ? $body : []));
    }

    public function me(Request $request, Response $response): Response
    {
        $user = $request->getAttribute('user');
        return ApiResponse::ok($response, $this->auth->profile((int) $user['id']));
    }
}
