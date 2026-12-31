<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

/*
 * Runs migrations as "doctrine:migrations:migrate" does, with the connection of a project, and saves something afterwards.
 *
 * php migrate.php <database> <all or nothing: 0|1> <versions, separated by commas>
 */

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\Migrations\Configuration\Configuration;
use Doctrine\Migrations\Configuration\Connection\ExistingConnection;
use Doctrine\Migrations\Configuration\Migration\ExistingConfiguration;
use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\Metadata\Storage\TableMetadataStorageConfiguration;
use Doctrine\Migrations\MigratorConfiguration;
use Doctrine\Migrations\Version\Direction;
use Doctrine\Migrations\Version\Version;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use Ibexa\DoctrineSchema\Driver\Sqlite\Driver;

require __DIR__ . '/../../../../../vendor/autoload.php';

[, $database, $allOrNothing, $versions] = $_SERVER['argv'];
$factory = new SqliteConnectionFactory(new ConnectionFactory(), new SqliteSettings());
$connection = $factory->createConnection(['url' => 'sqlite:///' . $database]);

$configuration = new Configuration();
$configuration->setMetadataStorageConfiguration(new TableMetadataStorageConfiguration());
$classes = [];
foreach (explode(',', $versions) as $name) {
    require __DIR__ . '/migrations/' . $name . '.php';
    $class = 'Ibexa\Tests\DoctrineSchema\Driver\Sqlite\Migrations\\' . $name;
    $configuration->addMigrationClass($class);
    $classes[] = new Version($class);
}

$dependencies = DependencyFactory::fromConnection(
    new ExistingConfiguration($configuration),
    new ExistingConnection($connection)
);
$dependencies->getMetadataStorage()->ensureInitialized();
$failure = null;
try {
    $dependencies->getMigrator()->migrate(
        $dependencies->getMigrationPlanCalculator()->getPlanForVersions($classes, Direction::UP),
        (new MigratorConfiguration())->setAllOrNothing($allOrNothing === '1')
    );
} catch (Throwable $e) {
    $failure = $e->getMessage();
}

$level = $connection->getTransactionNestingLevel();
$connection->executeStatement('CREATE TABLE IF NOT EXISTS afterwards (name TEXT)');
$connection->beginTransaction();
$connection->insert('afterwards', ['name' => 'in a transaction']);
$connection->commit();
$connection->insert('afterwards', ['name' => 'on its own']);

echo "\n" . json_encode([
    'failure' => $failure,
    'level' => $level,
    'driver' => $connection->getDriver()::class === Driver::class,
]);
