<?php
declare(strict_types=1);

namespace App\Core;

use App\Core\Exceptions\Errors;

final class Validator
{
    public static function validate(array $data, array $rules, bool $partial = false): array
    {
        $clean = [];
        $errors = [];

        foreach ($rules as $field => $ruleString) {
            $ruleList = explode('|', $ruleString);
            $present = array_key_exists($field, $data);

            if (!$present) {
                if (!$partial && in_array('required', $ruleList, true)) {
                    $errors[$field] = 'Este campo es obligatorio.';
                }
                continue;
            }

            $value = $data[$field];
            if (is_string($value)) {
                $value = trim($value);
            }

            if ($value === null || $value === '') {
                if (in_array('nullable', $ruleList, true)) {
                    $clean[$field] = null;
                } elseif (in_array('required', $ruleList, true)) {
                    $errors[$field] = 'Este campo es obligatorio.';
                }
                continue;
            }

            [$converted, $error] = self::applyRules($value, $ruleList);
            if ($error !== null) {
                $errors[$field] = $error;
                continue;
            }
            $clean[$field] = $converted;
        }

        if ($errors !== []) {
            throw Errors::validation($errors);
        }

        return $clean;
    }

    private static function applyRules(mixed $value, array $ruleList): array
    {
        $type = 'string';
        foreach ($ruleList as $rule) {
            if (in_array($rule, ['string', 'email', 'int', 'numeric', 'bool'], true)) {
                $type = $rule;
            }
        }

        [$value, $error] = self::cast($value, $type);
        if ($error !== null) {
            return [null, $error];
        }

        foreach ($ruleList as $rule) {
            $error = self::checkConstraint($value, $type, $rule);
            if ($error !== null) {
                return [null, $error];
            }
        }

        return [$value, null];
    }

    private static function cast(mixed $value, string $type): array
    {
        switch ($type) {
            case 'int':
                $int = filter_var($value, FILTER_VALIDATE_INT);
                return $int === false ? [null, 'Debe ser un número entero.'] : [$int, null];
            case 'numeric':
                return is_numeric($value) ? [(float) $value, null] : [null, 'Debe ser un número.'];
            case 'bool':
                $bool = filter_var($value, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE);
                return $bool === null ? [null, 'Debe ser verdadero o falso.'] : [$bool, null];
            case 'email':
                if (!is_string($value) || filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                    return [null, 'Debe ser un correo electrónico válido.'];
                }
                return [mb_strtolower($value), null];
            default:
                if (!is_scalar($value)) {
                    return [null, 'Debe ser texto.'];
                }
                return [(string) $value, null];
        }
    }

    private static function checkConstraint(mixed $value, string $type, string $rule): ?string
    {
        [$name, $arg] = array_pad(explode(':', $rule, 2), 2, null);
        $isText = in_array($type, ['string', 'email'], true);

        return match ($name) {
            'min' => $isText
                ? (mb_strlen($value) < (int) $arg ? "Debe tener al menos {$arg} caracteres." : null)
                : ($value < (float) $arg ? "Debe ser mayor o igual a {$arg}." : null),
            'max' => $isText
                ? (mb_strlen($value) > (int) $arg ? "Debe tener máximo {$arg} caracteres." : null)
                : ($value > (float) $arg ? "Debe ser menor o igual a {$arg}." : null),
            'in' => in_array((string) $value, explode(',', (string) $arg), true)
                ? null
                : 'Valor no permitido. Opciones: ' . str_replace(',', ', ', (string) $arg) . '.',
            default => null,
        };
    }
}
