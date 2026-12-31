<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Handler;

use Netgen\Layouts\Persistence\Values\LayoutResolver\Rule;

/**
 * Implemented by layout resolver handlers whose storage has its own way to publish the draft of a rule, e.g. because
 * the rule gets its ID when it is published or because the storage does not have archived rules.
 */
interface RulePublishHandlerInterface
{
    /**
     * Publishes the draft and removes it.
     *
     * Returns null, without changing anything, if the draft should be published in the usual way: by creating the
     * archived and the published status of the rule and deleting the draft.
     */
    public function publishRule(Rule $rule): ?Rule;
}
