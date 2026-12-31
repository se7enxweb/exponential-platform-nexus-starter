<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener\BlockView;

use Netgen\Layouts\API\Values\Block\Block;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;

use function htmlspecialchars;
use function sprintf;

use const ENT_QUOTES;

/**
 * Tells about a block which is left out of the page because the application has nothing to show it with: in the log,
 * and in debug mode with a note in its place.
 */
final class MissingBlockReporter
{
    private LoggerInterface $logger;

    public function __construct(
        ?LoggerInterface $logger = null,
        private bool $debug = false,
    ) {
        $this->logger = $logger ?? new NullLogger();
    }

    /**
     * Returns the HTML to show instead of the block, which is empty if debug mode is off.
     */
    public function report(Block $block, string $reason): string
    {
        $message = sprintf('The block "%s" is not shown: %s', $block->definition->identifier, $reason);

        // The usual configuration of the log in production drops everything below an error
        $this->logger->error(
            $message,
            [
                'block' => $block->id->toString(),
                'layout' => $block->layoutId->toString(),
                'view_type' => $block->viewType,
            ],
        );

        return $this->debug ?
            sprintf('<p class="ngl-missing-block">%s</p>', htmlspecialchars($message, ENT_QUOTES)) :
            '';
    }
}
