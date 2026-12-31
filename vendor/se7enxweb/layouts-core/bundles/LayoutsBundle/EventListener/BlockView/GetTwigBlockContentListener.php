<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener\BlockView;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Block\TwigBlockDefinitionInterface;
use Netgen\Layouts\Event\RenderViewEvent;
use Netgen\Layouts\View\Twig\ContextualizedTwigTemplate;
use Netgen\Layouts\View\View\BlockViewInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

use function implode;
use function sprintf;

final class GetTwigBlockContentListener implements EventSubscriberInterface
{
    private MissingBlockReporter $reporter;

    public function __construct(?MissingBlockReporter $reporter = null)
    {
        $this->reporter = $reporter ?? new MissingBlockReporter();
    }

    public static function getSubscribedEvents(): array
    {
        return [RenderViewEvent::getEventName('block') => 'onRenderView'];
    }

    /**
     * Adds a parameter to the view with the Twig block content.
     */
    public function onRenderView(RenderViewEvent $event): void
    {
        if (!$event->view instanceof BlockViewInterface) {
            return;
        }

        if (!$event->view->block->definition instanceof TwigBlockDefinitionInterface) {
            return;
        }

        $twigContent = $this->getTwigBlockContent(
            $event->view->block->definition,
            $event->view->block,
            $event->view->parameters,
        );

        $event->view->addParameter('twig_content', $twigContent);
    }

    /**
     * Returns the Twig block content from the provided block.
     *
     * @param array<string, mixed> $parameters
     */
    private function getTwigBlockContent(
        TwigBlockDefinitionInterface $blockDefinition,
        Block $block,
        array $parameters,
    ): string {
        if (!($parameters['twig_template'] ?? null) instanceof ContextualizedTwigTemplate) {
            return '';
        }

        $blockNames = $blockDefinition->getTwigBlockNames($block);
        foreach ($blockNames as $blockName) {
            if ($parameters['twig_template']->hasBlock($blockName)) {
                return $parameters['twig_template']->renderBlock($blockName);
            }
        }

        return $this->reporter->report(
            $block,
            sprintf('the template of the page has no Twig block "%s". An empty one is enough if nothing is to be shown.', implode('" or "', $blockNames)),
        );
    }
}
