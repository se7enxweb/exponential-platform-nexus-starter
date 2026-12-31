<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener\HttpCache;

use FOS\HttpCache\ResponseTagger;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;

/**
 * Tags every page whose layout was selected with the rules of Exponential, also if no layout was found for it.
 *
 * A changed rule can give any of these pages another layout, so the tag of the layout they have now is not enough
 * to purge them. Exponential purges this tag when its rules change.
 */
final class ExponentialRulesListener implements EventSubscriberInterface
{
    public const string TAG = 'ngl-rules';

    private const array LAYOUT_ATTRIBUTES = ['nglLayoutView', 'nglOverrideLayoutView', 'nglExceptionLayoutView'];

    public function __construct(
        private StorageSelector $storageSelector,
        private ?ResponseTagger $responseTagger = null,
    ) {}

    public static function getSubscribedEvents(): array
    {
        return [ResponseEvent::class => ['onKernelResponse', 10]];
    }

    public function onKernelResponse(ResponseEvent $event): void
    {
        if ($this->responseTagger === null || !$event->isMainRequest()) {
            return;
        }

        $attributes = $event->getRequest()->attributes;

        foreach (self::LAYOUT_ATTRIBUTES as $attributeName) {
            // The attribute is set to false if there is no layout for the page
            if ($attributes->has($attributeName)) {
                if ($this->storageSelector->useExponential()) {
                    $this->responseTagger->addTags([self::TAG]);
                }

                return;
            }
        }
    }
}
