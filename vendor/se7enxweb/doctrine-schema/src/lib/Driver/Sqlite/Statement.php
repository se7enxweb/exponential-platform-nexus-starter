<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Driver\Sqlite;

use Doctrine\DBAL\Driver\Middleware\AbstractStatementMiddleware;
use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\Statement as DriverStatement;
use Ibexa\DoctrineSchema\Database\Sqlite\StatementKind;

/**
 * A prepared statement that queues for the write lock when it writes outside a transaction.
 *
 * @internal
 */
final class Statement extends AbstractStatementMiddleware
{
    private readonly string $kind;

    public function __construct(
        DriverStatement $statement,
        private readonly Connection $connection,
        private readonly string $sql
    ) {
        parent::__construct($statement);

        $this->kind = StatementKind::of($sql);
    }

    /**
     * @param array<int|string, mixed>|null $params
     */
    public function execute($params = null): Result
    {
        return $this->connection->run($this->kind, fn (): Result => parent::execute($params), $this->sql);
    }
}
