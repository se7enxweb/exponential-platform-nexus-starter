<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Netgen\Layouts\API\Values\Collection\Item;
use Netgen\Layouts\Collection\Item\VisibilityVoterInterface;
use Netgen\Layouts\Collection\Item\VisibilityVoterResult;

/**
 * Hides the items which are not visible now according to their settings in Exponential.
 */
final class ItemVisibilityVoter implements VisibilityVoterInterface
{
    public function __construct(
        private BlockSettings $blockSettings,
        private PageLifetime $pageLifetime,
    ) {}

    public function vote(Item $item): VisibilityVoterResult
    {
        $settings = $this->blockSettings->recall($item->id->toString(), $item->status);
        if ($settings === null) {
            return VisibilityVoterResult::Abstain;
        }

        [$isVisible, $nextChange] = BlockSettings::getVisibility($settings['config']);
        $this->pageLifetime->limitUntil($nextChange);

        return $isVisible ? VisibilityVoterResult::Abstain : VisibilityVoterResult::No;
    }
}
