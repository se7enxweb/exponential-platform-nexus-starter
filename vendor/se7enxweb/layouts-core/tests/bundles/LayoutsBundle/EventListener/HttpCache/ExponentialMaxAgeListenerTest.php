<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\EventListener\HttpCache;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\InvalidArgumentException;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Netgen\Bundle\LayoutsBundle\EventListener\HttpCache\ExponentialMaxAgeListener;
use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\View\View\BlockView;
use Netgen\Layouts\View\View\LayoutView;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

#[CoversClass(ExponentialMaxAgeListener::class)]
final class ExponentialMaxAgeListenerTest extends TestCase
{
    public function testGetSubscribedEvents(): void
    {
        self::assertSame(
            [ResponseEvent::class => ['onKernelResponse', -20]],
            ExponentialMaxAgeListener::getSubscribedEvents(),
        );
    }

    /**
     * @param array<string, mixed> $attributes
     */
    #[DataProvider('responseDataProvider')]
    public function testOnKernelResponse(
        ?string $cacheControl,
        ?string $expected,
        array $attributes = ['nglLayoutView' => false],
        string $storage = StorageSelector::STORAGE_EXPONENTIAL,
        ?int $maxAge = 60,
        int $requestType = HttpKernelInterface::MAIN_REQUEST,
    ): void {
        $request = Request::create('/');
        $request->attributes->add($attributes);

        $response = new Response();
        if ($cacheControl !== null) {
            $response->headers->set('Cache-Control', $cacheControl);
        }

        $listener = new ExponentialMaxAgeListener(
            new StorageSelector(new Gateway(self::createStub(Connection::class), new LayoutTypeFilter([])), $storage),
            $maxAge,
        );

        $listener->onKernelResponse(
            new ResponseEvent(self::createStub(HttpKernelInterface::class), $request, $requestType, $response),
        );

        self::assertSame($expected, $response->headers->get('Cache-Control'));
    }

    public function testPageIsNotKeptIfTheDatabaseDidNotAnswer(): void
    {
        $connection = self::createStub(Connection::class);
        $connection->method('getDatabasePlatform')->willReturn(new SQLitePlatform());
        $connection->method('executeQuery')->willThrowException(new InvalidArgumentException('No connection'));

        $selector = new StorageSelector(new Gateway($connection, new LayoutTypeFilter([])));
        self::assertFalse($selector->useExponential());

        $response = new Response();
        $response->headers->set('Cache-Control', 'public, s-maxage=86400');

        new ExponentialMaxAgeListener($selector, null)->onKernelResponse(
            new ResponseEvent(self::createStub(HttpKernelInterface::class), Request::create('/'), HttpKernelInterface::MAIN_REQUEST, $response),
        );

        self::assertTrue($response->headers->hasCacheControlDirective('no-store'));
        self::assertTrue($response->headers->hasCacheControlDirective('private'));
        self::assertFalse($response->isCacheable());
    }

    /**
     * @return iterable<mixed>
     */
    public static function responseDataProvider(): iterable
    {
        $long = 'public, s-maxage=86400';
        $short = 'public, s-maxage=60';

        yield 'layout' => [$long, $short, ['nglLayoutView' => new LayoutView(new Layout())]];

        yield 'page without a layout' => [$long, $short];

        yield 'override layout' => [$long, $short, ['nglOverrideLayoutView' => new LayoutView(new Layout())]];

        yield 'exception layout' => [$long, $short, ['nglExceptionLayoutView' => new LayoutView(new Layout())]];

        yield 'block' => [$long, $short, ['nglView' => new BlockView(new Block())]];

        yield 'lifetime for browsers stays' => ['max-age=600, public', 'max-age=600, public, s-maxage=60'];

        yield 'shorter lifetime stays' => ['public, s-maxage=30', 'public, s-maxage=30'];

        yield 'private page' => ['max-age=600, private', 'max-age=600, private'];

        yield 'page without lifetime' => [null, 'no-cache, private'];

        yield 'page which does not use layouts' => [$long, $long, []];

        yield 'other view' => [$long, $long, ['nglView' => new LayoutView(new Layout())]];

        yield 'platform storage' => [$long, $long, ['nglLayoutView' => false], StorageSelector::STORAGE_PLATFORM];

        yield 'turned off' => [$long, $long, ['nglLayoutView' => false], StorageSelector::STORAGE_EXPONENTIAL, null];

        yield 'not cached at all' => [$long, 'public, s-maxage=0', ['nglLayoutView' => false], StorageSelector::STORAGE_EXPONENTIAL, 0];

        yield 'subrequest' => [$long, $long, ['nglLayoutView' => false], StorageSelector::STORAGE_EXPONENTIAL, 60, HttpKernelInterface::SUB_REQUEST];
    }
}
