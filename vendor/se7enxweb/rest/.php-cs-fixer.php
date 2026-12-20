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
    'phpdoc_no_empty_return' => false,
]);

return $configFactory
    ->buildConfig()
    ->setFinder(
        PhpCsFixer\Finder::create()
            ->in([
                __DIR__ . '/src',
                __DIR__ . '/tests',
            ])
            ->files()->name('*.php')
            // MIT-licensed code copied from ibexa/templated-uri-router: its license header must stay
            ->notPath(['bundle/Routing/Rfc6570Generator.php', 'bundle/Routing/Rfc6570GeneratorTest.php'])
    );
