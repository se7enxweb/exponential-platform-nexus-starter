<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function ctype_digit;
use function preg_match;
use function str_replace;

/**
 * Finds the content and locations to which the values stored by Exponential Layouts refer, in the same way in
 * which Exponential finds them.
 *
 * Layouts which came with a site package can hold the IDs of the installation where the package was made. They are
 * the IDs of the current installation only if Exponential does not find them by the remote ID.
 *
 * @internal
 */
final class ReferenceResolver
{
    /**
     * @param array<int|string, int|string> $locationMap Location IDs or remote IDs by the stored location ID
     * @param string[] $contentRemoteIdPatterns Remote IDs of imported content, "%id" is the stored content ID
     *                                          and "%offset_id" the stored content ID with the offset added
     */
    public function __construct(
        private Gateway $gateway,
        private array $locationMap = [],
        private array $contentRemoteIdPatterns = [],
        private int $contentIdOffset = 0,
    ) {}

    /**
     * Returns the ID of the location for the stored location ID.
     */
    public function resolveLocationId(int $locationId): ?int
    {
        if ($locationId <= 0) {
            return null;
        }

        $mappedId = (string) ($this->locationMap[$locationId] ?? '');
        if ($mappedId === '') {
            return $locationId;
        }

        return ctype_digit($mappedId) ? (int) $mappedId : $this->gateway->loadLocationIdByRemoteId($mappedId);
    }

    /**
     * Returns the ID of the content for the content ID stored in the component block.
     */
    public function resolveComponentContentId(int $contentId): ?int
    {
        if ($contentId <= 0) {
            return null;
        }

        $offsetId = $contentId + $this->contentIdOffset;

        foreach ($this->contentRemoteIdPatterns as $pattern) {
            $resolvedId = $this->gateway->loadContentIdByRemoteId(
                str_replace(['%offset_id', '%id'], [(string) $offsetId, (string) $contentId], $pattern),
            );

            if ($resolvedId !== null) {
                return $resolvedId;
            }
        }

        return $this->contentIdOffset !== 0 && $this->gateway->contentExists($offsetId) ? $offsetId : $contentId;
    }

    /**
     * Returns the ID of the location for the stored internal link, null if the link is not a reference to
     * a location, or 0 if the location does not exist.
     */
    public function resolveLocationLink(string $link): ?int
    {
        if (ctype_digit($link)) {
            return (int) $link;
        }

        if (preg_match('#^exp-remote-location://(\S+)$#i', $link, $matches) === 1) {
            return $this->gateway->loadLocationIdByRemoteId($matches[1]) ?? 0;
        }

        if (preg_match('#^ibexa-?location://(\d+)$#i', $link, $matches) === 1) {
            return $this->resolveLocationId((int) $matches[1]) ?? 0;
        }

        if (preg_match('#^ez-?location://(\d+)$#i', $link, $matches) === 1) {
            return (int) $matches[1];
        }

        if (preg_match('#^(?:ibexa|ez)-?content://(\d+)$#i', $link, $matches) === 1) {
            return $this->gateway->loadMainLocationId((int) $matches[1]) ?? 0;
        }

        return null;
    }
}
