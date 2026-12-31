<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\EventListener\HttpCache;

use Doctrine\DBAL\Connection;
use FOS\HttpCacheBundle\Http\SymfonyResponseTagger;
use Netgen\Bundle\LayoutsBundle\EventListener\HttpCache\ExponentialRulesListener;
use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\View\View\BlockView;
use Netgen\Layouts\View\View\LayoutView;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\DoesNotPerformAssertions;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

#[CoversClass(ExponentialRulesListener::class)]
final class ExponentialRulesListenerTest extends TestCase
{
    public function testGetSubscribedEvents(): void
    {
        self::assertSame(
            [ResponseEvent::class => ['onKernelResponse', 10]],
            ExponentialRulesListener::getSubscribedEvents(),
        );
    }

    /**
     * @param array<string, mixed> $attributes
     */
    #[DataProvider('responseDataProvider')]
    public function testOnKernelResponse(
        bool $tagged,
        array $attributes,
        string $storage = StorageSelector::STORAGE_EXPONENTIAL,
        int $requestType = HttpKernelInterface::MAIN_REQUEST,
    ): void {
        $responseTagger = new SymfonyResponseTagger();

        $this->sendResponse($responseTagger, $attributes, $storage, $requestType);

        self::assertSame($tagged, $responseTagger->hasTags());

        if ($tagged) {
            self::assertSame('ngl-rules', $responseTagger->getTagsHeaderValue());
        }
    }

    #[DoesNotPerformAssertions]
    public function testOnKernelResponseWithoutTagger(): void
    {
        $this->sendResponse(null, ['nglLayoutView' => false]);
    }

    /**
     * @return iterable<mixed>
     */
    public static function responseDataProvider(): iterable
    {
        yield 'layout' => [true, ['nglLayoutView' => new LayoutView(new Layout())]];

        yield 'page without a layout' => [true, ['nglLayoutView' => false]];

        yield 'override layout' => [true, ['nglLayoutView' => false, 'nglOverrideLayoutView' => new LayoutView(new Layout())]];

        yield 'exception layout' => [true, ['nglExceptionLayoutView' => new LayoutView(new Layout())]];

        yield 'block' => [false, ['nglView' => new BlockView(new Block())]];

        yield 'page which does not use layouts' => [false, []];

        yield 'platform storage' => [false, ['nglLayoutView' => false], StorageSelector::STORAGE_PLATFORM];

        yield 'subrequest' => [false, ['nglLayoutView' => false], StorageSelector::STORAGE_EXPONENTIAL, HttpKernelInterface::SUB_REQUEST];
    }

    /**
     * @param array<string, mixed> $attributes
     */
    private function sendResponse(
        ?SymfonyResponseTagger $responseTagger,
        array $attributes,
        string $storage = StorageSelector::STORAGE_EXPONENTIAL,
        int $requestType = HttpKernelInterface::MAIN_REQUEST,
    ): void {
        $request = Request::create('/');
        $request->attributes->add($attributes);

        $listener = new ExponentialRulesListener(
            new StorageSelector(new Gateway(self::createStub(Connection::class), new LayoutTypeFilter([])), $storage),
            $responseTagger,
        );

        $listener->onKernelResponse(
            new ResponseEvent(self::createStub(HttpKernelInterface::class), $request, $requestType, new Response()),
        );
    }
}
