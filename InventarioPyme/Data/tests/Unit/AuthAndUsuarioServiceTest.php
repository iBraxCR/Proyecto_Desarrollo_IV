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
use Tests\Support\IntentosEnMemoria;

final class AuthAndUsuarioServiceTest extends TestCase
{
    private const SECRET = 'clave-de-pruebas-con-mas-de-32-caracteres!';

    private InMemoryRepository $repo;
    private UsuarioService $usuarios;
    private JwtService $jwt;
    private AuthService $auth;
    private IntentosEnMemoria $intentos;

    protected function setUp(): void
    {
        $this->repo = new InMemoryRepository();
        $this->usuarios = new UsuarioService($this->repo);
        $this->jwt = new JwtService(self::SECRET, 3600);
        $this->intentos = new IntentosEnMemoria();
        $this->auth = new AuthService($this->repo, $this->jwt, $this->intentos);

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

    public function testDespuesDe5IntentosFallidosBloqueaAunqueLaClaveSeaCorrecta(): void
    {
        for ($i = 0; $i < 5; $i++) {
            try {
                $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'mala'], '10.0.0.1');
            } catch (ApiException $e) {
                self::assertSame(401, $e->status());
            }
        }

        $this->expectExceptionCode(429);
        $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'Secreta123'], '10.0.0.1');
    }

    public function testUnLoginCorrectoBorraLosIntentosFallidos(): void
    {
        for ($i = 0; $i < 4; $i++) {
            try {
                $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'mala']);
            } catch (ApiException) {
            }
        }

        $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'Secreta123']);

        self::assertSame([], $this->intentos->fallidos);
    }

    public function testLosIntentosViejosNoCuentan(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->intentos->fallidos[] = ['email' => 'admin@pyme.cr', 'ip' => '', 'fecha' => '2020-01-01 00:00:00'];
        }

        $result = $this->auth->login(['email' => 'admin@pyme.cr', 'password' => 'Secreta123']);

        self::assertArrayHasKey('token', $result);
    }

    public function testCambiarPasswordConLaActualCorrecta(): void
    {
        $this->auth->cambiarPassword(1, ['actual' => 'Secreta123', 'nueva' => 'OtraClave456']);

        self::assertTrue(password_verify('OtraClave456', $this->repo->rows[1]['password_hash']));
    }

    public function testCambiarPasswordConLaActualIncorrectaEs422(): void
    {
        try {
            $this->auth->cambiarPassword(1, ['actual' => 'noes', 'nueva' => 'OtraClave456']);
            self::fail('Debió rechazarla');
        } catch (ApiException $e) {
            self::assertSame(422, $e->status());
            self::assertArrayHasKey('actual', $e->details());
        }
        self::assertTrue(password_verify('Secreta123', $this->repo->rows[1]['password_hash']));
    }

    public function testLaNuevaPasswordDebeTener8CaracteresYSerDistinta(): void
    {
        foreach (['corta', 'Secreta123'] as $nueva) {
            try {
                $this->auth->cambiarPassword(1, ['actual' => 'Secreta123', 'nueva' => $nueva]);
                self::fail("Debió rechazar {$nueva}");
            } catch (ApiException $e) {
                self::assertSame(422, $e->status());
                self::assertArrayHasKey('nueva', $e->details());
            }
        }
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
