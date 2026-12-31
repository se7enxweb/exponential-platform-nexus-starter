<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Storage;

use Netgen\Layouts\Persistence\Storage\StorageCapabilities;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

#[CoversClass(StorageCapabilities::class)]
final class StorageCapabilitiesTest extends TestCase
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

    public function testPlatformStorageSupportsEverything(): void
    {
        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_PLATFORM);

        self::assertFalse($capabilities->isLimited());
        self::assertTrue($capabilities->supports('nglayouts:block:add'));
        self::assertTrue($capabilities->supports('nglayouts:mapping:edit'));
        self::assertTrue($capabilities->supports('nglayouts:layout:edit_description'));
        self::assertFalse($capabilities->supports('nglayouts:layout:versions'));
        self::assertTrue($capabilities->supportsQueryType('ibexa_content_tags'));
        self::assertTrue($capabilities->supportsItemType('ibexa_content'));
    }

    #[DataProvider('exponentialStorageDataProvider')]
    public function testExponentialStorage(string $change, bool $isSupported): void
    {
        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_EXPONENTIAL);

        self::assertTrue($capabilities->isLimited());
        self::assertSame($isSupported, $capabilities->supports($change));
    }

    /**
     * @return iterable<mixed>
     */
    public static function exponentialStorageDataProvider(): iterable
    {
        return [
            ['nglayouts:layout:edit', true],
            ['nglayouts:layout:clear_cache', true],
            ['nglayouts:block:edit', true],
            ['nglayouts:layout:add', true],
            ['nglayouts:layout:edit_description', false],
            ['nglayouts:layout:versions', false],
            ['nglayouts:collection:item_view_type', false],
            ['nglayouts:layout:delete', false],
            ['nglayouts:block:add', true],
            ['nglayouts:block:delete', true],
            ['nglayouts:block:restore', true],
            ['nglayouts:collection:edit', true],
            ['nglayouts:collection:items', true],
            ['nglayouts:layout:link_zone', true],
            ['nglayouts:mapping:edit', true],
            ['nglayouts:mapping:edit_description', false],
            ['nglayouts:mapping:activate', true],
            ['nglayouts:mapping:delete', true],
            ['nglayouts:mapping:reorder', true],
            ['nglayouts:mapping:edit_group', false],
        ];
    }

    public function testLayoutTypesOfExponential(): void
    {
        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_EXPONENTIAL);

        self::assertTrue($capabilities->supportsLayoutType('layout_6'));
        self::assertTrue($capabilities->supportsLayoutType('hero'));
        self::assertFalse($capabilities->supportsLayoutType('admin_3col'));
        self::assertFalse($capabilities->supportsLayoutType('project_type'));
        self::assertTrue($this->createCapabilities(StorageSelector::STORAGE_PLATFORM)->supportsLayoutType('project_type'));
    }

    public function testListsOfExponential(): void
    {
        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_EXPONENTIAL);

        self::assertTrue($capabilities->supportsQueryType('ibexa_content_search'));
        self::assertTrue($capabilities->supportsQueryType('content_by_topic'));
        self::assertFalse($capabilities->supportsQueryType('ibexa_content_tags'));
        self::assertTrue($capabilities->supportsQueryParameter('ibexa_content_search', 'query_type'));
        self::assertTrue($capabilities->supportsQueryParameter('content_by_topic', 'sort_type'));
        self::assertFalse($capabilities->supportsQueryParameter('content_by_topic', 'query_type'));
        self::assertTrue($capabilities->supportsItemType('ibexa_location'));
        self::assertFalse($capabilities->supportsItemType('ibexa_content'));
    }

    public function testMappingsOfExponential(): void
    {
        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_EXPONENTIAL);

        self::assertTrue($capabilities->supportsTargetType('ibexa_location'));
        self::assertTrue($capabilities->supportsTargetType('ibexa_semantic_path_info_prefix'));
        self::assertFalse($capabilities->supportsTargetType('path_info'));
        self::assertFalse($capabilities->supportsTargetType('route'));
        self::assertTrue($capabilities->supportsConditionType('ibexa_site_access'));
        self::assertTrue($capabilities->supportsConditionType('time'));
        self::assertFalse($capabilities->supportsConditionType('exception'));

        $capabilities = $this->createCapabilities(StorageSelector::STORAGE_PLATFORM);

        self::assertTrue($capabilities->supportsTargetType('route'));
        self::assertTrue($capabilities->supportsConditionType('exception'));
    }

    private function createCapabilities(string $storage): StorageCapabilities
    {
        return new StorageCapabilities(new StorageSelector($this->gateway, $storage), $this->gateway, $this->identifierMap);
    }
}
