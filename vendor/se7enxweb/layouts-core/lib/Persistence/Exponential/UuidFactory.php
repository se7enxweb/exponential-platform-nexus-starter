<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Symfony\Component\Uid\Uuid;

use function abs;
use function hexdec;
use function mb_strtolower;
use function mb_substr;
use function preg_match;
use function sprintf;
use function str_replace;

/**
 * Provides stable UUIDs for the entities of Exponential Layouts.
 *
 * Most of the entities only have a numeric ID in Exponential. The type and the ID of the entity are written
 * into the UUID, so the entity can be found by its UUID without a lookup table.
 *
 * @internal
 */
final class UuidFactory
{
    public const int TYPE_BLOCK = 1;

    public const int TYPE_ZONE = 2;

    public const int TYPE_COLLECTION = 3;

    public const int TYPE_BLOCK_COLLECTION = 4;

    public const int TYPE_ITEM = 5;

    public const int TYPE_QUERY = 6;

    public const int TYPE_BLOCK_QUERY = 7;

    public const int TYPE_RULE = 8;

    public const int TYPE_TARGET = 9;

    public const int TYPE_CONDITION = 10;

    private const string LAYOUT_NAMESPACE = '65787000-0000-5000-8000-000000000000';

    /**
     * Returns the UUID of the entity with provided type and numeric ID.
     */
    public static function create(int $type, int $id): string
    {
        return sprintf('65787000-%04x-5000-8000-%012x', $type, abs($id));
    }

    /**
     * Returns the numeric ID from the UUID created by this class or null if the UUID belongs to something else.
     */
    public static function getId(int $type, string $uuid): ?int
    {
        if (preg_match(sprintf('/^65787000-%04x-5000-8000-([0-9a-f]{12})$/', $type), mb_strtolower($uuid), $matches) !== 1) {
            return null;
        }

        return (int) hexdec($matches[1]);
    }

    /**
     * Returns the UUID of the layout with provided identifier.
     *
     * The draft and the published version of the layout have different numeric IDs in Exponential, and the ID of the
     * published version changes when it is published again. The identifier stays, and it usually is a UUID without
     * the dashes.
     */
    public static function createForLayout(string $identifier): string
    {
        if (preg_match('/^[0-9a-fA-F]{32}$/', $identifier) === 1) {
            $hex = mb_strtolower($identifier);

            return sprintf(
                '%s-%s-%s-%s-%s',
                mb_substr($hex, 0, 8),
                mb_substr($hex, 8, 4),
                mb_substr($hex, 12, 4),
                mb_substr($hex, 16, 4),
                mb_substr($hex, 20),
            );
        }

        if (Uuid::isValid($identifier)) {
            return mb_strtolower($identifier);
        }

        return Uuid::v5(Uuid::fromString(self::LAYOUT_NAMESPACE), $identifier)->toString();
    }

    /**
     * Returns the layout identifier for the UUID, which is correct for the layouts whose identifier is a UUID.
     */
    public static function getLayoutIdentifier(string $uuid): string
    {
        return mb_strtolower(str_replace('-', '', $uuid));
    }
}
