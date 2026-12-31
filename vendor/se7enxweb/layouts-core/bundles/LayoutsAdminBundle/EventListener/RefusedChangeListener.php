<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\EventListener;

use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;

/**
 * Answers with the reason when the storage of the layouts refuses a change made in the administration interface.
 */
final class RefusedChangeListener implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [ExceptionEvent::class => ['onException', 10]];
    }

    public function onException(ExceptionEvent $event): void
    {
        if (!$event->isMainRequest() || $event->getRequest()->attributes->get(SetIsAdminRequestListener::ADMIN_FLAG_NAME) !== true) {
            return;
        }

        $exception = $event->getThrowable();
        if ($exception instanceof ReadOnlyStorageException) {
            $event->setResponse(new JsonResponse(['message' => $exception->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY));
        }
    }
}
