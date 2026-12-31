<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Unit;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Platforms\MySQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\Migrations\Exception\AbortMigration;
use Doctrine\Migrations\Metadata\MigrationPlan;
use Doctrine\Migrations\MigratorConfiguration;
use Doctrine\Migrations\Provider\SchemaDiffProvider;
use Doctrine\Migrations\Version\Direction;
use Doctrine\Migrations\Version\Executor;
use Doctrine\Migrations\Version\Version;
use Ibexa\Bundle\DoctrineMigrations\Migrations\DryRunSchemaDiffProvider;
use Ibexa\Bundle\DoctrineMigrations\Migrations\PlatformExecutor;
use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use Ibexa\Tests\DoctrineMigrations\Unit\Fixtures\ExposedMigration;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use RuntimeException;
use Throwable;

final class PlatformExecutorTest extends TestCase
{
    #[DataProvider('provideRuns')]
    public function testOnlyAStopHalfwayIsExplained(AbstractPlatform $platform, Throwable $error, bool $dryRun, int $warnings): void
    {
        $connection = $this->createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn($platform);
        $version = new Version(ExposedMigration::class);
        $plan = new MigrationPlan($version, new ExposedMigration($connection, new NullLogger()), Direction::UP);

        $inner = $this->createStub(Executor::class);
        $inner->method('execute')->willThrowException($error);
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::exactly($warnings))->method('warning')
            ->with(self::stringContains('on one server only'), ['version' => ExposedMigration::class]);
        $executor = new PlatformExecutor(
            $inner,
            new DryRunSchemaDiffProvider($this->createStub(SchemaDiffProvider::class)),
            new MigrationRunContext(),
            $logger,
        );

        $this->expectExceptionObject($error);
        $executor->execute($plan, (new MigratorConfiguration())->setDryRun($dryRun));
    }

    /**
     * @return iterable<string, array{AbstractPlatform, Throwable, bool, int}>
     */
    public static function provideRuns(): iterable
    {
        $error = new RuntimeException('Failed');

        yield 'without a transaction' => [new MySQLPlatform(), $error, false, 1];
        yield 'dry run' => [new MySQLPlatform(), $error, true, 0];
        yield 'the migration aborted itself' => [new MySQLPlatform(), new AbortMigration('No'), false, 0];
        yield 'in a transaction' => [new SQLitePlatform(), $error, false, 0];
    }
}
