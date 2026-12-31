<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Driver\AbstractOracleDriver;
use Doctrine\DBAL\Driver\API\ExceptionConverter;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Schema\AbstractSchemaManager;
use Ibexa\DoctrineSchema\Database\DbPlatform\OracleDbPlatform;
use SensitiveParameter;
use WeakReference;

/**
 * Connects with the PHP extension oci8. The path of a database URL is the service name:
 * oci8://user:password@host:1521/SERVICE.
 *
 * @internal
 */
final class OracleDriver extends AbstractOracleDriver
{
    /**
     * Texts are measured in characters, numbers and dates have one format whatever the language of the server is.
     */
    private const array SESSION_SETTINGS = [
        'NLS_DATE_FORMAT' => 'YYYY-MM-DD HH24:MI:SS',
        'NLS_TIMESTAMP_FORMAT' => 'YYYY-MM-DD HH24:MI:SS',
        'NLS_TIMESTAMP_TZ_FORMAT' => 'YYYY-MM-DD HH24:MI:SS TZH:TZM',
        'NLS_NUMERIC_CHARACTERS' => '. ',
        'NLS_LENGTH_SEMANTICS' => 'CHAR',
        'NLS_SORT' => 'BINARY',
        'NLS_COMP' => 'BINARY',
    ];

    /** @var array<string, WeakReference<OracleConnection>> who uses a persistent session */
    private static array $persistentConnections = [];

    public function connect(
        #[SensitiveParameter]
        array $params,
    ): OracleConnection {
        $arguments = [
            (string)($params['user'] ?? ''),
            (string)($params['password'] ?? ''),
            $this->getEasyConnectString($this->nameService($params)),
            $this->getCharacterSet($params['charset'] ?? null),
        ];
        $isPersistent = !empty($params['persistent']);
        $key = hash('sha256', serialize($arguments));
        // oci8 gives the same session for the same arguments, and two connections must not share a transaction
        $isSessionFree = (self::$persistentConnections[$key] ?? null)?->get() === null;
        $connection = $isPersistent && $isSessionFree
            ? @oci_pconnect(...$arguments)
            : @oci_new_connect(...$arguments);
        if ($connection === false) {
            throw OracleException::fromResource(null);
        }

        // whoever used the session before may have left a transaction open
        if ($isPersistent && $isSessionFree && !@oci_rollback($connection)) {
            throw OracleException::fromResource($connection);
        }

        $settings = '';
        foreach (self::SESSION_SETTINGS as $name => $value) {
            $settings .= sprintf(" %s = '%s'", $name, $value);
        }

        $oracleConnection = new OracleConnection($connection, new OracleSqlTranslator());
        $oracleConnection->exec('ALTER SESSION SET' . $settings);
        if ($isPersistent && $isSessionFree) {
            self::$persistentConnections[$key] = WeakReference::create($oracleConnection);
        }

        return $oracleConnection;
    }

    public function getDatabasePlatform(): OracleDbPlatform
    {
        return new OracleDbPlatform();
    }

    /**
     * @return AbstractSchemaManager<AbstractPlatform>
     */
    public function getSchemaManager(
        Connection $conn,
        AbstractPlatform $platform
    ): AbstractSchemaManager {
        return $platform->createSchemaManager($conn);
    }

    public function getExceptionConverter(): ExceptionConverter
    {
        return new OracleExceptionConverter(parent::getExceptionConverter());
    }

    /**
     * The name in the address is the one of a service. Doctrine DBAL 3 takes it for a SID unless "service" is set.
     *
     * @param array<string, mixed> $params
     *
     * @return array<string, mixed>
     */
    private function nameService(array $params): array
    {
        if (isset($params['sid']) && !isset($params['servicename'])) {
            unset($params['service']);

            return ['servicename' => $params['sid']] + $params;
        }

        return ['service' => true] + $params;
    }

    /**
     * The Doctrine bundle asks for "utf8" when the configuration names no encoding. The character set
     * Oracle calls "UTF8" has no characters of four bytes.
     */
    private function getCharacterSet(?string $charset): string
    {
        $charset ??= 'utf8';

        return match (strtolower($charset)) {
            'utf8', 'utf-8', 'utf8mb4' => 'AL32UTF8',
            default => $charset,
        };
    }
}
