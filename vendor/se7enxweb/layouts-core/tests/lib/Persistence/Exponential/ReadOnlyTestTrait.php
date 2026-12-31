<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Values\LayoutResolver\Condition;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleCondition;
use Netgen\Layouts\Persistence\Values\Status;
use ReflectionMethod;
use ReflectionNamedType;
use ReflectionObject;
use ReflectionParameter;

use function array_map;
use function in_array;
use function preg_match;
use function sprintf;

trait ReadOnlyTestTrait
{
    /**
     * Calls every method of the handler which writes, except for the supported ones, and returns the number of them.
     *
     * @param string[] $supportedMethods
     */
    private function assertAllWritesAreRefused(object $handler, array $supportedMethods = []): int
    {
        $count = 0;

        foreach (new ReflectionObject($handler)->getMethods(ReflectionMethod::IS_PUBLIC) as $method) {
            if (preg_match('/^(__construct$|load|get|match|\w+Exists$)/', $method->getName()) === 1 || in_array($method->getName(), $supportedMethods, true)) {
                continue;
            }

            try {
                $method->invokeArgs($handler, array_map([$this, 'createArgument'], $method->getParameters()));
                self::fail(sprintf('%s() did not refuse to write.', $method->getName()));
            } catch (ReadOnlyStorageException $e) {
                self::assertStringContainsString(sprintf('"%s"', $method->getName()), $e->getMessage());
                self::assertStringContainsString('can only be edited in Exponential', $e->getMessage());
                ++$count;
            }
        }

        return $count;
    }

    private function createArgument(ReflectionParameter $parameter): mixed
    {
        $type = $parameter->getType();
        if (!$type instanceof ReflectionNamedType) {
            return null;
        }

        if ($type->isBuiltin()) {
            return ['int' => 1, 'string' => '', 'bool' => false, 'array' => []][$type->getName()] ?? null;
        }

        if ($type->getName() === Status::class) {
            return Status::Draft;
        }

        $className = $type->getName() === Condition::class ? RuleCondition::class : $type->getName();

        return new $className();
    }
}
