<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Handler;

use Netgen\Layouts\Persistence\Values\Layout\Layout;

/**
 * Implemented by layout handlers whose storage has its own way to publish a draft, e.g. because the published layout
 * needs to keep its ID or because the storage does not have archived layouts.
 */
interface LayoutPublishHandlerInterface
{
    /**
     * Publishes the draft and removes it.
     *
     * Returns null, without changing anything, if the draft should be published in the usual way: by creating the
     * archived and the published status of the layout and deleting the draft.
     */
    public function publishLayout(Layout $layout): ?Layout;
}
