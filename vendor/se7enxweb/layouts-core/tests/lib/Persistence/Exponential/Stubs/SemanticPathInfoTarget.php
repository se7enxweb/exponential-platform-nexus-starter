<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential\Stubs;

use Netgen\Layouts\Layout\Resolver\TargetType;
use Symfony\Component\HttpFoundation\Request;

final class SemanticPathInfoTarget extends TargetType
{
    public static function getType(): string
    {
        return 'ibexa_semantic_path_info';
    }

    public function getConstraints(): array
    {
        return [];
    }

    public function provideValue(Request $request): mixed
    {
        return null;
    }
}
