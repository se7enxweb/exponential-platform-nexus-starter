<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database;

use Closure;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Schema\Comparator;
use Doctrine\DBAL\Schema\ComparatorConfig;
use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Schema\TableDiff;

/**
 * Compares a table with what the platform makes of the wanted one. What it leaves out, such as ON UPDATE, would
 * otherwise be reported as missing every time, and no statement could add it.
 *
 * @internal
 */
final class WantedTableComparator extends Comparator
{
    /**
     * @param Closure(Table): Table $removeUnsupported gets a copy
     */
    public function __construct(
        AbstractPlatform $platform,
        private readonly Comparator $comparator,
        ComparatorConfig $config,
        private readonly Closure $removeUnsupported
    ) {
        parent::__construct($platform, $config);
    }

    public function compareTables(
        Table $oldTable,
        Table $newTable
    ): TableDiff {
        return $this->comparator->compareTables($oldTable, ($this->removeUnsupported)(clone $newTable));
    }

    public static function removeUpdateRules(Table $table): Table
    {
        foreach ($table->getForeignKeys() as $foreignKey) {
            if ($foreignKey->onUpdate() === null) {
                continue;
            }

            $options = $foreignKey->getOptions();
            unset($options['onUpdate']);
            $table->dropForeignKey($foreignKey->getName());
            $table->addForeignKeyConstraint(
                $foreignKey->getForeignTableName(),
                array_values($foreignKey->getLocalColumns()),
                array_values($foreignKey->getForeignColumns()),
                $options,
                $foreignKey->getName()
            );
        }

        return $table;
    }
}
