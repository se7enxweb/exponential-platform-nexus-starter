<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Contracts\DoctrineSchema\Database\Collation;

use Doctrine\DBAL\Connection;
use Ibexa\Contracts\DoctrineSchema\Database\DefaultTableOptions;

/**
 * Tells which character set and collation a table needs that is added to an existing site.
 *
 * MySQL and MariaDB refuse to compare texts of two collations ("Illegal mix of collations"). A new table of an existing
 * site therefore has to follow the tables that are there, not the default of the server or of the platform. A new
 * installation has no tables to follow: it uses {@see DefaultTableOptions}.
 */
interface SiteCollationReaderInterface
{
    /**
     * @return TableCollation|null those of the names of the content items. Null when the default options apply: the
     *         database is not MySQL or MariaDB, it has no table of content items, that cannot be read, or it is in
     *         another character set than utf8mb4. A site in the older utf8mb3 ("utf8") is not followed: its new tables
     *         could not hold every character, and the server can compare texts of both character sets.
     */
    public function read(Connection $connection): ?TableCollation;
}
