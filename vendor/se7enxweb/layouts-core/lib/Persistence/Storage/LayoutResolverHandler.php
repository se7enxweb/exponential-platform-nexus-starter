<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Storage;

use Netgen\Layouts\Persistence\Handler\LayoutResolverHandlerInterface;
use Netgen\Layouts\Persistence\Handler\RulePublishHandlerInterface;
use Netgen\Layouts\Persistence\Values\Layout\Layout;
use Netgen\Layouts\Persistence\Values\LayoutResolver\Condition;
use Netgen\Layouts\Persistence\Values\LayoutResolver\ConditionCreateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\ConditionUpdateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\Rule;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleCondition;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleCreateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleGroup;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleGroupCondition;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleGroupCreateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleGroupMetadataUpdateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleGroupUpdateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleMetadataUpdateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\RuleUpdateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\Target;
use Netgen\Layouts\Persistence\Values\LayoutResolver\TargetCreateStruct;
use Netgen\Layouts\Persistence\Values\LayoutResolver\TargetUpdateStruct;
use Netgen\Layouts\Persistence\Values\Status;
use Symfony\Component\Uid\Uuid;

/**
 * Passes every call to the handler of the tables which hold the rules of the site.
 */
final class LayoutResolverHandler implements LayoutResolverHandlerInterface, RulePublishHandlerInterface
{
    public function __construct(
        private LayoutResolverHandlerInterface $platformHandler,
        private LayoutResolverHandlerInterface $exponentialHandler,
        private StorageSelector $storageSelector,
    ) {}

    public function loadRule(int|string|Uuid $ruleId, Status $status): Rule
    {
        return $this->handler()->loadRule($ruleId, $status);
    }

    public function loadRuleGroup(int|string|Uuid $ruleGroupId, Status $status): RuleGroup
    {
        return $this->handler()->loadRuleGroup($ruleGroupId, $status);
    }

    public function loadRulesForLayout(Layout $layout, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return $this->handler()->loadRulesForLayout($layout, $offset, $limit, $ascending);
    }

    public function getRuleCountForLayout(Layout $layout): int
    {
        return $this->handler()->getRuleCountForLayout($layout);
    }

    public function loadRulesFromGroup(RuleGroup $ruleGroup, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return $this->handler()->loadRulesFromGroup($ruleGroup, $offset, $limit, $ascending);
    }

    public function getRuleCountFromGroup(RuleGroup $ruleGroup): int
    {
        return $this->handler()->getRuleCountFromGroup($ruleGroup);
    }

    public function loadRuleGroups(RuleGroup $ruleGroup, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return $this->handler()->loadRuleGroups($ruleGroup, $offset, $limit, $ascending);
    }

    public function getRuleGroupCount(RuleGroup $ruleGroup): int
    {
        return $this->handler()->getRuleGroupCount($ruleGroup);
    }

    public function matchRules(RuleGroup $ruleGroup, string $targetType, mixed $targetValue): array
    {
        return $this->handler()->matchRules($ruleGroup, $targetType, $targetValue);
    }

    public function loadTarget(int|string|Uuid $targetId, Status $status): Target
    {
        return $this->handler()->loadTarget($targetId, $status);
    }

    public function loadRuleTargets(Rule $rule): array
    {
        return $this->handler()->loadRuleTargets($rule);
    }

    public function loadRuleCondition(int|string|Uuid $conditionId, Status $status): RuleCondition
    {
        return $this->handler()->loadRuleCondition($conditionId, $status);
    }

    public function loadRuleGroupCondition(int|string|Uuid $conditionId, Status $status): RuleGroupCondition
    {
        return $this->handler()->loadRuleGroupCondition($conditionId, $status);
    }

    public function loadRuleConditions(Rule $rule): array
    {
        return $this->handler()->loadRuleConditions($rule);
    }

    public function loadRuleGroupConditions(RuleGroup $ruleGroup): array
    {
        return $this->handler()->loadRuleGroupConditions($ruleGroup);
    }

    public function ruleExists(int|string|Uuid $ruleId, ?Status $status = null): bool
    {
        return $this->handler()->ruleExists($ruleId, $status);
    }

    public function createRule(RuleCreateStruct $ruleCreateStruct, RuleGroup $targetGroup): Rule
    {
        return $this->handler()->createRule($ruleCreateStruct, $targetGroup);
    }

    public function updateRule(Rule $rule, RuleUpdateStruct $ruleUpdateStruct): Rule
    {
        return $this->handler()->updateRule($rule, $ruleUpdateStruct);
    }

    public function updateRuleMetadata(Rule $rule, RuleMetadataUpdateStruct $ruleUpdateStruct): Rule
    {
        return $this->handler()->updateRuleMetadata($rule, $ruleUpdateStruct);
    }

    public function copyRule(Rule $rule, RuleGroup $targetGroup): Rule
    {
        return $this->handler()->copyRule($rule, $targetGroup);
    }

    public function moveRule(Rule $rule, RuleGroup $targetGroup, ?int $newPriority = null): Rule
    {
        return $this->handler()->moveRule($rule, $targetGroup, $newPriority);
    }

    public function createRuleStatus(Rule $rule, Status $newStatus): Rule
    {
        return $this->handler()->createRuleStatus($rule, $newStatus);
    }

    public function deleteRule(int $ruleId, ?Status $status = null): void
    {
        $this->handler()->deleteRule($ruleId, $status);
    }

    public function ruleGroupExists(int|string|Uuid $ruleGroupId, ?Status $status = null): bool
    {
        return $this->handler()->ruleGroupExists($ruleGroupId, $status);
    }

    public function createRuleGroup(RuleGroupCreateStruct $ruleGroupCreateStruct, ?RuleGroup $parentGroup = null): RuleGroup
    {
        return $this->handler()->createRuleGroup($ruleGroupCreateStruct, $parentGroup);
    }

    public function updateRuleGroup(RuleGroup $ruleGroup, RuleGroupUpdateStruct $ruleGroupUpdateStruct): RuleGroup
    {
        return $this->handler()->updateRuleGroup($ruleGroup, $ruleGroupUpdateStruct);
    }

    public function updateRuleGroupMetadata(RuleGroup $ruleGroup, RuleGroupMetadataUpdateStruct $ruleGroupUpdateStruct): RuleGroup
    {
        return $this->handler()->updateRuleGroupMetadata($ruleGroup, $ruleGroupUpdateStruct);
    }

    public function copyRuleGroup(RuleGroup $ruleGroup, RuleGroup $targetGroup, bool $copyChildren = false): RuleGroup
    {
        return $this->handler()->copyRuleGroup($ruleGroup, $targetGroup, $copyChildren);
    }

    public function moveRuleGroup(RuleGroup $ruleGroup, RuleGroup $targetGroup, ?int $newPriority = null): RuleGroup
    {
        return $this->handler()->moveRuleGroup($ruleGroup, $targetGroup, $newPriority);
    }

    public function createRuleGroupStatus(RuleGroup $ruleGroup, Status $newStatus): RuleGroup
    {
        return $this->handler()->createRuleGroupStatus($ruleGroup, $newStatus);
    }

    public function deleteRuleGroup(int $ruleGroupId, ?Status $status = null): void
    {
        $this->handler()->deleteRuleGroup($ruleGroupId, $status);
    }

    public function addTarget(Rule $rule, TargetCreateStruct $targetCreateStruct): Target
    {
        return $this->handler()->addTarget($rule, $targetCreateStruct);
    }

    public function updateTarget(Target $target, TargetUpdateStruct $targetUpdateStruct): Target
    {
        return $this->handler()->updateTarget($target, $targetUpdateStruct);
    }

    public function deleteTarget(Target $target): void
    {
        $this->handler()->deleteTarget($target);
    }

    public function addRuleCondition(Rule $rule, ConditionCreateStruct $conditionCreateStruct): RuleCondition
    {
        return $this->handler()->addRuleCondition($rule, $conditionCreateStruct);
    }

    public function addRuleGroupCondition(RuleGroup $ruleGroup, ConditionCreateStruct $conditionCreateStruct): RuleGroupCondition
    {
        return $this->handler()->addRuleGroupCondition($ruleGroup, $conditionCreateStruct);
    }

    public function updateCondition(Condition $condition, ConditionUpdateStruct $conditionUpdateStruct): Condition
    {
        return $this->handler()->updateCondition($condition, $conditionUpdateStruct);
    }

    public function deleteCondition(Condition $condition): void
    {
        $this->handler()->deleteCondition($condition);
    }

    public function publishRule(Rule $rule): ?Rule
    {
        $handler = $this->handler();

        return $handler instanceof RulePublishHandlerInterface ? $handler->publishRule($rule) : null;
    }

    private function handler(): LayoutResolverHandlerInterface
    {
        return $this->storageSelector->useExponential() ? $this->exponentialHandler : $this->platformHandler;
    }
}
