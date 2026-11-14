<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Services\AuthService;
use App\Services\JwtService;
use App\Services\UsuarioService;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;
use Tests\Support\InMemoryRepository;

final class AuthAndUsuarioServiceTest extends TestCase
{
    private const SECRET = 'clave-de-pruebas-con-mas-de-32-caracteres!';

    private InMemoryRepository $repo;
    private UsuarioService $usuarios;
    private JwtService $jwt;
    private AuthService $auth;

    protected function setUp(): void
    {
        $this->repo = new InMemoryRepository();
        $this->usuarios = new UsuarioService($this->repo);
        $this->jwt = new JwtService(self::SECRET, 3600);
        $this->auth = new AuthService($this->repo, $this->jwt);

        $this->usuarios->create([
            'nombre_completo' => 'Admin Demo',
            'email' => 'ADMIN@pyme.cr',
            'password' => 'Secreta123',
            'rol_id' => 1,
            'activo' => true,
        ]);
    }

    public function testPasswordIsStoredHashedNeverInPlainText(): void
    {
        $row = $this->repo->rows[1];

        self::assertArrayNotHasKey('password', $row);
        self::assertTrue(password_verify('Secreta123', $row['password_hash']));
        self::assertSame('admin@pyme.cr', $row['email'], 'El correo se normaliza a minúsculas');
    }

    public function testLoginReturnsVerifiableTokenWithRole(): void
    {
        $result = $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'Secreta123']);

        self::assertArrayNotHasKey('password_hash', $result['usuario']);
        $claims = $this->jwt->verify($result['token']);
        self::assertSame(['id' => 1, 'email' => 'admin@pyme.cr', 'rol' => 'Admin', 'nombre' => 'Admin Demo'], $claims);
    }

    public function testLoginWithWrongPasswordIs401(): void
    {
        $this->expectExceptionCode(401);
        $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'otra']);
    }

    public function testLoginWithUnknownEmailIs401(): void
    {
        $this->expectExceptionCode(401);
        $this->auth->login(['email' => 'nadie@pyme.cr', 'password' => 'Secreta123']);
    }

    public function testLoginOfInactiveUserIs403(): void
    {
        $this->repo->rows[1]['activo'] = false;

        $this->expectExceptionCode(403);
        $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'Secreta123']);
    }

    public function testCreateWithUnknownRoleIs422(): void
    {
        $this->expectExceptionCode(422);
        $this->usuarios->create(['nombre_completo' => 'X Y Z', 'email' => 'x@pyme.cr', 'password' => '12345678', 'rol_id' => 99]);
    }

    public function testAdminCannotDeleteOrDeactivateThemselves(): void
    {
        try {
            $this->usuarios->deleteAs(1, 1);
            self::fail('Debió impedir eliminarse');
        } catch (ApiException $e) {
            self::assertSame(409, $e->status());
        }

        $this->expectExceptionCode(409);
        $this->usuarios->updateAs(1, ['activo' => false], 1);
    }

    public function testExpiredTokenIsRejected(): void
    {
        $token = $this->jwt->issue(['id' => 1, 'email' => 'a@b.cr', 'rol' => 'Admin', 'nombre' => 'A'], time() - 7200)['token'];

        $this->expectExceptionCode(401);
        $this->jwt->verify($token);
    }

    public function testTokenSignedWithAnotherSecretIsRejected(): void
    {
        $otro = new JwtService(str_repeat('z', 40));
        $token = $otro->issue(['id' => 1, 'email' => 'a@b.cr', 'rol' => 'Admin', 'nombre' => 'A'])['token'];

        $this->expectExceptionCode(401);
        $this->jwt->verify($token);
    }

    public function testShortSecretIsRefusedAtStartup(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new JwtService('corta');
    }
}
