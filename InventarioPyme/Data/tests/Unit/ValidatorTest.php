<?php
declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ApiException;
use App\Core\Validator;
use PHPUnit\Framework\TestCase;

final class ValidatorTest extends TestCase
{
    public function testReturnsOnlyDeclaredFieldsWithCastTypes(): void
    {
        $clean = Validator::validate(
            ['nombre' => '  Café  ', 'stock' => '12', 'precio' => '5200.50', 'activo' => 'true', 'hack' => 'x'],
            ['nombre' => 'required|string', 'stock' => 'int|min:0', 'precio' => 'numeric', 'activo' => 'bool'],
        );

        self::assertSame(['nombre' => 'Café', 'stock' => 12, 'precio' => 5200.5, 'activo' => true], $clean);
    }

    public function testCollectsAllErrorsWith422(): void
    {
        try {
            Validator::validate(
                ['email' => 'no-es-correo', 'stock' => '-1', 'provincia' => 'Marte'],
                ['nombre' => 'required|string', 'email' => 'email', 'stock' => 'int|min:0', 'provincia' => 'in:Cartago,Limón'],
            );
            self::fail('Debió lanzar ApiException');
        } catch (ApiException $e) {
            self::assertSame(422, $e->status());
            self::assertSame(['nombre', 'email', 'stock', 'provincia'], array_keys($e->details()));
        }
    }

    public function testPartialModeIgnoresMissingRequiredFields(): void
    {
        self::assertSame(['stock' => 3], Validator::validate(['stock' => 3], ['nombre' => 'required', 'stock' => 'int'], true));
    }

    public function testNullableAcceptsEmptyString(): void
    {
        self::assertSame(['telefono' => null], Validator::validate(['telefono' => ''], ['telefono' => 'nullable|string|max:20']));
    }

    public function testStringLengthUsesMultibyteCharacters(): void
    {
        $this->expectException(ApiException::class);
        Validator::validate(['nombre' => 'ññññ'], ['nombre' => 'string|max:3']);
    }
}
