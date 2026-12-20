<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\PostInstall;

use Composer\Package\Link;
use Composer\Package\Package;
use Composer\Semver\Constraint\Constraint;
use Ibexa\PostInstall\PostInstall;
use PHPUnit\Framework\TestCase;

/**
 * @covers \Ibexa\PostInstall\PostInstall
 */
final class PostInstallTest extends TestCase
{
    public function testReplacedIbexaNamesAreReturned(): void
    {
        $package = $this->createPackage(['ibexa/admin-ui', 'symfony/polyfill-php80', 'ibexa/core']);

        self::assertSame(['ibexa/admin-ui', 'ibexa/core'], PostInstall::getReplacedIbexaPackageNames($package));
    }

    public function testNumericReplaceKeyDoesNotBreakTheScan(): void
    {
        $package = $this->createPackage(['123', 'ibexa/admin-ui']);

        // PHP stores the numeric-string key '123' as the integer 123.
        self::assertContains(123, array_keys($package->getReplaces()));
        self::assertSame(['ibexa/admin-ui'], PostInstall::getReplacedIbexaPackageNames($package));
    }

    public function testNamesThatAreNotVendorNameAreSkipped(): void
    {
        $package = $this->createPackage(['ibexa/', 'ibexa/../../etc', 'ibexa/a/b', 'ibexa/design-engine']);

        self::assertSame(['ibexa/design-engine'], PostInstall::getReplacedIbexaPackageNames($package));
    }

    /**
     * @param list<string> $replacedNames
     */
    private function createPackage(array $replacedNames): Package
    {
        $package = new Package('se7enxweb/example', '1.0.0.0', '1.0.0');
        $replaces = [];
        foreach ($replacedNames as $name) {
            $replaces[$name] = new Link('se7enxweb/example', $name, new Constraint('=', '1.0.0.0'), Link::TYPE_REPLACE, '1.0.0');
        }
        $package->setReplaces($replaces);

        return $package;
    }
}
