<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\Layouts;

use Netgen\Bundle\LayoutsBundle\Controller\AbstractController;
use Netgen\Layouts\API\Service\LayoutService;
use Netgen\Layouts\API\Values\Layout\Layout;
use Netgen\Layouts\API\Values\Status;
use Netgen\Layouts\Persistence\Exponential\LayoutHistory;
use Symfony\Component\HttpFoundation\Response;

final class Versions extends AbstractController
{
    public function __construct(
        private LayoutHistory $layoutHistory,
        private LayoutService $layoutService,
    ) {}

    /**
     * Displays the old versions of the layout.
     */
    public function __invoke(Layout $layout): Response
    {
        $this->denyAccessUnlessGranted('nglayouts:layout:edit', $layout);

        if (!$this->layoutHistory->isAvailable()) {
            throw $this->createNotFoundException();
        }

        return $this->render(
            '@NetgenLayoutsAdmin/admin/layouts/versions.html.twig',
            [
                'layout' => $layout,
                'versions' => $this->layoutHistory->getVersions($layout->id),
                'has_draft' => $this->layoutService->layoutExists($layout->id, Status::Draft),
            ],
        );
    }
}
