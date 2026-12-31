<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;

/**
 * What the repository has to know about a database beyond what Doctrine DBAL tells.
 *
 * There is one class per database, found with {@see DatabaseCapabilitiesResolver}. Extend
 * {@see AbstractDatabaseCapabilities} rather than implementing this interface: it answers a method
 * added later with the behavior every database had until then.
 */
interface DatabaseCapabilitiesInterface
{
    public function getName(): DatabasePlatformName;

    public function supportsPlatform(AbstractPlatform $platform): bool;

    /**
     * How texts, names and comments are written in SQL.
     */
    public function getSqlLexicalRules(): SqlLexicalRules;

    /**
     * Columns of the tables of Exponential that have another name on this database.
     *
     * @return array<string, array<string, string>> name on this database, per column and table name of Exponential
     */
    public function getExponentialColumnNames(): array;

    /**
     * False when creating a database is no statement of its own, and the installer has to skip it.
     */
    public function supportsCreateDatabase(): bool;

    /**
     * Whether SELECT ... FOR UPDATE locks the rows it reads.
     */
    public function supportsRowLock(): bool;

    /**
     * Whether several processes can write at the same time without waiting for each other.
     */
    public function supportsParallelWriters(): bool;

    /**
     * Whether the database stores an empty text as NULL.
     */
    public function isEmptyStringNull(): bool;

    /**
     * SQL for the next value of a sequence, to be used as the value of a column in an INSERT.
     *
     * Null when the database assigns ids by itself: the column then gets NULL.
     */
    public function getSequenceNextValueExpression(string $sequenceName): ?string;

    /**
     * SQL for a random number, to sort by.
     */
    public function getRandomExpression(?int $seed): string;

    /**
     * Name of the type for a whole number in CAST(... AS ...).
     */
    public function getIntegerCastType(): string;

    /**
     * SQL for the value of a key of a JSON object, as text.
     */
    public function getJsonTextExpression(
        string $document,
        string $key
    ): string;

    /**
     * Statement that switches the foreign key checks of the connection off or on again, null when there is none.
     */
    public function getForeignKeyChecksSql(bool $enabled): ?string;

    /**
     * Statements that delete every row of the tables, in the order they have to run.
     *
     * @param list<string> $quotedTableNames
     *
     * @return list<string>
     */
    public function getEmptyTablesSql(array $quotedTableNames): array;

    /**
     * Moves the counters for new ids past the highest id of each table, after rows with fixed ids were inserted.
     *
     * Only for an import of such rows. The counter is set to the highest id plus 1, also when it stood higher before, so
     * in a database in use the ids of deleted rows would be given out again. Compare the counters before a call there.
     *
     * @throws Exception
     */
    public function resetIdCounters(Connection $connection): void;
}
