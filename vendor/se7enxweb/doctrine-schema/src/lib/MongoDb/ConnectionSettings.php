<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use InvalidArgumentException;

/**
 * Address, database name and options of a MongoDB connection.
 *
 * The settings of an Exponential installation lead to the same address Exponential itself uses.
 *
 * This class and the others of the namespace use nothing of Doctrine or Symfony and the syntax of PHP 7.1, because
 * the older lines carry the same files.
 */
final class ConnectionSettings
{
    private const DEFAULT_PORT = 27017;

    /** @var string */
    private $uri;

    /** @var string */
    private $database;

    private function __construct(
        string $uri,
        string $database
    ) {
        if ($database === '' || preg_match('#[/\\\\. "$*<>:|?\x00]#', $database) === 1) {
            throw new InvalidArgumentException(
                $database === ''
                    ? 'The address of the MongoDB database names no database. Write it as mongodb://server:27017/database'
                    : sprintf('"%s" is not a valid name of a MongoDB database', $database)
            );
        }

        $this->uri = $uri;
        $this->database = $database;
    }

    public static function supports(string $url): bool
    {
        return preg_match('#^mongodb(\+srv)?://#i', $url) === 1;
    }

    /**
     * @param string $url for example mongodb://user:password@db1,db2/database?replicaSet=rs0
     */
    public static function fromUrl(string $url): self
    {
        // The address is not repeated in the message: it can hold a password
        if (preg_match('#^mongodb(?:\+srv)?://[^/?]+(?:/([^?]*))?(\?.*)?$#i', $url, $matches) !== 1) {
            throw new InvalidArgumentException(
                'The address of the MongoDB database is not valid. Write it as mongodb://server:27017/database'
            );
        }

        return new self($url, rawurldecode($matches[1] ?? ''));
    }

    /**
     * @param array<string, mixed> $databaseSettings block DatabaseSettings of Exponential's site.ini
     * @param array<string, mixed> $wireSettings block MongoWireSettings of Exponential's site.ini
     */
    public static function fromExponentialSettings(
        array $databaseSettings,
        array $wireSettings = []
    ): self {
        $server = self::text($databaseSettings, 'Server');
        $port = (int)self::text($databaseSettings, 'Port');
        $user = self::text($databaseSettings, 'User');
        $password = self::text($databaseSettings, 'Password');
        $database = self::text($databaseSettings, 'Database');

        $credentials = '';
        if ($user !== '') {
            $credentials = rawurlencode($user) . ($password !== '' ? ':' . rawurlencode($password) : '') . '@';
        }

        $query = [];
        foreach (self::exponentialOptions($wireSettings) as $name => $value) {
            $query[] = rawurlencode($name) . '=' . rawurlencode($value);
        }

        return new self(
            sprintf(
                'mongodb://%s%s:%d/%s%s',
                $credentials,
                $server !== '' ? $server : 'localhost',
                $port > 0 ? $port : self::DEFAULT_PORT,
                rawurlencode($database),
                $query !== [] ? '?' . implode('&', $query) : ''
            ),
            $database
        );
    }

    /**
     * Address with user and password. Not for messages and logs.
     */
    public function getUri(): string
    {
        return $this->uri;
    }

    public function getDatabase(): string
    {
        return $this->database;
    }

    /**
     * @param array<string, mixed> $settings
     *
     * @return array<string, string>
     */
    private static function exponentialOptions(array $settings): array
    {
        $options = [];
        if (self::text($settings, 'TLS') === 'enabled') {
            $options['tls'] = 'true';
            if (self::text($settings, 'TLSCAFile') !== '') {
                $options['tlsCAFile'] = self::text($settings, 'TLSCAFile');
            }
        }
        $retryWrites = self::text($settings, 'RetryWrites');
        if ($retryWrites !== '' && $retryWrites !== 'enabled') {
            $options['retryWrites'] = 'false';
        }
        $replicaSet = self::text($settings, 'ReplicaSet');
        if ($replicaSet !== '' && $replicaSet !== 'none') {
            $options['replicaSet'] = $replicaSet;
        }
        if (self::text($settings, 'AuthSource') !== '') {
            $options['authSource'] = self::text($settings, 'AuthSource');
        }
        if (self::text($settings, 'ReadPreference') !== '') {
            $options['readPreference'] = self::text($settings, 'ReadPreference');
        }

        $extraOptions = isset($settings['URIOptions']) ? (array)$settings['URIOptions'] : [];
        foreach ($extraOptions as $name => $value) {
            if (is_int($name)) {
                if (strpos((string)$value, '=') === false) {
                    continue;
                }
                list($name, $value) = explode('=', (string)$value, 2);
            }
            $name = trim($name);
            if (preg_match('/^[A-Za-z][A-Za-z0-9]*$/', $name) === 1) {
                $options[$name] = trim((string)$value);
            }
        }

        return $options;
    }

    /**
     * @param array<string, mixed> $settings
     */
    private static function text(
        array $settings,
        string $name
    ): string {
        return isset($settings[$name]) && is_scalar($settings[$name]) ? trim((string)$settings[$name]) : '';
    }
}
