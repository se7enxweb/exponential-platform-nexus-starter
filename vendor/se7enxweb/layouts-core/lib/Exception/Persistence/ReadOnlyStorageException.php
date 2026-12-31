<?php

declare(strict_types=1);

namespace Netgen\Layouts\Exception\Persistence;

use Netgen\Layouts\Exception\Exception;
use RuntimeException;

use function sprintf;

final class ReadOnlyStorageException extends RuntimeException implements Exception
{
    public static function cannotWrite(string $operation): self
    {
        return new self(
            sprintf(
                'Operation "%s" is not available: the layouts of this site are stored by Exponential Layouts and can only be edited in Exponential for now.',
                $operation,
            ),
        );
    }

    /**
     * Used for operations which are available, when they would write something that Exponential cannot hold.
     */
    public static function cannotStore(string $reason): self
    {
        return new self(
            sprintf(
                'The change is not saved: %s. The layouts of this site are stored by Exponential Layouts, make this change in Exponential.',
                $reason,
            ),
        );
    }

    /**
     * Used when the change could be stored, but not in this way or not at this moment.
     */
    public static function notSaved(string $reason): self
    {
        return new self(sprintf('The change is not saved: %s.', $reason));
    }
}
