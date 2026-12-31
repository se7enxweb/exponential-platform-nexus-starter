<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

use Doctrine\DBAL\Platforms\AbstractPlatform;
use Ibexa\Contracts\DoctrineSchema\Exception\UnsupportedDatabaseException;

/**
 * Finds the capabilities of a database. An unknown database is an error, it is never treated as another one.
 */
final class DatabaseCapabilitiesResolver
{
    /** @var list<class-string<DatabaseCapabilitiesInterface>> */
    private const array CAPABILITIES = [
        MySqlCapabilities::class,
        PostgreSqlCapabilities::class,
        SqliteCapabilities::class,
        OracleCapabilities::class,
        SqlServerCapabilities::class,
    ];

    private function __construct()
    {
        // intentionally prevent instantiation
    }

    /**
     * @throws UnsupportedDatabaseException
     */
    public static function resolve(AbstractPlatform $platform): DatabaseCapabilitiesInterface
    {
        return self::find($platform) ?? throw new UnsupportedDatabaseException($platform);
    }

    public static function find(AbstractPlatform $platform): ?DatabaseCapabilitiesInterface
    {
        if ($platform instanceof DatabaseCapabilitiesProviderInterface) {
            return $platform->getDatabaseCapabilities();
        }

        foreach (self::CAPABILITIES as $class) {
            $capabilities = new $class();
            if ($capabilities->supportsPlatform($platform)) {
                return $capabilities;
            }
        }

        return null;
    }
}
