<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener;

use Netgen\Layouts\Persistence\Exponential\LayoutVersions;
use Symfony\Component\Console\Event\ConsoleTerminateEvent;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\TerminateEvent;

/**
 * Removes the oldest versions of the layouts of Exponential which were published here, after everything else is done.
 */
final class ExponentialVersionsListener implements EventSubscriberInterface
{
    public function __construct(
        private LayoutVersions $layoutVersions,
    ) {}

    public static function getSubscribedEvents(): array
    {
        return [
            TerminateEvent::class => 'onTerminate',
            ConsoleTerminateEvent::class => 'onTerminate',
        ];
    }

    public function onTerminate(): void
    {
        $this->layoutVersions->removeOldest();
    }
}
