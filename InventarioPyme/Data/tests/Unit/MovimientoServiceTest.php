<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Services\MovimientoService;
use PHPUnit\Framework\TestCase;
use Tests\Support\TiendaEnMemoria;

final class MovimientoServiceTest extends TestCase
{
    private TiendaEnMemoria $tienda;
    private MovimientoService $service;

    protected function setUp(): void
    {
        $this->tienda = new TiendaEnMemoria([['id' => 1, 'stock' => 10, 'precio_venta' => 1000]]);
        $this->service = new MovimientoService($this->tienda);
    }

    private function mover(string $tipo, int $cantidad): array
    {
        return $this->service->registrar(['producto_id' => 1, 'tipo' => $tipo, 'cantidad' => $cantidad], 3);
    }

    public function testEntradaSumaAlStock(): void
    {
        $mov = $this->mover('Entrada', 5);

        self::assertSame(15, $mov['stock_resultante']);
        self::assertSame(15, $this->tienda->productos[1]['stock']);
        self::assertSame(3, $mov['usuario_id']);
    }

    public function testSalidaRestaDelStock(): void
    {
        self::assertSame(6, $this->mover('Salida', 4)['stock_resultante']);
    }

    public function testSalidaMayorAlStockSeRechaza(): void
    {
        try {
            $this->mover('Salida', 11);
            self::fail('Debió rechazar la salida');
        } catch (ApiException $e) {
            self::assertSame(422, $e->status());
            self::assertArrayHasKey('cantidad', $e->details());
        }
        self::assertSame(10, $this->tienda->productos[1]['stock']);
        self::assertSame([], $this->tienda->movimientos);
    }

    public function testAjustePuedeSerNegativo(): void
    {
        self::assertSame(8, $this->mover('Ajuste', -2)['stock_resultante']);
    }

    public function testAjusteNoPuedeDejarStockNegativo(): void
    {
        $this->expectExceptionCode(422);
        $this->mover('Ajuste', -20);
    }

    public function testCantidadCeroSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->mover('Ajuste', 0);
    }

    public function testEntradaNegativaSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->mover('Entrada', -5);
    }

    public function testTipoInvalidoSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->mover('Robo', 1);
    }

    public function testProductoQueNoExiste(): void
    {
        try {
            $this->service->registrar(['producto_id' => 99, 'tipo' => 'Entrada', 'cantidad' => 1], 3);
            self::fail('Debió rechazar el producto');
        } catch (ApiException $e) {
            self::assertArrayHasKey('producto_id', $e->details());
        }
    }
}
