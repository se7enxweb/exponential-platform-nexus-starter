<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Doctrine\DBAL\Driver\Result;
use Doctrine\DBAL\Driver\Statement;
use Doctrine\DBAL\ParameterType;

/**
 * Keeps the values bound to it, to be able to run on a new connection.
 *
 * @internal
 */
final class ResilientStatement implements Statement
{
    /** @var array<int|string, array{mixed, ParameterType}> */
    private array $values = [];

    private int $generation;

    public function __construct(
        private readonly ResilientConnection $connection,
        private readonly string $sql,
        private Statement $statement
    ) {
        $this->generation = $connection->getGeneration();
    }

    public function bindValue(
        int|string $param,
        mixed $value,
        ParameterType $type
    ): void {
        $this->values[$param] = [$value, $type];
        $this->statement->bindValue($param, $value, $type);
    }

    public function execute(): Result
    {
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
}
