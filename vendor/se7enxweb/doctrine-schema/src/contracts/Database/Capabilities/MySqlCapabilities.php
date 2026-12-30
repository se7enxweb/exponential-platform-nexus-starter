<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Ibexa\Contracts\DoctrineSchema\Database\DatabasePlatformName;

/**
 * MySQL and MariaDB.
 */
final class MySqlCapabilities extends AbstractDatabaseCapabilities
{
    public function getName(): DatabasePlatformName
    {
        return DatabasePlatformName::MySQL;
    }

    public function supportsPlatform(AbstractPlatform $platform): bool
    {
        return $platform instanceof AbstractMySQLPlatform;
    }

    public function getSqlLexicalRules(): SqlLexicalRules
    {
        return new SqlLexicalRules(
            stringQuotes: ["'", '"'],
            identifierQuotes: ['`' => '`'],
            backslashEscapes: true,
            hashComments: true,
        );
    }

    public function getRandomExpression(?int $seed): string
    {
        return 'RAND(' . $seed . ')';
    }

    public function getIntegerCastType(): string
    {
        return 'signed';
    }

    public function getJsonTextExpression(
        string $document,
        string $key
    ): string {
        return sprintf("JSON_UNQUOTE(JSON_EXTRACT(%s, CONCAT('$.\"', %s, '\"')))", $document, $key);
    }

    public function getForeignKeyChecksSql(bool $enabled): string
    {
        return 'SET FOREIGN_KEY_CHECKS = ' . ($enabled ? '1' : '0');
    }
}
