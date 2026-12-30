<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

/**
 * Describes the collections of a package that keeps data of its own.
 */
interface CollectionProvider
{
    /**
     * @return array<string, mixed> collections by name, in the form of Resources/collections.php
     */
    public function getCollections(): array;
}
