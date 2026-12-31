<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sql;

use Doctrine\DBAL\ParameterType;

/**
 * The three ways a statement of Doctrine DBAL 3 gets its values: one by one, as a variable that is read when the
 * statement runs, and all of them with the call that runs it.
 *
 * @internal
 */
trait BoundValuesTrait
{
    /** @var array<int|string, array{value: mixed, type: int}> the values are references */
    private array $boundVariables = [];

    /**
     * @param int|string $param
     * @param mixed $value
     * @param int $type
     */
    public function bindValue(
        $param,
        $value,
        $type = ParameterType::STRING
    ): bool {
        unset($this->boundVariables[$param]);
        $this->setValue($param, $value, $type);

        return true;
    }

    /**
     * @param int|string $param
     * @param mixed $variable
     * @param int $type
     * @param int|null $length
     */
    public function bindParam(
        $param,
        &$variable,
        $type = ParameterType::STRING,
        $length = null
    ): bool {
        $this->boundVariables[$param] = ['value' => &$variable, 'type' => $type];

        return true;
    }

    abstract private function setValue(
        int|string $param,
        mixed $value,
        int $type
    ): void;

    /**
     * To be called when the statement runs.
     *
     * @param array<int|string, mixed>|null $params as a list, or by name
     */
    private function setValuesOfExecution(?array $params): void
    {
        foreach ($this->boundVariables as $param => $variable) {
            $this->setValue($param, $variable['value'], $variable['type']);
        }

        foreach ($params ?? [] as $param => $value) {
            // a list starts with 0, the parameters with 1
            $this->setValue(is_int($param) ? $param + 1 : $param, $value, ParameterType::STRING);
        }
    }
}
