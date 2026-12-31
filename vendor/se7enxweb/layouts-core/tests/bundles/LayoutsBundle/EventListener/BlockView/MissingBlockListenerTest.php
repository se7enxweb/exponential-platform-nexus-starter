<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\Tests\EventListener\BlockView;

use Netgen\Bundle\LayoutsBundle\EventListener\BlockView\MissingBlockListener;
use Netgen\Bundle\LayoutsBundle\EventListener\BlockView\MissingBlockReporter;
use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Block\BlockDefinition;
use Netgen\Layouts\Block\BlockDefinitionInterface;
use Netgen\Layouts\Block\NullBlockDefinition;
use Netgen\Layouts\Event\RenderViewEvent;
use Netgen\Layouts\View\View\BlockView;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Component\Uid\Uuid;

#[CoversClass(MissingBlockListener::class)]
#[CoversClass(MissingBlockReporter::class)]
final class MissingBlockListenerTest extends TestCase
{
    private const string MESSAGE = 'The block "<foo>" is not shown: the application has no block definition with this identifier.';

    public function testGetSubscribedEvents(): void
    {
        self::assertSame(
            [RenderViewEvent::getEventName('block') => 'onRenderView'],
            MissingBlockListener::getSubscribedEvents(),
        );
    }

    public function testMissingBlockIsLogged(): void
    {
        self::assertSame(['missing_block_note' => ''], $this->render(new NullBlockDefinition('<foo>'), 'default', false, 1));
    }

    public function testMissingBlockIsShownInDebugMode(): void
    {
        self::assertSame(
            ['missing_block_note' => '<p class="ngl-missing-block">The block &quot;&lt;foo&gt;&quot; is not shown: the application has no block definition with this identifier.</p>'],
            $this->render(new NullBlockDefinition('<foo>'), 'ajax', true, 1),
        );
    }

    public function testAdministrationHasItsOwnMessage(): void
    {
        self::assertSame([], $this->render(new NullBlockDefinition('<foo>'), 'app', true, 0));
    }

    public function testKnownBlock(): void
    {
        self::assertSame([], $this->render(BlockDefinition::fromArray(['identifier' => 'foo']), 'default', true, 0));
    }

    /**
     * @return array<string, mixed>
     */
    private function render(BlockDefinitionInterface $definition, string $context, bool $debug, int $logCount): array
    {
        $view = new BlockView(
            Block::fromArray(
                [
                    'id' => Uuid::v7(),
                    'layoutId' => Uuid::v7(),
                    'viewType' => 'default',
                    'definition' => $definition,
                ],
            ),
        );

        $view->context = $context;

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::exactly($logCount))->method('error')->with(self::MESSAGE);

        $event = new RenderViewEvent($view);
        new MissingBlockListener(new MissingBlockReporter($logger, $debug))->onRenderView($event);

        return $view->hasParameter('missing_block_note') ? ['missing_block_note' => $view->getParameter('missing_block_note')] : [];
    }
}
