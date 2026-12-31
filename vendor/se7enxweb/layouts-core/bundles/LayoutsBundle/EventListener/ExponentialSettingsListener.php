<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener;

use Netgen\Layouts\Event\RenderViewEvent;
use Netgen\Layouts\Locale\LocaleProviderInterface;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\PageLifetime;
use Netgen\Layouts\View\View\BlockViewInterface;
use Netgen\Layouts\View\ViewInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;

use function array_values;
use function in_array;

/**
 * Applies the settings of the blocks stored by Exponential to the pages of the site: hides the blocks which are not
 * visible now, or not in this language, and limits the time for which shared caches keep the page.
 */
final class ExponentialSettingsListener implements EventSubscriberInterface
{
    /**
     * Those who edit a layout have to see all blocks.
     */
    private const array EDITOR_CONTEXTS = [ViewInterface::CONTEXT_APP, ViewInterface::CONTEXT_ADMIN];

    public function __construct(
        private BlockSettings $blockSettings,
        private PageLifetime $pageLifetime,
        private LocaleProviderInterface $localeProvider,
        private RequestStack $requestStack,
    ) {}

    public static function getSubscribedEvents(): array
    {
        return [
            // Before the listeners which load the items of the block
            RenderViewEvent::getEventName('block') => ['onRenderBlock', 255],
            RequestEvent::class => ['onKernelRequest', 255],
            // After the listener which limits the lifetime of all pages with layouts of Exponential
            ResponseEvent::class => ['onKernelResponse', -21],
        ];
    }

    public function onRenderBlock(RenderViewEvent $event): void
    {
        $view = $event->view;
        if (!$view instanceof BlockViewInterface || in_array($view->context, self::EDITOR_CONTEXTS, true)) {
            return;
        }

        $block = $view->block;
        $settings = $this->blockSettings->recall($block->id->toString(), $block->status);
        if ($settings === null) {
            return;
        }

        [$isVisible, $nextChange] = BlockSettings::getVisibility($settings['config']);
        $this->pageLifetime->limitUntil($nextChange);

        if (!$isVisible || !$this->isShownInLanguage($settings['locales'])) {
            $view->template = '@NetgenLayouts/block/hidden_block.html.twig';
            $event->stopPropagation();

            return;
        }

        $this->pageLifetime->limit(BlockSettings::getLifetime($settings['config']));
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if ($event->isMainRequest()) {
            $this->pageLifetime->reset();
        }
    }

    public function onKernelResponse(ResponseEvent $event): void
    {
        $lifetime = $event->isMainRequest() ? $this->pageLifetime->get() : null;
        $response = $event->getResponse();

        // The browser must not show what is not visible any more either
        if ($lifetime !== null && (int) $response->headers->getCacheControlDirective('max-age') > $lifetime) {
            $response->setMaxAge($lifetime);
        }

        // Shared caches use the "max-age" directive too if there is no "s-maxage"
        if ($lifetime === null || $response->headers->hasCacheControlDirective('private') || ($response->getMaxAge() ?? 0) <= $lifetime) {
            return;
        }

        $response->setSharedMaxAge($lifetime);
    }

    /**
     * @param string[]|null $locales Locales in which the block is shown, or null if it is always shown
     */
    private function isShownInLanguage(?array $locales): bool
    {
        $request = $locales !== null ? $this->requestStack->getCurrentRequest() : null;
        if ($locales === null || !$request instanceof Request) {
            return true;
        }

        // The first locale is the language of the page, the others stand in for missing translations
        $pageLocale = array_values($this->localeProvider->getRequestLocales($request))[0] ?? null;

        return $pageLocale === null || in_array($pageLocale, $locales, true);
    }
}
