<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

use Ibexa\CodeStyle\PhpCsFixer\InternalConfigFactory;

$configFactory = new InternalConfigFactory();
// Published as se7enxweb/*: the rule set is not guessed from an ibexa/ package name, so name it.
$configFactory->withRuleSet(new Ibexa\CodeStyle\PhpCsFixer\Sets\Ibexa60RuleSet());
$configFactory->withRules([
    'declare_strict_types' => false,
]);

return $configFactory
    ->buildConfig()
    ->setFinder(
        PhpCsFixer\Finder::create()
            ->in(
                array_filter([
                    __DIR__ . '/src',
                    __DIR__ . '/tests',
                    __DIR__ . '/spec',
                ], 'is_dir')
            )
            ->files()->name('*.php')
    );
