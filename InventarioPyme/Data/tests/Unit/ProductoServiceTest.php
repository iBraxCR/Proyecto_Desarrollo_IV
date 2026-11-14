<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Services\ProductoService;
use PHPUnit\Framework\TestCase;
use Tests\Support\InMemoryRepository;

final class ProductoServiceTest extends TestCase
{
    private InMemoryRepository $repo;
    private ProductoService $service;

    protected function setUp(): void
    {
        $this->repo = new InMemoryRepository();
        $this->service = new ProductoService($this->repo);
    }

    private function valido(array $override = []): array
    {
        return [
            'categoria_id' => 1,
            'sku' => 'caf-001',
            'nombre' => 'Café molido',
            'precio_compra' => 3200,
            'precio_venta' => 5200,
            'stock' => 10,
            ...$override,
        ];
    }

    public function testCreateNormalizesSkuToUppercase(): void
    {
        $producto = $this->service->create($this->valido());

        self::assertSame('CAF-001', $producto['sku']);
        self::assertSame(10, $producto['stock']);
    }

    public function testCreateRejectsSalePriceBelowCost(): void
    {
        try {
            $this->service->create($this->valido(['precio_venta' => 1000]));
            self::fail('Debió rechazar el precio');
        } catch (ApiException $e) {
            self::assertSame(422, $e->status());
            self::assertArrayHasKey('precio_venta', $e->details());
        }
    }

    public function testCreateRejectsDuplicateSkuWith409(): void
    {
        $this->service->create($this->valido(['sku' => 'CAF-001']));

        $this->expectExceptionCode(409);
        $this->service->create($this->valido(['sku' => 'CAF-001']));
    }

    public function testUpdateIgnoresStockBecauseItChangesThroughMovements(): void
    {
        $producto = $this->service->create($this->valido());

        $actualizado = $this->service->update($producto['id'], ['nombre' => 'Café grano', 'stock' => 999]);

        self::assertSame('Café grano', $actualizado['nombre']);
        self::assertSame(10, $actualizado['stock']);
    }

    public function testUpdateComparesNewSalePriceAgainstStoredCost(): void
    {
        $producto = $this->service->create($this->valido());

        $this->expectExceptionCode(422);
        $this->service->update($producto['id'], ['precio_venta' => 100]);
    }

    public function testUpdateWithNoValidFieldsIsBadRequest(): void
    {
        $producto = $this->service->create($this->valido());

        $this->expectExceptionCode(400);
        $this->service->update($producto['id'], ['campo_inventado' => 1]);
    }

    public function testGetMissingProductIs404(): void
    {
        $this->expectExceptionCode(404);
        $this->service->get(99);
    }

    public function testListReturnsPaginationMeta(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            $this->service->create($this->valido(['sku' => "SKU-{$i}"]));
        }

        $page = $this->service->list(['page' => '2', 'limit' => '5']);

        self::assertCount(5, $page['items']);
        self::assertSame(['page' => 2, 'limit' => 5, 'total' => 12, 'pages' => 3], $page['meta']);
    }
}
