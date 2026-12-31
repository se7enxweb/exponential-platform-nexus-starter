<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener\HttpCache;

use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\View\View\BlockViewInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;

/**
 * Shortens the time for which shared caches keep the pages made with layouts of Exponential.
 *
 * Exponential only purges the cache in front of the platform if it is told to, so the pages can not be kept for long.
 */
final class ExponentialMaxAgeListener implements EventSubscriberInterface
{
    private const array LAYOUT_ATTRIBUTES = ['nglLayoutView', 'nglOverrideLayoutView', 'nglExceptionLayoutView'];

    public function __construct(
        private StorageSelector $storageSelector,
        private ?int $maxAge,
    ) {}

    public static function getSubscribedEvents(): array
    {
        // After the listeners which set the lifetime, and before the one which makes the pages with a session private
        return [ResponseEvent::class => ['onKernelResponse', -20]];
    }

    public function onKernelResponse(ResponseEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $response = $event->getResponse();

        // The page may be without its layout, which must not stay in a cache
        if ($this->storageSelector->isUncertain()) {
            $response->setPrivate();
            $response->headers->addCacheControlDirective('no-store');

            return;
        }

        if ($this->maxAge === null) {
            return;
        }

        // Shared caches use the "max-age" directive too if there is no "s-maxage"
        if ($response->headers->hasCacheControlDirective('private') || ($response->getMaxAge() ?? 0) <= $this->maxAge) {
            return;
        }

        $attributes = $event->getRequest()->attributes;

        // The attribute is set to false if there is no layout for the page, which can change in Exponential as well
        $usesLayouts = $attributes->get('nglView') instanceof BlockViewInterface;
        foreach (self::LAYOUT_ATTRIBUTES as $attributeName) {
            $usesLayouts = $usesLayouts || $attributes->has($attributeName);
        }

        if ($usesLayouts && $this->storageSelector->useExponential()) {
            $response->setSharedMaxAge($this->maxAge);
        }
    }
}
