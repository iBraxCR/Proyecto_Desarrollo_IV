<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Services\EnvioService;
use PHPUnit\Framework\TestCase;
use Tests\Support\EnviosEnMemoria;
use Tests\Support\FotosEnMemoria;

final class EnvioServiceTest extends TestCase
{
    private EnviosEnMemoria $repo;
    private FotosEnMemoria $fotos;
    private EnvioService $service;

    protected function setUp(): void
    {
        $this->repo = new EnviosEnMemoria([
            1 => ['id' => 1, 'estado' => 'Pagada'],
            2 => ['id' => 2, 'estado' => 'Anulada'],
            3 => ['id' => 3, 'estado' => 'Pagada'],
        ]);
        $this->fotos = new FotosEnMemoria();
        $this->service = new EnvioService($this->repo, $this->fotos);
    }

    private function crear(array $override = []): array
    {
        return $this->service->create([
            'venta_id' => 1,
            'transportista' => 'Moovin',
            'provincia' => 'Heredia',
            'direccion_entrega' => 'San Pablo, 200 m norte de la iglesia',
            ...$override,
        ]);
    }

    private function esperarError(int $status, string $campo, callable $accion): void
    {
        try {
            $accion();
            self::fail('Debió fallar');
        } catch (ApiException $e) {
            self::assertSame($status, $e->status());
            if ($campo !== '') {
                self::assertArrayHasKey($campo, $e->details());
            }
        }
    }

    public function testUnEnvioNuevoQuedaPendienteYSinCosto(): void
    {
        $envio = $this->crear();

        self::assertSame('Pendiente', $envio['estado']);
        self::assertSame(0, $envio['costo']);
    }

    public function testNoSeEnviaUnaVentaAnuladaNiInexistente(): void
    {
        $this->esperarError(422, 'venta_id', fn () => $this->crear(['venta_id' => 2]));
        $this->esperarError(422, 'venta_id', fn () => $this->crear(['venta_id' => 99]));
    }

    public function testUnaVentaSoloTieneUnEnvio(): void
    {
        $this->crear();
        $this->esperarError(409, 'venta_id', fn () => $this->crear());
    }

    public function testMoovinNoSaleSinNumeroDeGuia(): void
    {
        $envio = $this->crear();

        $this->esperarError(422, 'numero_guia', fn () => $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito']));

        $enviado = $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito', 'numero_guia' => 'MV-1'], '2026-11-20 08:00:00');
        self::assertSame('MV-1', $enviado['numero_guia']);
        self::assertSame('2026-11-20 08:00:00', $enviado['fecha_envio']);
    }

    public function testElMensajeroPropioNoOcupaGuia(): void
    {
        $envio = $this->crear(['transportista' => 'Mensajero propio']);
        $enviado = $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito']);

        self::assertSame('En tránsito', $enviado['estado']);
    }

    public function testAlEntregarGuardaFechaYUbicacion(): void
    {
        $envio = $this->crear(['transportista' => 'Mensajero propio']);
        $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito'], '2026-11-20 08:00:00');

        $entregado = $this->service->cambiarEstado(
            $envio['id'],
            ['estado' => 'Entregado', 'latitud' => '9.9981', 'longitud' => '-84.1167'],
            '2026-11-20 15:30:00'
        );

        self::assertSame('2026-11-20 08:00:00', $entregado['fecha_envio']);
        self::assertSame('2026-11-20 15:30:00', $entregado['fecha_entrega']);
        self::assertSame(9.9981, $entregado['latitud']);
        self::assertSame(-84.1167, $entregado['longitud']);
    }

    public function testNoSePuedeSaltarDePendienteADevuelto(): void
    {
        $envio = $this->crear();
        $this->esperarError(422, 'estado', fn () => $this->service->cambiarEstado($envio['id'], ['estado' => 'Devuelto']));
    }

    public function testUnEnvioEntregadoYaNoCambiaNiSeEdita(): void
    {
        $envio = $this->crear(['transportista' => 'Retiro en tienda']);
        $this->service->cambiarEstado($envio['id'], ['estado' => 'Entregado']);

        $this->esperarError(422, 'estado', fn () => $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito']));
        $this->esperarError(409, '', fn () => $this->service->update($envio['id'], ['costo' => 100]));
        $this->esperarError(409, '', fn () => $this->service->delete($envio['id']));
    }

    public function testCoordenadasFueraDeRangoSeRechazan(): void
    {
        $envio = $this->crear(['transportista' => 'Retiro en tienda']);
        $this->esperarError(422, 'latitud', fn () => $this->service->cambiarEstado($envio['id'], ['estado' => 'Entregado', 'latitud' => 120, 'longitud' => 0]));
    }

    public function testLaFotoSeGuardaYReemplazaLaAnterior(): void
    {
        $envio = $this->crear(['transportista' => 'Mensajero propio']);
        $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito']);

        $this->service->registrarFoto($envio['id'], self::png());
        $primera = $this->repo->archivoFoto($envio['id']);
        $this->service->registrarFoto($envio['id'], self::png());
        $segunda = $this->repo->archivoFoto($envio['id']);

        self::assertNotSame($primera, $segunda);
        self::assertStringEndsWith('.png', $segunda);
        self::assertSame([$segunda], array_keys($this->fotos->archivos));
        self::assertSame('image/png', $this->service->foto($envio['id'])['tipo']);
    }

    public function testNoAceptaArchivosQueNoSonFoto(): void
    {
        $envio = $this->crear(['transportista' => 'Mensajero propio']);
        $this->service->cambiarEstado($envio['id'], ['estado' => 'En tránsito']);

        $this->esperarError(422, 'foto', fn () => $this->service->registrarFoto($envio['id'], '<?php echo "hola";'));
        self::assertSame([], $this->fotos->archivos);
    }

    public function testNoHayFotoAntesDeQueSalgaElEnvio(): void
    {
        $envio = $this->crear();
        $this->esperarError(409, '', fn () => $this->service->registrarFoto($envio['id'], self::png()));
    }

    // png de 1x1
    private static function png(): string
    {
        return (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
    }
}
