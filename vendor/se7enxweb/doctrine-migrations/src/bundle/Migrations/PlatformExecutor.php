<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Bundle\DoctrineMigrations\Migrations;

use Doctrine\Migrations\Exception\AbortMigration;
use Doctrine\Migrations\Metadata\MigrationPlan;
use Doctrine\Migrations\MigratorConfiguration;
use Doctrine\Migrations\Query\Query;
use Doctrine\Migrations\Version\ExecutionResult;
use Doctrine\Migrations\Version\Executor;
use Ibexa\Contracts\DoctrineMigrations\Migrations\MigrationRunContext;
use Psr\Log\LoggerInterface;
use Throwable;

/**
 * Lets a migration know whether it is part of a dry run, and tells what to do if one stops halfway.
 */
final class PlatformExecutor implements Executor
{
    private const string STOPPED = 'Migration {version} stopped and is not recorded. It ran without a transaction, so a part of its'
        . ' changes may be in the database. Run "migrate" on one server only. If another run was active at the same time,'
        . ' wait for its end, then run "migrate" again. If not, compare the database with the migration first.';

    public function __construct(
        private readonly Executor $executor,
        private readonly DryRunSchemaDiffProvider $schemaDiffProvider,
        private readonly MigrationRunContext $runContext,
        private readonly LoggerInterface $logger,
    ) {
    }

    public function addSql(Query $sqlQuery): void
    {
        $this->executor->addSql($sqlQuery);
    }

    public function execute(MigrationPlan $plan, MigratorConfiguration $configuration): ExecutionResult
    {
        $dryRun = $configuration->isDryRun();
        $this->runContext->setDryRun($dryRun);
        $this->schemaDiffProvider->setDryRunMigration($dryRun ? $plan->getMigration() : null);

        try {
            return $this->executor->execute($plan, $configuration);
        } catch (Throwable $e) {
            // A migration aborts itself before its statements run.
            if (!$dryRun && !$e instanceof AbortMigration && !$plan->getMigration()->isTransactional()) {
                $this->logger->warning(self::STOPPED, ['version' => (string)$plan->getVersion()]);
            }

            throw $e;
        } finally {
            $this->runContext->setDryRun(false);
            $this->schemaDiffProvider->setDryRunMigration(null);
        }
    }
}
