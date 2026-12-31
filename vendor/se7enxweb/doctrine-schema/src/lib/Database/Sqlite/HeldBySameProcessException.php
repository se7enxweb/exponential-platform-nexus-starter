<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\Sqlite;

use RuntimeException;

/**
 * Another connection of this same process has a transaction open on the database, so waiting could never end.
 *
 * @internal
 */
final class HeldBySameProcessException extends RuntimeException {}
