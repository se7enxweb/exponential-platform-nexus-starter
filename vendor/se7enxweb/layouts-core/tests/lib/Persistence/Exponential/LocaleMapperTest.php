<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

#[CoversClass(Gateway::class)]
#[CoversClass(LocaleMapper::class)]
final class LocaleMapperTest extends TestCase
{
    use TestCaseTrait;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testGetLocale(): void
    {
        self::assertSame('de_DE', $this->localeMapper->getLocale('ger-DE'));
        self::assertSame('en_US', $this->localeMapper->getLocale('eng-US'));
        self::assertSame('xxx-YY', $this->localeMapper->getLocale('xxx-YY'));
        self::assertSame('en_GB', $this->localeMapper->getLocale(''));
    }

    public function testConfiguredLocalesComeFirst(): void
    {
        $mapper = new LocaleMapper($this->gateway, 'en', ['ger-DE' => 'de', 'eng-GB' => 'en']);

        self::assertSame('de', $mapper->getLocale('ger-DE'));
        self::assertSame('de', $mapper->getLocale('de'));
        self::assertSame('fr_FR', $mapper->getLocale('fre-FR'));
    }

    public function testSiteWithoutLanguages(): void
    {
        self::assertSame('en_GB', $this->localeMapper->getLocale(''));

        $this->databaseConnection->executeStatement('DELETE FROM ezcontent_language');
        self::assertSame('en_GB', $this->localeMapper->getLocale(''));

        $this->localeMapper->reset();
        self::assertSame('en', $this->localeMapper->getLocale(''));
    }

    public function testGetLanguageCode(): void
    {
        $localeMapper = new LocaleMapper($this->gateway, 'en');

        self::assertSame('ger-DE', $localeMapper->getLanguageCode('de_DE'));
        self::assertNull($localeMapper->getLanguageCode('fr_FR'));
    }
}
