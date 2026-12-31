<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Driver\FetchUtils;
use Doctrine\DBAL\Driver\Result;

/**
 * Gives rows back as the other databases do: names in the case of the statement, whole numbers as
 * integers and an empty text where Oracle has NULL.
 *
 * @internal
 */
final class OracleResult implements Result
{
    private const string TYPE_NUMBER = 'number';
    private const string TYPE_FLOAT = 'float';
    private const string TYPE_TEXT = 'text';
    private const string TYPE_NAME = 'name';
    private const string TYPE_OTHER = 'other';

    /** Longest number of digits that always fits into a PHP integer. */
    private const int MAX_INTEGER_DIGITS = 18;

    /** @var list<string>|null */
    private ?array $names = null;

    /** @var list<self::TYPE_*> */
    private array $types = [];

    /**
     * @param resource $statement
     * @param array<string, string> $columnNames
     */
    public function __construct(
        private readonly mixed $statement,
        private readonly array $columnNames,
        private readonly bool $readsDictionary,
        private readonly ?int $rowCount = null,
    ) {}

    public function fetchNumeric(): array|false
    {
        $this->readColumns();
        // The warning is all that is left of an error while a long text is read: the extension forgets its number
        $warning = null;
        set_error_handler(static function (
            int $level,
            string $message
        ) use (&$warning): bool {
            $warning ??= $message;

            return true;
        });
        try {
            $row = oci_fetch_array($this->statement, OCI_NUM | OCI_RETURN_NULLS | OCI_RETURN_LOBS);
        } finally {
            restore_error_handler();
        }
        if ($row === false) {
            if (oci_error($this->statement) !== false) {
                throw OracleException::fromResource($this->statement);
            }

            return false;
        }

        if (in_array(false, $row, true)) {
            // The extension puts false in place of a long text or a file it could not read. No column has such a value. A
            // site would show it as empty, and store that with the next change.
            throw OracleException::fromUnreadValue($warning);
        }

        $values = [];
        foreach ($this->types as $index => $type) {
            $values[] = $this->convert($row[$index] ?? null, $type);
        }

        return $values;
    }

    public function fetchAssociative(): array|false
    {
        $row = $this->fetchNumeric();

        return $row === false ? false : array_combine($this->readColumns(), $row);
    }

    public function fetchOne(): mixed
    {
        return FetchUtils::fetchOne($this);
    }

    public function fetchAllNumeric(): array
    {
        return FetchUtils::fetchAllNumeric($this);
    }

    public function fetchAllAssociative(): array
    {
        return FetchUtils::fetchAllAssociative($this);
    }

    public function fetchFirstColumn(): array
    {
        return FetchUtils::fetchFirstColumn($this);
    }

    public function rowCount(): int
    {
        return $this->rowCount ?? (int)oci_num_rows($this->statement);
    }

    public function columnCount(): int
    {
        return oci_num_fields($this->statement);
    }

    public function getColumnName(int $index): string
    {
        return $this->readColumns()[$index];
    }

    public function free(): void
    {
        oci_cancel($this->statement);
    }

    /**
     * @return list<string>
     */
    private function readColumns(): array
    {
        if ($this->names !== null) {
            return $this->names;
        }

        $this->names = [];
        for ($i = 1, $count = oci_num_fields($this->statement); $i <= $count; ++$i) {
            $name = (string)oci_field_name($this->statement, $i);
            $this->names[] = $this->columnNames[$name] ?? (strtoupper($name) === $name ? strtolower($name) : $name);
            $this->types[] = $this->getColumnType($i, $name);
        }

        return $this->names;
    }

    /**
     * @return self::TYPE_*
     */
    private function getColumnType(
        int $position,
        string $name
    ): string {
        $type = (string)oci_field_type($this->statement, $position);
        if ($type === 'NUMBER') {
            $precision = (int)oci_field_precision($this->statement, $position);
            $scale = (int)oci_field_scale($this->statement, $position);
            if ($scale === -127) {
                // FLOAT has a precision, the result of a calculation has none
                return $precision > 0 ? self::TYPE_FLOAT : self::TYPE_NUMBER;
            }

            return $scale > 0 ? self::TYPE_OTHER : self::TYPE_NUMBER;
        }

        return match (true) {
            $type === 'BINARY_DOUBLE', $type === 'BINARY_FLOAT', $type === 'BDOUBLE', $type === 'BFLOAT' => self::TYPE_FLOAT,
            $this->readsDictionary => preg_match('/(NAME|_TABLE|_COLUMN)$/iD', $name) === 1
                ? self::TYPE_NAME
                : self::TYPE_OTHER,
            in_array($type, ['VARCHAR', 'VARCHAR2', 'NVARCHAR2', 'CHAR', 'NCHAR', 'CLOB', 'NCLOB'], true) => self::TYPE_TEXT,
            default => self::TYPE_OTHER,
        };
    }

    /**
     * @param self::TYPE_* $type
     */
    private function convert(
        mixed $value,
        string $type
    ): mixed {
        if ($value === null) {
            return $type === self::TYPE_TEXT ? '' : null;
        }

        if (!is_string($value)) {
            return $value;
        }

        switch ($type) {
            case self::TYPE_FLOAT:
                return (float)$value;
            case self::TYPE_NUMBER:
                if (strlen(ltrim($value, '-')) <= self::MAX_INTEGER_DIGITS && preg_match('/^-?\d+$/D', $value) === 1) {
                    return (int)$value;
                }

                return $this->addLeadingZero($value);
            case self::TYPE_NAME:
                // names Oracle put into capitals are the lower case ones of the schema
                return preg_match('/^[A-Z][A-Z0-9_$#]*$/D', $value) === 1 ? strtolower($value) : $value;
            default:
                return $type === self::TYPE_OTHER && preg_match('/^-?\.\d+$/D', $value) === 1
                    ? $this->addLeadingZero($value)
                    : $value;
        }
    }

    /**
     * Oracle writes 0.5 as .5.
     */
    private function addLeadingZero(string $number): string
    {
        return (string)preg_replace('/^(-?)\./', '${1}0.', $number);
    }
}
