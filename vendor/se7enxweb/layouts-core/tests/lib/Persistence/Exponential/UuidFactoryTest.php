<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Uuid;

#[CoversClass(UuidFactory::class)]
final class UuidFactoryTest extends TestCase
{
    public function testUuidOfNumericId(): void
    {
        $uuid = UuidFactory::create(UuidFactory::TYPE_BLOCK, 4711);

        self::assertTrue(Uuid::isValid($uuid));
        self::assertSame($uuid, UuidFactory::create(UuidFactory::TYPE_BLOCK, 4711));
        self::assertNotSame($uuid, UuidFactory::create(UuidFactory::TYPE_ZONE, 4711));
        self::assertSame(4711, UuidFactory::getId(UuidFactory::TYPE_BLOCK, $uuid));
        self::assertNull(UuidFactory::getId(UuidFactory::TYPE_ZONE, $uuid));
        self::assertNull(UuidFactory::getId(UuidFactory::TYPE_BLOCK, 'd0000000-0000-4000-8000-000000000201'));
    }

    public function testUuidOfLayout(): void
    {
        $uuid = 'bbbbbbbb-2222-5222-8000-2222222222bb';

        self::assertSame($uuid, UuidFactory::createForLayout('BBBBBBBB2222522280002222222222bb'));
        self::assertSame($uuid, UuidFactory::createForLayout($uuid));
        self::assertSame('bbbbbbbb2222522280002222222222bb', UuidFactory::getLayoutIdentifier($uuid));

        self::assertTrue(Uuid::isValid(UuidFactory::createForLayout('home')));
        self::assertSame(UuidFactory::createForLayout('home'), UuidFactory::createForLayout('home'));
        self::assertNotSame(UuidFactory::createForLayout('home'), UuidFactory::createForLayout('about'));
    }
}
