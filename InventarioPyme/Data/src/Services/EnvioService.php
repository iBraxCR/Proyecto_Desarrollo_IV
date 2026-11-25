<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Core\FotoStorage;
use App\Core\Validator;
use App\Repositories\EnvioRepositoryInterface;

final class EnvioService extends CrudService
{
    public const TRANSPORTISTAS = 'Correos de Costa Rica,Moovin,Mensajero propio,Retiro en tienda';
    public const ESTADOS = 'Pendiente,En tránsito,Entregado,Devuelto';

    // a que estado se puede pasar desde cada uno
    public const TRANSICIONES = [
        'Pendiente' => ['En tránsito', 'Entregado'],
        'En tránsito' => ['Entregado', 'Devuelto'],
        'Devuelto' => ['En tránsito'],
        'Entregado' => [],
    ];

    // estas empresas siempre dan numero de guia
    private const CON_GUIA = ['Correos de Costa Rica', 'Moovin'];

    public const FOTO_MAX_BYTES = 5 * 1024 * 1024;
    private const FOTO_TIPOS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    public function __construct(private readonly EnvioRepositoryInterface $envios, private readonly FotoStorage $fotos)
    {
        parent::__construct($envios);
    }

    protected function entityName(): string
    {
        return 'Envío';
    }

    protected function rules(bool $isUpdate): array
    {
        $rules = [
            'transportista' => 'required|string|in:' . self::TRANSPORTISTAS,
            'numero_guia' => 'nullable|string|max:60',
            'provincia' => 'required|string|in:' . ClienteService::PROVINCIAS,
            'direccion_entrega' => 'required|string|min:5|max:255',
            'costo' => 'nullable|numeric|min:0|max:1000000',
        ];
        // la venta no se cambia despues de crear el envio
        return $isUpdate ? $rules : ['venta_id' => 'required|int|min:1', ...$rules];
    }

    protected function uniqueFields(): array
    {
        return ['venta_id' => 'Esa venta ya tiene un envío.'];
    }

    protected function prepare(array $data, ?array $current): array
    {
        if ($current !== null) {
            return $data;
        }

        $venta = $this->envios->venta($data['venta_id']);
        if ($venta === null) {
            throw Errors::validation(['venta_id' => 'La venta no existe.']);
        }
        if ($venta['estado'] === 'Anulada') {
            throw Errors::validation(['venta_id' => 'No se puede enviar una venta anulada.']);
        }

        return [...$data, 'costo' => $data['costo'] ?? 0, 'estado' => 'Pendiente'];
    }

    public function update(int $id, array $input): array
    {
        $this->asegurarAbierto($this->get($id), 'editar');
        return parent::update($id, $input);
    }

    public function delete(int $id): void
    {
        $envio = $this->get($id);
        if ($envio['estado'] !== 'Pendiente') {
            throw Errors::conflict('Solo se pueden borrar envíos que todavía no han salido.');
        }
        parent::delete($id);
    }

    public function cambiarEstado(int $id, array $input, ?string $ahora = null): array
    {
        $envio = $this->get($id);
        $data = Validator::validate($input, [
            'estado' => 'required|string|in:' . self::ESTADOS,
            'numero_guia' => 'nullable|string|max:60',
            'latitud' => 'nullable|numeric|min:-90|max:90',
            'longitud' => 'nullable|numeric|min:-180|max:180',
        ]);

        $nuevo = $data['estado'];
        $permitidos = self::TRANSICIONES[$envio['estado']] ?? [];
        if (!in_array($nuevo, $permitidos, true)) {
            $opciones = $permitidos === [] ? 'ninguno, ya está cerrado' : implode(' o ', $permitidos);
            throw Errors::validation(
                ['estado' => "De {$envio['estado']} solo se puede pasar a: {$opciones}."],
                'Cambio de estado no permitido.'
            );
        }

        $guia = $data['numero_guia'] ?? $envio['numero_guia'] ?? null;
        if ($nuevo === 'En tránsito' && $guia === null && in_array($envio['transportista'], self::CON_GUIA, true)) {
            throw Errors::validation(['numero_guia' => 'Para enviarlo con ' . $envio['transportista'] . ' hace falta el número de guía.']);
        }

        $ahora ??= date('Y-m-d H:i:s');
        $cambios = ['estado' => $nuevo, 'numero_guia' => $guia];

        if ($nuevo === 'En tránsito') {
            // si vuelve a salir despues de una devolucion cuenta como un envio nuevo
            $cambios['fecha_envio'] = $envio['estado'] === 'Devuelto' ? $ahora : ($envio['fecha_envio'] ?? $ahora);
        }
        if ($nuevo === 'Entregado') {
            $cambios['fecha_envio'] = $envio['fecha_envio'] ?? $ahora;
            $cambios['fecha_entrega'] = $ahora;
            $hayGps = isset($data['latitud'], $data['longitud']);
            if ($hayGps) {
                $cambios['latitud'] = $data['latitud'];
                $cambios['longitud'] = $data['longitud'];
            }
        }

        return $this->envios->update($id, $cambios);
    }

    public function registrarFoto(int $id, string $contenido): array
    {
        $envio = $this->get($id);
        if (!in_array($envio['estado'], ['En tránsito', 'Entregado'], true)) {
            throw Errors::conflict('La foto de entrega se sube cuando el envío ya salió.');
        }

        $bytes = strlen($contenido);
        if ($bytes === 0 || $bytes > self::FOTO_MAX_BYTES) {
            throw Errors::validation(['foto' => 'La foto debe pesar menos de 5 MB.']);
        }

        // el tipo se revisa con el contenido real, no con lo que diga el navegador
        $tipo = (new \finfo(FILEINFO_MIME_TYPE))->buffer($contenido);
        $extension = self::FOTO_TIPOS[$tipo] ?? null;
        if ($extension === null) {
            throw Errors::validation(['foto' => 'Solo se aceptan fotos JPG, PNG o WebP.']);
        }

        $anterior = $this->envios->archivoFoto($id);
        $nombre = $id . '-' . bin2hex(random_bytes(8)) . '.' . $extension;
        $this->fotos->guardar($nombre, $contenido);
        $actualizado = $this->envios->update($id, ['foto_entrega_url' => $nombre]);

        if ($anterior !== null && $anterior !== $nombre) {
            $this->fotos->borrar($anterior);
        }
        return $actualizado;
    }

    public function foto(int $id): array
    {
        $this->get($id);
        $nombre = $this->envios->archivoFoto($id);
        $contenido = $nombre !== null ? $this->fotos->leer($nombre) : null;
        if ($contenido === null) {
            throw Errors::notFound('Este envío no tiene foto de entrega.');
        }

        $tipo = array_search(pathinfo($nombre, PATHINFO_EXTENSION), self::FOTO_TIPOS, true) ?: 'application/octet-stream';
        return ['contenido' => $contenido, 'tipo' => $tipo];
    }

    private function asegurarAbierto(array $envio, string $accion): void
    {
        if (in_array($envio['estado'], ['Entregado', 'Devuelto'], true)) {
            throw Errors::conflict("No se puede {$accion} un envío {$envio['estado']}.");
        }
    }
}
