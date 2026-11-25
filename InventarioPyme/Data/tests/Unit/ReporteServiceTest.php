<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Repositories\ReporteRepositoryInterface;
use App\Services\ReporteService;
use DateTimeImmutable;
use PHPUnit\Framework\TestCase;

final class ReporteServiceTest extends TestCase
{
    private ReporteRepositoryInterface $repo;
    private ReporteService $service;
    private DateTimeImmutable $hoy;

    protected function setUp(): void
    {
        $this->hoy = new DateTimeImmutable('2026-11-23');
        $this->repo = new class implements ReporteRepositoryInterface {
            public array $llamadas = [];

            public function ventasPorPeriodo(string $desde, string $hasta, string $agrupar): array
            {
                $this->llamadas[] = [$desde, $hasta, $agrupar];
                return [
                    ['periodo' => '2026-10', 'ventas' => 2, 'total' => 999.5],
                    ['periodo' => '2026-11', 'ventas' => 3, 'total' => 1500.5],
                ];
            }

            public function masVendidos(string $desde, string $hasta, int $limite): array
            {
                $this->llamadas[] = [$desde, $hasta, $limite];
                return [];
            }

            public function totalesVentas(string $desde, string $hasta): array
            {
                $this->llamadas[] = [$desde, $hasta];
                return ['ventas' => 0, 'total' => 0.0];
            }

            public function enviosPorEstado(string $desde, string $hasta): array
            {
                $this->llamadas[] = ['estado', $desde, $hasta];
                return [
                    ['estado' => 'Entregado', 'envios' => 3, 'costo' => 4500.0],
                    ['estado' => 'Pendiente', 'envios' => 1, 'costo' => 1500.0],
                ];
            }

            public function enviosPorProvincia(string $desde, string $hasta): array
            {
                $this->llamadas[] = ['provincia', $desde, $hasta];
                return [['provincia' => 'Heredia', 'envios' => 4, 'costo' => 6000.0]];
            }

            public function inventarioPorCategoria(): array
            {
                return [
                    ['categoria' => 'Abarrotes', 'productos' => 2, 'unidades' => 10, 'valor_costo' => 1000.0, 'valor_venta' => 1500.0],
                    ['categoria' => 'Limpieza', 'productos' => 1, 'unidades' => 5, 'valor_costo' => 250.5, 'valor_venta' => 400.0],
                ];
            }

            public function stockBajo(): array
            {
                return [['id' => 1, 'sku' => 'A-1', 'nombre' => 'Arroz', 'categoria' => 'Abarrotes', 'stock' => 2, 'stock_minimo' => 10]];
            }
        };
        $this->service = new ReporteService($this->repo);
    }

    public function testPorDefectoUsaLosUltimos30Dias(): void
    {
        $reporte = $this->service->ventasPorPeriodo([], $this->hoy);

        self::assertSame(['2026-10-25', '2026-11-23', 'dia'], $this->repo->llamadas[0]);
        self::assertSame(2500.0, $reporte['total']);
        self::assertSame(5, $reporte['ventas']);
    }

    public function testAgruparInvalidoSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->service->ventasPorPeriodo(['agrupar' => 'anio'], $this->hoy);
    }

    public function testFechaMalEscritaSeRechaza(): void
    {
        try {
            $this->service->ventasPorPeriodo(['desde' => '23/11/2026'], $this->hoy);
            self::fail('Debió rechazar la fecha');
        } catch (ApiException $e) {
            self::assertArrayHasKey('desde', $e->details());
        }
    }

    public function testDesdeMayorQueHastaSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->service->ventasPorPeriodo(['desde' => '2026-11-20', 'hasta' => '2026-11-01'], $this->hoy);
    }

    public function testLimiteDeMasVendidos(): void
    {
        $this->service->masVendidos(['limite' => '5', 'desde' => '2026-06-01', 'hasta' => '2026-06-30'], $this->hoy);
        self::assertSame(['2026-06-01', '2026-06-30', 5], $this->repo->llamadas[0]);

        $this->expectExceptionCode(422);
        $this->service->masVendidos(['limite' => '500'], $this->hoy);
    }

    public function testResumenConsultaHoyMesYMesAnterior(): void
    {
        $this->service->resumen($this->hoy);

        self::assertSame([
            ['2026-11-23', '2026-11-23'],
            ['2026-11-01', '2026-11-23'],
            ['2026-10-01', '2026-10-31'],
        ], $this->repo->llamadas);
    }

    public function testEnviosUsaElRangoYSumaLosTotales(): void
    {
        $reporte = $this->service->envios(['desde' => '2026-11-01', 'hasta' => '2026-11-23'], $this->hoy);

        self::assertSame(['estado', '2026-11-01', '2026-11-23'], $this->repo->llamadas[0]);
        self::assertSame(4, $reporte['envios']);
        self::assertSame(6000.0, $reporte['costo']);
        self::assertSame('Heredia', $reporte['por_provincia'][0]['provincia']);
    }

    public function testEnviosConRangoAlRevesSeRechaza(): void
    {
        $this->expectExceptionCode(422);
        $this->service->envios(['desde' => '2026-11-23', 'hasta' => '2026-11-01'], $this->hoy);
    }

    public function testInventarioSumaElValorYCalculaLoQueFalta(): void
    {
        $reporte = $this->service->inventario();

        self::assertSame(1250.5, $reporte['valor_costo']);
        self::assertSame(1900.0, $reporte['valor_venta']);
        self::assertSame(15, $reporte['unidades']);
        self::assertSame(8, $reporte['stock_bajo'][0]['faltan']);
    }
}
