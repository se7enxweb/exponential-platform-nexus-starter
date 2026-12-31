<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\EventListener;

use Doctrine\DBAL\Connection;
use Netgen\Bundle\LayoutsBundle\EventListener\ExponentialSettingsListener;
use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\API\Values\Collection\Item;
use Netgen\Layouts\API\Values\Status;
use Netgen\Layouts\Collection\Item\VisibilityVoterResult;
use Netgen\Layouts\Event\RenderViewEvent;
use Netgen\Layouts\Locale\LocaleProviderInterface;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\ItemVisibilityVoter;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\PageLifetime;
use Netgen\Layouts\Persistence\Values\Status as PersistenceStatus;
use Netgen\Layouts\View\View\BlockView;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;
use Symfony\Component\Uid\Uuid;

use function gmdate;
use function is_int;
use function time;

#[CoversClass(ExponentialSettingsListener::class)]
#[CoversClass(BlockSettings::class)]
#[CoversClass(ItemVisibilityVoter::class)]
#[CoversClass(PageLifetime::class)]
final class ExponentialSettingsListenerTest extends TestCase
{
    private const string UUID = 'd0000000-0000-4000-8000-000000000201';

    private BlockSettings $blockSettings;

    private PageLifetime $pageLifetime;

    private ExponentialSettingsListener $listener;

    protected function setUp(): void
    {
        $this->blockSettings = new BlockSettings(new Gateway(self::createStub(Connection::class), new LayoutTypeFilter([])));
        $this->pageLifetime = new PageLifetime();

        $localeProvider = self::createStub(LocaleProviderInterface::class);
        $localeProvider->method('getRequestLocales')->willReturn(['de_DE', 'en_GB']);

        $requestStack = new RequestStack();
        $requestStack->push(Request::create('/'));

        $this->listener = new ExponentialSettingsListener($this->blockSettings, $this->pageLifetime, $localeProvider, $requestStack);
    }

    /**
     * @param array<string, mixed> $config
     * @param string[]|null $locales
     */
    #[DataProvider('blockDataProvider')]
    public function testOnRenderBlock(array $config, ?array $locales, bool $isShown, ?int $lifetime, string $context = 'default'): void
    {
        // The times are seconds from now
        foreach (['visible_from' => '.000000', 'visible_to' => ''] as $name => $fraction) {
            if (is_int($config['visibility'][$name] ?? null)) {
                $config['visibility'][$name] = ['datetime' => gmdate('Y-m-d H:i:s', time() + $config['visibility'][$name]) . $fraction, 'timezone' => 'UTC'];
            }
        }

        $this->blockSettings->remember(self::UUID, PersistenceStatus::Published, ['config' => $config, 'locales' => $locales]);

        $event = $this->renderBlock($context);

        self::assertSame($isShown ? 'block.html.twig' : '@NetgenLayouts/block/hidden_block.html.twig', $event->view->template);
        self::assertSame(!$isShown, $event->isPropagationStopped());

        $lifetime === null ?
            self::assertNull($this->pageLifetime->get()) :
            self::assertEqualsWithDelta($lifetime, $this->pageLifetime->get(), 2);
    }

    /**
     * @return iterable<mixed>
     */
    public static function blockDataProvider(): iterable
    {
        $visibility = static fn (string $status, ?int $from = null, ?int $to = null): array => [
            'visibility' => [
                'visibility_status' => $status,
                'visible_from' => $from,
                'visible_to' => $to,
            ],
        ];

        yield 'no settings' => [[], null, true, null];

        yield 'visible' => [$visibility('visible', 100), null, true, null];

        yield 'hidden' => [$visibility('hidden') + ['http_cache' => ['use_http_cache' => false]], null, false, null];

        yield 'hidden in the editor' => [$visibility('hidden'), null, true, null, 'app'];

        yield 'hidden in the administration' => [$visibility('hidden'), null, true, null, 'admin'];

        yield 'loaded later' => [$visibility('hidden'), null, false, null, 'ajax'];

        yield 'not yet' => [$visibility('scheduled', 500, 900), null, false, 500];

        yield 'now' => [$visibility('scheduled', -500, 900), null, true, 901];

        yield 'not any more' => [$visibility('scheduled', -500, -100), null, false, null];

        yield 'without times' => [$visibility('scheduled'), null, true, null];

        yield 'time which cannot be read' => [['visibility' => ['visibility_status' => 'scheduled', 'visible_from' => ['datetime' => 'x', 'timezone' => 'y']]], null, true, null];

        yield 'not cached' => [['http_cache' => ['use_http_cache' => false]], null, true, 0];

        yield 'cached' => [['http_cache' => ['use_http_cache' => true, 'shared_max_age' => 300]], null, true, 300];

        yield 'cached for a short time' => [['http_cache' => ['use_http_cache' => true, 'shared_max_age' => 1]], null, true, 60];

        yield 'cached without a time' => [['http_cache' => ['use_http_cache' => true, 'shared_max_age' => null]], null, true, null];

        yield 'cached until the change' => [$visibility('scheduled', null, 99) + ['http_cache' => ['shared_max_age' => 300]], null, true, 100];

        yield 'translated' => [[], ['en_GB', 'de_DE'], true, null];

        yield 'not translated' => [[], ['en_GB'], false, null];
    }

    public function testOtherBlocksAreNotChanged(): void
    {
        self::assertSame('block.html.twig', $this->renderBlock('default')->view->template);
    }

    #[DataProvider('responseDataProvider')]
    public function testOnKernelResponse(string $cacheControl, ?int $lifetime, string $expected): void
    {
        $response = new Response();
        $response->headers->set('Cache-Control', $cacheControl);
        $this->pageLifetime->limit($lifetime);
        $this->pageLifetime->limit(5000);

        $this->listener->onKernelResponse(
            new ResponseEvent(self::createStub(HttpKernelInterface::class), Request::create('/'), HttpKernelInterface::MAIN_REQUEST, $response),
        );

        self::assertSame($expected, $response->headers->get('Cache-Control'));
    }

    /**
     * @return iterable<mixed>
     */
    public static function responseDataProvider(): iterable
    {
        yield ['public, s-maxage=600', 100, 'public, s-maxage=100'];

        yield ['public, s-maxage=600', 0, 'public, s-maxage=0'];

        yield ['public, s-maxage=600', null, 'public, s-maxage=600'];

        yield ['public, s-maxage=60', 100, 'public, s-maxage=60'];

        yield ['max-age=600, public', 100, 'max-age=100, public'];

        yield ['max-age=600, private', 100, 'max-age=100, private'];
    }

    public function testVote(): void
    {
        $voter = new ItemVisibilityVoter($this->blockSettings, $this->pageLifetime);
        $item = Item::fromArray(['id' => Uuid::fromString(self::UUID), 'status' => Status::Published]);

        self::assertSame(VisibilityVoterResult::Abstain, $voter->vote($item));

        $this->blockSettings->remember(self::UUID, PersistenceStatus::Published, ['view_type' => '', 'config' => []]);
        self::assertSame(VisibilityVoterResult::Abstain, $voter->vote($item));

        $this->blockSettings->remember(self::UUID, PersistenceStatus::Published, ['view_type' => '', 'config' => ['visibility' => ['visibility_status' => 'hidden']]]);
        self::assertSame(VisibilityVoterResult::No, $voter->vote($item));

        $this->blockSettings->reset();
        self::assertSame(VisibilityVoterResult::Abstain, $voter->vote($item));
    }

    private function renderBlock(string $context): RenderViewEvent
    {
        $view = new BlockView(Block::fromArray(['id' => Uuid::fromString(self::UUID), 'status' => Status::Published]));
        $view->context = $context;
        $view->template = 'block.html.twig';

        $event = new RenderViewEvent($view);
        $this->listener->onRenderBlock($event);

        return $event;
    }
}
