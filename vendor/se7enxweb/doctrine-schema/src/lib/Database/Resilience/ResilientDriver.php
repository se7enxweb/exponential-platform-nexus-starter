<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Resilience;

use Doctrine\DBAL\Driver;
use Doctrine\DBAL\Driver\Connection;
use Doctrine\DBAL\Driver\Middleware\AbstractDriverMiddleware;
use Psr\Log\LoggerInterface;
use SensitiveParameter;

/**
 * @internal
 */
final class ResilientDriver extends AbstractDriverMiddleware
{
    public function __construct(
        Driver $driver,
        private readonly ResilienceOptions $options,
        private readonly LoggerInterface $logger
    ) {
        parent::__construct($driver);
    }

    public function connect(
        #[SensitiveParameter]
        array $params
    ): Connection {
        return new ResilientConnection(
            fn (): Connection => parent::connect($params),
            $this->getExceptionConverter(),
            $this->options,
            $this->logger
        );
    }
}
