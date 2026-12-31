<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener\BlockView;

use Netgen\Layouts\Block\NullBlockDefinition;
use Netgen\Layouts\Event\RenderViewEvent;
use Netgen\Layouts\View\View\BlockViewInterface;
use Netgen\Layouts\View\ViewInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

use function in_array;

/**
 * Reports blocks whose definition does not exist in the application.
 */
final class MissingBlockListener implements EventSubscriberInterface
{
    public function __construct(
        private MissingBlockReporter $reporter,
    ) {}

    public static function getSubscribedEvents(): array
    {
        return [RenderViewEvent::getEventName('block') => 'onRenderView'];
    }

    public function onRenderView(RenderViewEvent $event): void
    {
        $view = $event->view;

        // The administration interface has its own message
        if (
            !$view instanceof BlockViewInterface
            || !in_array($view->context, [ViewInterface::CONTEXT_DEFAULT, ViewInterface::CONTEXT_AJAX], true)
            || !$view->block->definition instanceof NullBlockDefinition
        ) {
            return;
        }

        $view->addParameter(
            'missing_block_note',
            $this->reporter->report($view->block, 'the application has no block definition with this identifier.'),
        );
    }
}
