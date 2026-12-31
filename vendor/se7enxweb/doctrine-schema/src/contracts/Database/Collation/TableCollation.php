<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Collation;

/**
 * Character set and collation of a table on MySQL or MariaDB.
 */
final readonly class TableCollation
{
    public function __construct(
        public string $charset,
        public string $collation
    ) {}

    /**
     * @return array{charset: string, collation: string} as Doctrine expects them in the options of a table
     */
    public function toTableOptions(): array
    {
        return ['charset' => $this->charset, 'collation' => $this->collation];
    }
}
