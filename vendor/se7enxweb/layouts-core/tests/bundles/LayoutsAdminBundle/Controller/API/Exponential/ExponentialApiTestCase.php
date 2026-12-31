<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Tests\Controller\API\Exponential;

use Doctrine\DBAL\Connection;
use Netgen\Layouts\Tests\Persistence\Doctrine\DatabaseTrait;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

use function array_keys;
use function array_reverse;

/**
 * Sends requests to the administration of a site whose layouts are stored by Exponential.
 */
abstract class ExponentialApiTestCase extends WebTestCase
{
    use DatabaseTrait;

    private const string FIXTURES_PATH = __DIR__ . '/../../../../../_fixtures';

    final protected KernelBrowser $client;

    final protected Connection $connection;

    protected function setUp(): void
    {
        $this->client = self::createClient(
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'PHP_AUTH_USER' => 'admin',
                'PHP_AUTH_PW' => 'admin',
            ],
        );

        // The tables of the platform exist, but do not have any layouts
        $this->createDatabase();
        $this->connection = $this->databaseConnection;

        /** @var array<string, mixed> $platformData */
        $platformData = require self::FIXTURES_PATH . '/data.php';
        foreach (array_reverse(array_keys($platformData)) as $tableName) {
            $this->connection->executeStatement('DELETE FROM ' . $tableName);
        }

        $this->dropExponentialTables();
        $this->createDatabase(self::FIXTURES_PATH . '/exponential');
    }

    protected function tearDown(): void
    {
        $this->dropExponentialTables();
        $this->closeDatabase();

        parent::tearDown();
    }

    /**
     * Updates the tables of Exponential to a version with settings of blocks and old versions of layouts.
     */
    final protected function addExponentialSettings(): void
    {
        $this->executeStatements('settings', self::FIXTURES_PATH . '/exponential/schema');
    }

    private function dropExponentialTables(): void
    {
        /** @var array<string, mixed> $exponentialData */
        $exponentialData = require self::FIXTURES_PATH . '/exponential/data.php';
        foreach ([...array_keys($exponentialData), 'explayouts_layout_version'] as $tableName) {
            $this->connection->executeStatement('DROP TABLE IF EXISTS ' . $tableName);
        }
    }
}
