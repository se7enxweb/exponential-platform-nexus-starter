<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\Statement;
use Ibexa\DoctrineSchema\Database\Sql\BoundValuesTrait;

/**
 * Keeps the values bound to it, to be able to run on a new connection.
 *
 * @internal
 */
final class ResilientStatement implements Statement
{
    use BoundValuesTrait;

    /** @var array<int|string, array{mixed, int}> */
    private array $values = [];

    private int $generation;

    public function __construct(
        private readonly ResilientConnection $connection,
        private readonly string $sql,
        private Statement $statement
    ) {
        $this->generation = $connection->getGeneration();
    }

    /**
     * @param array<int|string, mixed>|null $params
     */
    public function execute($params = null): Result
    {
        $this->setValuesOfExecution($params);

        return $this->connection->run($this->sql, function (): Result {
            if ($this->generation !== $this->connection->getGeneration()) {
                $this->statement = $this->connection->prepareAgain($this->sql);
                foreach ($this->values as $param => [$value, $type]) {
                    if (is_resource($value) && stream_get_meta_data($value)['seekable']) {
                        rewind($value);
                    }
                    $this->statement->bindValue($param, $value, $type);
                }
                $this->generation = $this->connection->getGeneration();
            }

            return $this->statement->execute();
        });
    }

    private function setValue(
        int|string $param,
        mixed $value,
        int $type
    ): void {
        $this->values[$param] = [$value, $type];
        $this->statement->bindValue($param, $value, $type);
    }
}
