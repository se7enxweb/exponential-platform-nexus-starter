<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;

final class SqliteCapabilities extends AbstractDatabaseCapabilities
{
    public function getName(): DatabasePlatformName
    {
        return DatabasePlatformName::SQLite;
    }

    public function supportsPlatform(AbstractPlatform $platform): bool
    {
        return $platform instanceof SQLitePlatform;
    }

    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules(identifierQuotes: ['"' => '"', '`' => '`', '[' => ']']);
    }

    /**
     * The file is created by the first connection.
     */
    public function supportsCreateDatabase(): bool
    {
        return false;
    }

    public function supportsRowLock(): bool
    {
        return false;
    }

    /**
     * One writer at a time for the whole file.
     */
    public function supportsParallelWriters(): bool
    {
        return false;
    }

    public function getRandomExpression(?int $seed): string
    {
        return 'random()';
    }

    public function getJsonTextExpression(
        string $document,
        string $key
    ): string {
        return sprintf("json_extract(%s, '$.\"' || %s || '\"')", $document, $key);
    }

    /**
     * SQLite does not check foreign keys unless the connection asks for it, so there is nothing to switch on again.
     */
    public function getForeignKeyChecksSql(bool $enabled): ?string
    {
        return $enabled ? null : 'PRAGMA foreign_keys = OFF';
    }
}
