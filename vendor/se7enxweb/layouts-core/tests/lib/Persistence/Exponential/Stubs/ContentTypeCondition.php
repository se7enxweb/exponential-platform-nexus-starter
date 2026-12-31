<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential\Stubs;

use Netgen\Layouts\Layout\Resolver\ConditionType;
use Symfony\Component\HttpFoundation\Request;

final class ContentTypeCondition extends ConditionType
{
    public static function getType(): string
    {
        return 'ibexa_content_type';
    }

    public function getConstraints(): array
    {
        return [];
    }

    public function matches(Request $request, int|string|array $value): bool
    {
        return true;
    }
}
