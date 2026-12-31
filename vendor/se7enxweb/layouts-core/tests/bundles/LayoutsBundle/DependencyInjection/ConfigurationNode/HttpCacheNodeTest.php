<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\DependencyInjection\ConfigurationNode;

use Matthias\SymfonyConfigTest\PhpUnit\ConfigurationTestCaseTrait;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\Configuration;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\ConfigurationNode\HttpCacheNode;
use Netgen\Bundle\LayoutsBundle\DependencyInjection\NetgenLayoutsExtension;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Config\Definition\ConfigurationInterface;

#[CoversClass(Configuration::class)]
#[CoversClass(HttpCacheNode::class)]
final class HttpCacheNodeTest extends TestCase
{
    use ConfigurationTestCaseTrait;

    /**
     * @param array<string, int|null> $config
     */
    #[DataProvider('exponentialMaxAgeDataProvider')]
    public function testExponentialMaxAgeSettings(array $config, ?int $expected): void
    {
        $this->assertProcessedConfigurationEquals(
            [['http_cache' => $config]],
            ['http_cache' => ['exponential_max_age' => $expected]],
            'http_cache.exponential_max_age',
        );
    }

    /**
     * @return iterable<mixed>
     */
    public static function exponentialMaxAgeDataProvider(): iterable
    {
        yield [[], 60];

        yield [['exponential_max_age' => 300], 300];

        yield [['exponential_max_age' => 0], 0];

        yield [['exponential_max_age' => null], null];
    }

    public function testExponentialMaxAgeSettingsWithNegativeValue(): void
    {
        $this->assertConfigurationIsInvalid([['http_cache' => ['exponential_max_age' => -1]]]);
    }

    protected function getConfiguration(): ConfigurationInterface
    {
        return new Configuration(new NetgenLayoutsExtension());
    }
}
