<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\DependencyInjection\ConfigurationNode;

use Matthias\SymfonyConfigTest\PhpUnit\ConfigurationTestCaseTrait;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\Configuration;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNode\StorageNode;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\NetgenLayoutsExtension;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Config\Definition\ConfigurationInterface;
use Symfony\Component\Config\Definition\Exception\InvalidConfigurationException;
use Symfony\Component\Config\Definition\Processor;

#[CoversClass(Configuration::class)]
#[CoversClass(StorageNode::class)]
final class StorageNodeTest extends TestCase
{
    use ConfigurationTestCaseTrait;

    #[DataProvider('storageDataProvider')]
    public function testStorageSettings(string $storage): void
    {
        $this->assertProcessedConfigurationEquals([['storage' => $storage]], ['storage' => $storage], 'storage');
    }

    /**
     * @return iterable<array{string}>
     */
    public static function storageDataProvider(): iterable
    {
        yield ['auto'];

        yield ['exponential'];

        yield ['platform'];
    }

    public function testDefaultStorageSettings(): void
    {
        $this->assertProcessedConfigurationEquals([[]], ['storage' => 'auto'], 'storage');
    }

    public function testUnknownStorageIsRefused(): void
    {
        $this->expectException(InvalidConfigurationException::class);
        $this->expectExceptionMessageMatches('/netgen_layouts.storage/');

        new Processor()->processConfiguration($this->getConfiguration(), [['storage' => 'unknown']]);
    }

    protected function getConfiguration(): ConfigurationInterface
    {
        return new Configuration(new NetgenLayoutsExtension());
    }
}
