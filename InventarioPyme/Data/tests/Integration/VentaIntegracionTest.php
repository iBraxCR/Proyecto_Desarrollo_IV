<?php
declare(strict_types=1);

namespace Tests\Integration;

use App\Models\Producto;
use App\Services\VentaService;
use DI\ContainerBuilder;
use Illuminate\Database\Capsule\Manager as DB;
use PHPUnit\Framework\TestCase;
use Throwable;

// usa la base de datos real del contenedor; todo se deshace al final con rollback
final class VentaIntegracionTest extends TestCase
{
    private VentaService $ventas;

    protected function setUp(): void
    {
        $builder = new ContainerBuilder();
        $builder->addDefinitions(require __DIR__ . '/../../src/app/container.php');
        $container = $builder->build();

        try {
            $container->get(DB::class);
            DB::connection()->getPdo();
        } catch (Throwable $e) {
            self::markTestSkipped('No hay conexión a la base de datos: ' . $e->getMessage());
        }

        $this->ventas = $container->get(VentaService::class);
        DB::connection()->beginTransaction();
    }

    protected function tearDown(): void
    {
        if (DB::connection()->transactionLevel() > 0) {
            DB::connection()->rollBack();
        }
    }

    public function testCrearVentaRebajaStockYGuardaKardex(): void
    {
        $producto = Producto::query()->where('activo', true)->where('stock', '>=', 2)->firstOrFail();
        $stockAntes = $producto->stock;

        $venta = $this->ventas->crear([
            'cliente_id' => 1,
            'metodo_pago' => 'Efectivo',
            'productos' => [['producto_id' => $producto->id, 'cantidad' => 2]],
        ], 1);

        self::assertSame('Pagada', $venta['estado']);
        self::assertSame(round($producto->precio_venta * 2 * 1.13, 2), $venta['total']);
        self::assertSame($stockAntes - 2, Producto::query()->find($producto->id)->stock);

        $kardex = DB::table('movimientos_inventario')->where('venta_id', $venta['id'])->first();
        self::assertNotNull($kardex);
        self::assertSame('Salida', $kardex->tipo);
        self::assertSame($stockAntes - 2, (int) $kardex->stock_resultante);
    }

    public function testVentaSinStockNoCambiaLaBase(): void
    {
        $producto = Producto::query()->where('activo', true)->firstOrFail();
        $ventasAntes = DB::table('ventas')->count();

        try {
            $this->ventas->crear([
                'cliente_id' => 1,
                'metodo_pago' => 'Efectivo',
                'productos' => [['producto_id' => $producto->id, 'cantidad' => $producto->stock + 1]],
            ], 1);
            self::fail('Debió rechazar la venta');
        } catch (\App\Core\Exceptions\ApiException $e) {
            self::assertSame(422, $e->status());
        }

        self::assertSame($ventasAntes, DB::table('ventas')->count());
        self::assertSame($producto->stock, Producto::query()->find($producto->id)->stock);
    }
}
