<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Repositories\UsuarioRepositoryInterface;

final class UsuarioService extends CrudService
{
    public function __construct(private readonly UsuarioRepositoryInterface $usuarios)
    {
        parent::__construct($usuarios);
    }

    protected function entityName(): string
    {
        return 'Usuario';
    }

    protected function rules(bool $isUpdate): array
    {
        return [
            'nombre_completo' => 'required|string|min:3|max:150',
            'email' => 'required|email|max:150',
            'password' => ($isUpdate ? '' : 'required|') . 'string|min:8|max:72',
            'rol_id' => 'required|int|min:1',
            'activo' => 'bool',
        ];
    }

    protected function uniqueFields(): array
    {
        return ['email' => 'Ya existe un usuario con ese correo.'];
    }

    protected function prepare(array $data, ?array $current): array
    {
        if (isset($data['rol_id']) && !$this->usuarios->roleExists($data['rol_id'])) {
            throw Errors::validation(['rol_id' => 'El rol indicado no existe.']);
        }

        if (isset($data['password'])) {
            $data['password_hash'] = password_hash($data['password'], PASSWORD_BCRYPT);
            unset($data['password']);
        }

        return $data;
    }

    public function updateAs(int $id, array $input, int $actorId): array
    {
        $activo = filter_var($input['activo'] ?? true, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE);
        if ($id === $actorId && $activo === false) {
            throw Errors::conflict('No puede desactivar su propio usuario.');
        }
        return $this->update($id, $input);
    }

    public function deleteAs(int $id, int $actorId): void
    {
        if ($id === $actorId) {
            throw Errors::conflict('No puede eliminar su propio usuario.');
        }
        $this->delete($id);
    }

    public function roles(): array
    {
        return $this->usuarios->listRoles();
    }
}
