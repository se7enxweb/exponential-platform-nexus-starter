<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Capabilities;

/**
 * For a Doctrine platform class that brings its own capabilities, e.g. a database driver of a project.
 */
interface DatabaseCapabilitiesProviderInterface
{
    public function getDatabaseCapabilities(): DatabaseCapabilitiesInterface;
}
