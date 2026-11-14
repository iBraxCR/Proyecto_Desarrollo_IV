<?php
declare(strict_types=1);

namespace App\Core;

final class Pagination
{
    public const DEFAULT_LIMIT = 10;
    public const MAX_LIMIT = 100;

    private function __construct(
        public readonly int $page,
        public readonly int $limit,
    ) {
    }

    public static function fromQuery(array $query): self
    {
        $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $limit = filter_var($query['limit'] ?? self::DEFAULT_LIMIT, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

        return new self(
            $page === false ? 1 : $page,
            $limit === false ? self::DEFAULT_LIMIT : min($limit, self::MAX_LIMIT),
        );
    }

    public function offset(): int
    {
        return ($this->page - 1) * $this->limit;
    }

    public function meta(int $total): array
    {
        return [
            'page' => $this->page,
            'limit' => $this->limit,
            'total' => $total,
            'pages' => (int) max(1, ceil($total / $this->limit)),
        ];
    }
}
