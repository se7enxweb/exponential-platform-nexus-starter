<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Doctrine\DBAL\Driver;
use Doctrine\DBAL\Driver\Middleware;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;

/**
 * Opens lost connections again, repeats single statements after a deadlock and logs slow statements, for every
 * database, as far as a project has switched that on. Inside a transaction nothing is repeated: the database has taken back what came before.
 *
 * @internal
 */
final readonly class ResilienceMiddleware implements Middleware
{
    /** Below Doctrine's own logging, above the drivers of the repository. */
    public const int PRIORITY = 500;

    public function __construct(
        private ResilienceOptions $options = new ResilienceOptions(),
        private LoggerInterface $logger = new NullLogger()
    ) {}

    public function wrap(Driver $driver): Driver
    {
        // switched off, the driver stays exactly as it is
        return $this->options->isEnabled() ? new ResilientDriver($driver, $this->options, $this->logger) : $driver;
    }
}
