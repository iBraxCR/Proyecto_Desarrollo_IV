<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Services\MovimientoService;
use App\Services\VentaService;
use PHPUnit\Framework\TestCase;
use Tests\Support\TiendaEnMemoria;

final class VentaServiceTest extends TestCase
{
    private TiendaEnMemoria $tienda;
    private VentaService $service;

    protected function setUp(): void
    {
        $this->tienda = new TiendaEnMemoria([
            ['id' => 1, 'stock' => 10, 'precio_venta' => 1000],
            ['id' => 2, 'stock' => 2, 'precio_venta' => 2500],
            ['id' => 3, 'stock' => 50, 'precio_venta' => 500, 'activo' => false],
        ]);
        $this->service = new VentaService($this->tienda, $this->tienda, new MovimientoService($this->tienda));
    }

    private function venta(array $productos, array $extra = []): array
    {
        return ['cliente_id' => 1, 'metodo_pago' => 'SINPE', 'productos' => $productos, ...$extra];
    }

    public function testCrearCalculaIvaYRebajaStock(): void
    {
        $venta = $this->service->crear($this->venta([
            ['producto_id' => 1, 'cantidad' => 3],
            ['producto_id' => 2, 'cantidad' => 1],
        ]), 7);

        self::assertSame(5500.0, $venta['subtotal']);
        self::assertSame(715.0, $venta['impuesto']);
        self::assertSame(6215.0, $venta['total']);
        self::assertSame('Pagada', $venta['estado']);
        self::assertSame(7, $venta['usuario_id']);
        self::assertSame(7, $this->tienda->productos[1]['stock']);
        self::assertSame(1, $this->tienda->productos[2]['stock']);
    }

    public function testCrearRegistraSalidaEnElKardex(): void
    {
        $venta = $this->service->crear($this->venta([['producto_id' => 1, 'cantidad' => 4]]), 7);

        self::assertCount(1, $this->tienda->movimientos);
        $mov = $this->tienda->movimientos[0];
        self::assertSame('Salida', $mov['tipo']);
        self::assertSame(4, $mov['cantidad']);
        self::assertSame(6, $mov['stock_resultante']);
        self::assertSame($venta['id'], $mov['venta_id']);
    }

    public function testJuntaElMismoProductoRepetido(): void
    {
        $venta = $this->service->crear($this->venta([
            ['producto_id' => 1, 'cantidad' => 2],
            ['producto_id' => 1, 'cantidad' => 3],
        ]), 1);

        self::assertCount(1, $venta['detalles']);
        self::assertSame(5, $venta['detalles'][0]['cantidad']);
        self::assertSame(5, $this->tienda->productos[1]['stock']);
    }

    public function testSinStockNoSeGuardaNada(): void
    {
        try {
            $this->service->crear($this->venta([
                ['producto_id' => 1, 'cantidad' => 2],
                ['producto_id' => 2, 'cantidad' => 3],
            ]), 1);
            self::fail('Debió rechazar la venta');
        } catch (ApiException $e) {
            self::assertSame(422, $e->status());
            self::assertArrayHasKey('producto_2', $e->details());
        }

        self::assertSame(10, $this->tienda->productos[1]['stock']);
        self::assertSame([], $this->tienda->ventas);
        self::assertSame([], $this->tienda->movimientos);
    }

    public function testRechazaProductoInactivo(): void
    {
        $this->expectExceptionCode(422);
        $this->service->crear($this->venta([['producto_id' => 3, 'cantidad' => 1]]), 1);
    }

    public function testRechazaVentaSinProductos(): void
    {
        try {
            $this->service->crear($this->venta([]), 1);
            self::fail('Debió rechazar la venta');
        } catch (ApiException $e) {
            self::assertArrayHasKey('productos', $e->details());
        }
    }

    public function testRechazaMetodoDePagoInvalido(): void
    {
        try {
            $this->service->crear($this->venta([['producto_id' => 1, 'cantidad' => 1]], ['metodo_pago' => 'Bitcoin']), 1);
            self::fail('Debió rechazar la venta');
        } catch (ApiException $e) {
            self::assertArrayHasKey('metodo_pago', $e->details());
        }
    }

    public function testRechazaCantidadCero(): void
    {
        $this->expectExceptionCode(422);
        $this->service->crear($this->venta([['producto_id' => 1, 'cantidad' => 0]]), 1);
    }

    public function testAnularDevuelveElStock(): void
    {
        $venta = $this->service->crear($this->venta([['producto_id' => 1, 'cantidad' => 4]]), 1);

        $anulada = $this->service->anular($venta['id'], 2);

        self::assertSame('Anulada', $anulada['estado']);
        self::assertSame(10, $this->tienda->productos[1]['stock']);
        $ultimo = end($this->tienda->movimientos);
        self::assertSame('Entrada', $ultimo['tipo']);
        self::assertSame(2, $ultimo['usuario_id']);
    }

    public function testNoSePuedeAnularDosVeces(): void
    {
        $venta = $this->service->crear($this->venta([['producto_id' => 1, 'cantidad' => 1]]), 1);
        $this->service->anular($venta['id'], 1);

        $this->expectExceptionCode(409);
        $this->service->anular($venta['id'], 1);
    }

    public function testVentaQueNoExisteDa404(): void
    {
        $this->expectExceptionCode(404);
        $this->service->get(99);
    }
}
