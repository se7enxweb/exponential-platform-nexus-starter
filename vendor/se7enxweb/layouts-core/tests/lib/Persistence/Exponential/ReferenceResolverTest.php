<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;

#[CoversClass(Gateway::class)]
#[CoversClass(ReferenceResolver::class)]
final class ReferenceResolverTest extends TestCase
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

    public function testLocations(): void
    {
        self::assertSame(97, $this->referenceResolver->resolveLocationId(97));
        self::assertSame(152, $this->referenceResolver->resolveLocationId(190));
        self::assertSame(152, $this->referenceResolver->resolveLocationId(721));
        self::assertNull($this->referenceResolver->resolveLocationId(195));
        self::assertNull($this->referenceResolver->resolveLocationId(0));
    }

    public function testComponentContent(): void
    {
        self::assertSame(205, $this->referenceResolver->resolveComponentContentId(757));
        self::assertSame(293, $this->referenceResolver->resolveComponentContentId(1202));
        self::assertSame(1000, $this->referenceResolver->resolveComponentContentId(224));
        self::assertSame(205, $this->referenceResolver->resolveComponentContentId(205));
        self::assertNull($this->referenceResolver->resolveComponentContentId(0));
    }

    public function testLinks(): void
    {
        self::assertSame(152, $this->referenceResolver->resolveLocationLink('152'));
        self::assertSame(183, $this->referenceResolver->resolveLocationLink('exp-remote-location://media-n-851'));
        self::assertSame(0, $this->referenceResolver->resolveLocationLink('exp-remote-location://unknown'));
        self::assertSame(152, $this->referenceResolver->resolveLocationLink('ibexa-location://190'));
        self::assertSame(190, $this->referenceResolver->resolveLocationLink('ezlocation://190'));
        self::assertSame(152, $this->referenceResolver->resolveLocationLink('ezcontent://300'));
        self::assertNull($this->referenceResolver->resolveLocationLink('/recipes'));
        self::assertNull($this->referenceResolver->resolveLocationLink('https://example.com'));
    }
}
