<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function max;
use function min;
use function time;

/**
 * The time for which the page which is being made can be cached, as limited by the blocks and items on it.
 *
 * @internal
 */
final class PageLifetime
{
    private ?int $lifetime = null;

    public function reset(): void
    {
        $this->lifetime = null;
    }

    /**
     * @param int|null $lifetime Number of seconds, or null for no limit
     */
    public function limit(?int $lifetime): void
    {
        if ($lifetime !== null) {
            $this->lifetime = max(0, min($this->lifetime ?? $lifetime, $lifetime));
        }
    }

    /**
     * @param int|null $timestamp Time at which the page changes, or null if it does not
     */
    public function limitUntil(?int $timestamp): void
    {
        $this->limit($timestamp !== null ? $timestamp - time() : null);
    }

    /**
     * Returns the number of seconds, or null if there is no limit.
     */
    public function get(): ?int
    {
        return $this->lifetime;
    }
}
