<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Oracle;

use Ibexa\Tests\DoctrineSchema\Database\Oracle\FailingLob;
use OCILob;

/**
 * PHP takes this function instead of its own one inside the namespace of the driver.
 *
 * @param resource $connection
 */
function oci_new_descriptor(
    $connection,
    int $type
): ?OCILob {
    return FailingLob::$isUsed ? new FailingLob() : \oci_new_descriptor($connection, $type);
}
