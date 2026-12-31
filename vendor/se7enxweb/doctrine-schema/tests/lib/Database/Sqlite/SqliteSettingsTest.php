<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\Database\Sqlite;

use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;
use PHPUnit\Framework\TestCase;

final class SqliteSettingsTest extends TestCase
{
    protected function tearDown(): void
    {
        unset($_SERVER[SqliteSettings::ENV_SWITCH], $_SERVER['QBIX_WORKER']);
    }

    public function testDefaultsOfTheCommandLineAndOfWebRequests(): void
    {
        $settings = new SqliteSettings();
        self::assertTrue($settings->isEnabled());
        self::assertSame([300.0, 30.0], [$settings->getTransactionWait(), $settings->getStatementWait()]);

        $_SERVER['QBIX_WORKER'] = '1';
        self::assertSame([25.0, 5.0], [$settings->getTransactionWait(), $settings->getStatementWait()]);
    }

    public function testEnvironmentVariableSwitchesTheDriverOff(): void
    {
        foreach (['off', 'OFF', '0', 'false', 'no', 'disabled'] as $value) {
            $_SERVER[SqliteSettings::ENV_SWITCH] = $value;
            self::assertFalse((new SqliteSettings())->isEnabled(), $value);
        }

        foreach (['', 'on', '1'] as $value) {
            $_SERVER[SqliteSettings::ENV_SWITCH] = $value;
            self::assertTrue((new SqliteSettings())->isEnabled(), $value);
        }

        self::assertFalse((new SqliteSettings(false))->isEnabled());
    }
}
