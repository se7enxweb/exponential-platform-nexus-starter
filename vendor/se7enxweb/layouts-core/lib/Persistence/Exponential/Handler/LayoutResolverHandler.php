<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential\Handler;

use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\RuleDraftStorage;
use Netgen\Layouts\Persistence\Exponential\RuleMatcher;
use Netgen\Layouts\Persistence\Exponential\RuleWriter;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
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
use Netgen\Layouts\Persistence\Values\Value;
use Symfony\Component\Uid\Uuid;

use function array_filter;
use function array_keys;
use function array_map;
use function array_reverse;
use function array_slice;
use function array_values;
use function count;
use function is_int;
use function is_string;
use function max;
use function mb_trim;
use function min;
use function sprintf;

/**
 * Reads and writes the layout resolver rules of Exponential Layouts in its own tables.
 *
 * Exponential has no rule groups, so all rules belong to the root group. It has no drafts of rules either, so they are
 * kept apart from its tables until they are published. Rules of layouts which are not made for the site are left out.
 */
final class LayoutResolverHandler implements LayoutResolverHandlerInterface, RulePublishHandlerInterface
{
    private const int ROOT_GROUP_ID = 1;

    public function __construct(
        private Gateway $gateway,
        private IdentifierMap $identifierMap,
        private RuleMatcher $ruleMatcher,
        private ?RuleWriter $ruleWriter = null,
        private ?RuleDraftStorage $draftStorage = null,
    ) {}

    public function loadRule(int|string|Uuid $ruleId, Status $status): Rule
    {
        $ruleId = $ruleId instanceof Uuid ? $ruleId->toString() : $ruleId;
        $rule = $this->findRule($ruleId, $status);

        if ($rule === null) {
            throw new NotFoundException('rule', $ruleId);
        }

        return $rule;
    }

    public function loadRuleGroup(int|string|Uuid $ruleGroupId, Status $status): RuleGroup
    {
        $ruleGroupId = $ruleGroupId instanceof Uuid ? $ruleGroupId->toString() : $ruleGroupId;

        if (!$this->ruleGroupExists($ruleGroupId, $status)) {
            throw new NotFoundException('rule group', $ruleGroupId);
        }

        return RuleGroup::fromArray(
            [
                'id' => self::ROOT_GROUP_ID,
                'uuid' => RuleGroup::ROOT_UUID,
                'status' => Status::Published,
                'depth' => 0,
                'path' => '/' . self::ROOT_GROUP_ID . '/',
                'parentId' => null,
                'parentUuid' => null,
                'name' => 'Root',
                'description' => '',
                'isEnabled' => true,
                'priority' => 0,
            ],
        );
    }

    public function loadRulesForLayout(Layout $layout, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return $this->slice($this->loadLayoutRules($layout), $offset, $limit, $ascending);
    }

    public function getRuleCountForLayout(Layout $layout): int
    {
        return count($this->loadLayoutRules($layout));
    }

    public function loadRulesFromGroup(RuleGroup $ruleGroup, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return $this->slice($this->loadGroupRules($ruleGroup), $offset, $limit, $ascending);
    }

    public function getRuleCountFromGroup(RuleGroup $ruleGroup): int
    {
        return count($this->loadGroupRules($ruleGroup));
    }

    public function loadRuleGroups(RuleGroup $ruleGroup, int $offset = 0, ?int $limit = null, bool $ascending = false): array
    {
        return [];
    }

    public function getRuleGroupCount(RuleGroup $ruleGroup): int
    {
        return 0;
    }

    public function matchRules(RuleGroup $ruleGroup, string $targetType, mixed $targetValue): array
    {
        $exponentialTypes = $this->identifierMap->getExponentialTargetTypes($targetType);
        if ($ruleGroup->id !== self::ROOT_GROUP_ID || count($exponentialTypes) === 0) {
            return [];
        }

        $matchedIds = [];
        foreach ($this->gateway->loadEnabledRulesByTargetTypes($exponentialTypes) as $row) {
            if ($this->ruleMatcher->matches((string) $row['target_type'], (string) $row['target_value'], $targetValue)) {
                $matchedIds[(int) $row['id']] = true;
            }
        }

        // The platform ignores the conditions it does not know, while a rule with such condition never applies in
        // Exponential. Without this, a layout made for some of the pages would be shown on all of them.
        foreach ($this->gateway->loadRuleConditions(array_keys($matchedIds)) as $ruleId => $conditionRows) {
            foreach ($conditionRows as $conditionRow) {
                if ($this->identifierMap->getConditionType((string) $conditionRow['condition_type']) === null) {
                    unset($matchedIds[$ruleId]);
                }
            }
        }

        if (count($matchedIds) === 0) {
            return [];
        }

        return array_values(
            array_filter(
                $this->loadRules(),
                static fn (Rule $rule): bool => isset($matchedIds[$rule->id]),
            ),
        );
    }

    public function loadTarget(int|string|Uuid $targetId, Status $status): Target
    {
        $targetId = $targetId instanceof Uuid ? $targetId->toString() : $targetId;
        $numericId = is_int($targetId) ? $targetId : UuidFactory::getId(UuidFactory::TYPE_TARGET, $targetId);

        $row = $numericId !== null ? $this->findPart('targets', $numericId, $status) : null;
        if ($row === null) {
            throw new NotFoundException('target', $targetId);
        }

        return $this->mapTarget($row, $status);
    }

    public function loadRuleTargets(Rule $rule): array
    {
        return array_map(
            fn (array $row): Target => $this->mapTarget($row, $rule->status),
            $rule->status === Status::Draft ?
                $this->loadDraftParts('targets', $rule->id) :
                $this->gateway->loadRuleTargets($rule->id),
        );
    }

    public function loadRuleCondition(int|string|Uuid $conditionId, Status $status): RuleCondition
    {
        $conditionId = $conditionId instanceof Uuid ? $conditionId->toString() : $conditionId;
        $numericId = is_int($conditionId) ? $conditionId : UuidFactory::getId(UuidFactory::TYPE_CONDITION, $conditionId);

        $row = $numericId !== null ? $this->findPart('conditions', $numericId, $status) : null;
        if ($row === null) {
            throw new NotFoundException('condition', $conditionId);
        }

        return $this->mapCondition($row, $status);
    }

    public function loadRuleGroupCondition(int|string|Uuid $conditionId, Status $status): RuleGroupCondition
    {
        throw new NotFoundException('condition', $conditionId instanceof Uuid ? $conditionId->toString() : $conditionId);
    }

    public function loadRuleConditions(Rule $rule): array
    {
        return array_map(
            fn (array $row): RuleCondition => $this->mapCondition($row, $rule->status),
            $rule->status === Status::Draft ?
                $this->loadDraftParts('conditions', $rule->id) :
                $this->gateway->loadRuleConditions([$rule->id])[$rule->id] ?? [],
        );
    }

    public function loadRuleGroupConditions(RuleGroup $ruleGroup): array
    {
        return [];
    }

    public function ruleExists(int|string|Uuid $ruleId, ?Status $status = null): bool
    {
        $ruleId = $ruleId instanceof Uuid ? $ruleId->toString() : $ruleId;

        return $status === null ?
            $this->findRule($ruleId, Status::Published) !== null || $this->findRule($ruleId, Status::Draft) !== null :
            $this->findRule($ruleId, $status) !== null;
    }

    public function ruleGroupExists(int|string|Uuid $ruleGroupId, ?Status $status = null): bool
    {
        $ruleGroupId = $ruleGroupId instanceof Uuid ? $ruleGroupId->toString() : $ruleGroupId;

        return ($status === null || $status === Status::Published)
            && ($ruleGroupId === self::ROOT_GROUP_ID || $ruleGroupId === RuleGroup::ROOT_UUID);
    }

    public function createRule(RuleCreateStruct $ruleCreateStruct, RuleGroup $targetGroup): Rule
    {
        if ($ruleCreateStruct->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite('createRule');
        }

        if (is_string($ruleCreateStruct->uuid) && $ruleCreateStruct->uuid !== '') {
            throw ReadOnlyStorageException::cannotStore('a new mapping gets its ID from Exponential and cannot have another one');
        }

        $this->refuseDescription($ruleCreateStruct->description);

        // As on the platform, a new rule comes after all the others until it is moved
        $priorities = array_map(static fn (Rule $rule): int => $rule->priority, $this->loadRules());

        return $this->loadRule(
            $this->writer('createRule')->createNewDraft(
                $ruleCreateStruct->layoutId !== null ? $this->getLayoutId($ruleCreateStruct->layoutId) : 0,
                $ruleCreateStruct->priority ?? (count($priorities) > 0 ? min($priorities) - 10 : 0),
                $ruleCreateStruct->isEnabled,
            ),
            Status::Draft,
        );
    }

    public function updateRule(Rule $rule, RuleUpdateStruct $ruleUpdateStruct): Rule
    {
        if ($rule->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite('updateRule');
        }

        if (is_string($ruleUpdateStruct->description) && mb_trim($ruleUpdateStruct->description) !== $rule->description) {
            $this->refuseDescription($ruleUpdateStruct->description);
        }

        if ($ruleUpdateStruct->layoutId !== null) {
            $layoutId = $ruleUpdateStruct->layoutId === false ? 0 : $this->getLayoutId($ruleUpdateStruct->layoutId);

            if ($this->isWaiting($rule->id)) {
                throw ReadOnlyStorageException::cannotStore('the mapping waits for its layout to be published, which then becomes the layout of the mapping');
            }

            $this->writer('updateRule')->changeDraft(
                $rule->id,
                static fn (array $draft): array => ['layout_id' => $layoutId] + $draft,
            );
        }

        return $this->loadRule($rule->id, Status::Draft);
    }

    public function updateRuleMetadata(Rule $rule, RuleMetadataUpdateStruct $ruleUpdateStruct): Rule
    {
        if ($rule->status !== Status::Published) {
            throw ReadOnlyStorageException::cannotWrite('updateRuleMetadata');
        }

        $values = [];
        if ($ruleUpdateStruct->priority !== null) {
            $values['priority'] = $ruleUpdateStruct->priority;
        }

        if ($ruleUpdateStruct->isEnabled !== null) {
            $values['enabled'] = $ruleUpdateStruct->isEnabled ? 1 : 0;
            if ($ruleUpdateStruct->isEnabled) {
                $this->refuseToEnable($rule);
            }
        }

        if (count($values) > 0) {
            $this->writer('updateRuleMetadata')->update($rule->id, $values);
        }

        return $this->loadRule($rule->id, Status::Published);
    }

    public function copyRule(Rule $rule, RuleGroup $targetGroup): Rule
    {
        if ($rule->status !== Status::Published || $targetGroup->id !== self::ROOT_GROUP_ID) {
            throw ReadOnlyStorageException::cannotWrite('copyRule');
        }

        $writer = $this->writer('copyRule');

        // The copy gets its place by the priority of the original, which can be another one here than in the database
        $storedPriorities = [];
        foreach ($this->gateway->loadRules() as $row) {
            $storedPriorities[(int) $row['id']] = (int) $row['priority'];
        }

        foreach ($this->loadRules() as $otherRule) {
            if ($otherRule->priority <= $rule->priority && $rule->priority !== $storedPriorities[$rule->id]) {
                $writer->update($otherRule->id, ['priority' => $otherRule->priority]);
            }
        }

        return $this->loadRule($writer->copy($rule->id), Status::Published);
    }

    public function moveRule(Rule $rule, RuleGroup $targetGroup, ?int $newPriority = null): Rule
    {
        throw ReadOnlyStorageException::cannotWrite('moveRule');
    }

    public function createRuleStatus(Rule $rule, Status $newStatus): Rule
    {
        if ($rule->status !== Status::Published || $newStatus !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite('createRuleStatus');
        }

        $this->writer('createRuleStatus')->createDraft($rule->id);

        return $this->loadRule($rule->id, Status::Draft);
    }

    public function publishRule(Rule $rule): Rule
    {
        if ($rule->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite('publishRule');
        }

        return $this->loadRule($this->writer('publishRule')->publish($rule->id), Status::Published);
    }

    public function deleteRule(int $ruleId, ?Status $status = null): void
    {
        $writer = $this->writer('deleteRule');

        if ($status === Status::Draft) {
            $writer->deleteDraft($ruleId);
        } elseif ($status === null) {
            $writer->delete($ruleId);
        } elseif ($status !== Status::Archived) {
            throw ReadOnlyStorageException::cannotWrite('deleteRule');
        }
    }

    public function createRuleGroup(RuleGroupCreateStruct $ruleGroupCreateStruct, ?RuleGroup $parentGroup = null): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('createRuleGroup');
    }

    public function updateRuleGroup(RuleGroup $ruleGroup, RuleGroupUpdateStruct $ruleGroupUpdateStruct): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('updateRuleGroup');
    }

    public function updateRuleGroupMetadata(RuleGroup $ruleGroup, RuleGroupMetadataUpdateStruct $ruleGroupUpdateStruct): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('updateRuleGroupMetadata');
    }

    public function copyRuleGroup(RuleGroup $ruleGroup, RuleGroup $targetGroup, bool $copyChildren = false): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('copyRuleGroup');
    }

    public function moveRuleGroup(RuleGroup $ruleGroup, RuleGroup $targetGroup, ?int $newPriority = null): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('moveRuleGroup');
    }

    public function createRuleGroupStatus(RuleGroup $ruleGroup, Status $newStatus): RuleGroup
    {
        throw ReadOnlyStorageException::cannotWrite('createRuleGroupStatus');
    }

    public function deleteRuleGroup(int $ruleGroupId, ?Status $status = null): void
    {
        throw ReadOnlyStorageException::cannotWrite('deleteRuleGroup');
    }

    public function addTarget(Rule $rule, TargetCreateStruct $targetCreateStruct): Target
    {
        $this->refuseUnlessDraft($rule, 'addTarget');

        $type = $this->identifierMap->getNewTargetType($targetCreateStruct->type);
        if ($type === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('Exponential does not have targets of the "%s" type', $targetCreateStruct->type));
        }

        return $this->loadTarget(
            $this->addDraftPart(
                $rule,
                'targets',
                ['target_type' => $type, 'target_value' => $this->ruleMatcher->denormalizeTargetValue($type, $targetCreateStruct->value)],
            ),
            Status::Draft,
        );
    }

    public function updateTarget(Target $target, TargetUpdateStruct $targetUpdateStruct): Target
    {
        $this->refuseUnlessDraft($target, 'updateTarget');

        $type = (string) ($this->findPart('targets', $target->id, Status::Draft)['target_type'] ?? '');
        $this->updateDraftPart(
            $target->ruleId,
            'targets',
            $target->id,
            ['target_value' => $this->ruleMatcher->denormalizeTargetValue($type, $targetUpdateStruct->value)],
        );

        return $this->loadTarget($target->id, Status::Draft);
    }

    public function deleteTarget(Target $target): void
    {
        $this->refuseUnlessDraft($target, 'deleteTarget');
        $this->updateDraftPart($target->ruleId, 'targets', $target->id, null);
    }

    public function addRuleCondition(Rule $rule, ConditionCreateStruct $conditionCreateStruct): RuleCondition
    {
        $this->refuseUnlessDraft($rule, 'addRuleCondition');

        $type = $this->identifierMap->getNewConditionType($conditionCreateStruct->type);
        if ($type === null) {
            throw ReadOnlyStorageException::cannotStore(sprintf('Exponential does not have conditions of the "%s" type', $conditionCreateStruct->type));
        }

        return $this->loadRuleCondition(
            $this->addDraftPart(
                $rule,
                'conditions',
                ['condition_type' => $type, 'condition_value' => $this->ruleMatcher->denormalizeConditionValue($type, $conditionCreateStruct->value)],
            ),
            Status::Draft,
        );
    }

    public function addRuleGroupCondition(RuleGroup $ruleGroup, ConditionCreateStruct $conditionCreateStruct): RuleGroupCondition
    {
        throw ReadOnlyStorageException::cannotWrite('addRuleGroupCondition');
    }

    public function updateCondition(Condition $condition, ConditionUpdateStruct $conditionUpdateStruct): Condition
    {
        if (!$condition instanceof RuleCondition) {
            throw ReadOnlyStorageException::cannotWrite('updateCondition');
        }

        $this->refuseUnlessDraft($condition, 'updateCondition');

        $type = (string) ($this->findPart('conditions', $condition->id, Status::Draft)['condition_type'] ?? '');
        $this->updateDraftPart(
            $condition->ruleId,
            'conditions',
            $condition->id,
            ['condition_value' => $this->ruleMatcher->denormalizeConditionValue($type, $conditionUpdateStruct->value)],
        );

        return $this->loadRuleCondition($condition->id, Status::Draft);
    }

    public function deleteCondition(Condition $condition): void
    {
        if (!$condition instanceof RuleCondition) {
            throw ReadOnlyStorageException::cannotWrite('deleteCondition');
        }

        $this->refuseUnlessDraft($condition, 'deleteCondition');
        $this->updateDraftPart($condition->ruleId, 'conditions', $condition->id, null);
    }

    private function findRule(int|string $ruleId, Status $status): ?Rule
    {
        if ($status === Status::Draft) {
            $numericId = is_int($ruleId) ? $ruleId : UuidFactory::getId(UuidFactory::TYPE_RULE, $ruleId);

            return $numericId !== null ? $this->findDraft($numericId) : null;
        }

        if ($status !== Status::Published) {
            return null;
        }

        foreach ($this->loadRules() as $rule) {
            if ($rule->id === $ruleId || $rule->uuid === $ruleId) {
                return $rule;
            }
        }

        return null;
    }

    /**
     * The priority of the rule, and if it is enabled, are those of the published one, as they are changed without a
     * draft.
     */
    private function findDraft(int $ruleId): ?Rule
    {
        $draft = $this->draftStorage !== null ? $this->draftStorage->load($ruleId) : null;
        if ($draft === null) {
            return null;
        }

        $layoutRow = (int) $draft['layout_id'] > 0 ? $this->gateway->loadLayout((int) $draft['layout_id']) : null;

        $rule = $this->findRule($ruleId, Status::Published) ?? Rule::fromArray(
            [
                'id' => $ruleId,
                'uuid' => UuidFactory::create(UuidFactory::TYPE_RULE, $ruleId),
                'ruleGroupId' => self::ROOT_GROUP_ID,
                'isEnabled' => (bool) $draft['enabled'],
                'priority' => (int) $draft['priority'],
                'description' => '',
            ],
        );

        $rule->status = Status::Draft;
        $rule->layoutUuid = $layoutRow !== null ? UuidFactory::createForLayout((string) $layoutRow['identifier']) : null;

        return $rule;
    }

    /**
     * Returns the row of a target or a condition.
     *
     * @return array<string, mixed>|null
     */
    private function findPart(string $kind, int $id, Status $status): ?array
    {
        if ($status === Status::Published) {
            return $kind === 'targets' ? $this->gateway->loadTarget($id) : $this->gateway->loadCondition($id);
        }

        if ($status !== Status::Draft || $this->draftStorage === null) {
            return null;
        }

        foreach (array_keys($this->draftStorage->loadAll()) as $ruleId) {
            foreach ($this->loadDraftParts($kind, $ruleId) as $row) {
                if ((int) $row['id'] === $id) {
                    return $row;
                }
            }
        }

        return null;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadDraftParts(string $kind, int $ruleId): array
    {
        $draft = $this->draftStorage !== null ? $this->draftStorage->load($ruleId) : null;

        return array_map(
            static fn (array $row): array => ['rule_id' => $ruleId] + $row,
            array_values($draft[$kind] ?? []),
        );
    }

    /**
     * Adds a target or a condition to the draft and returns its temporary ID.
     *
     * @param array<string, string> $values
     */
    private function addDraftPart(Rule $rule, string $kind, array $values): int
    {
        $id = $this->draftStorage !== null ? $this->draftStorage->createTemporaryId() : 0;

        $this->writer('addDraftPart')->changeDraft(
            $rule->id,
            static function (array $draft) use ($rule, $kind, $id, $values): array {
                $draft[$kind][] = ['id' => $id, 'rule_id' => $rule->id] + $values;

                return $draft;
            },
        );

        return $id;
    }

    /**
     * Changes a target or a condition of the draft, or deletes it if there are no values.
     *
     * @param array<string, string>|null $values
     */
    private function updateDraftPart(int $ruleId, string $kind, int $id, ?array $values): void
    {
        $this->writer('updateDraftPart')->changeDraft(
            $ruleId,
            static function (array $draft) use ($kind, $id, $values): array {
                $rows = [];
                foreach ($draft[$kind] as $row) {
                    if ((int) $row['id'] !== $id) {
                        $rows[] = $row;
                    } elseif ($values !== null) {
                        $rows[] = $values + $row;
                    }
                }

                $draft[$kind] = $rows;

                return $draft;
            },
        );
    }

    private function writer(string $operation): RuleWriter
    {
        if ($this->ruleWriter === null) {
            throw ReadOnlyStorageException::cannotWrite($operation);
        }

        return $this->ruleWriter;
    }

    private function refuseUnlessDraft(Value $value, string $operation): void
    {
        if ($this->ruleWriter === null || $value->status !== Status::Draft) {
            throw ReadOnlyStorageException::cannotWrite($operation);
        }
    }

    private function refuseDescription(string $description): void
    {
        if (mb_trim($description) !== '') {
            throw ReadOnlyStorageException::cannotStore('mappings do not have a description in Exponential');
        }
    }

    /**
     * Exponential enables a rule which waits for a layout by itself, and it does not show layouts which are not published.
     */
    private function refuseToEnable(Rule $rule): void
    {
        if ($this->isWaiting($rule->id)) {
            throw ReadOnlyStorageException::notSaved('the mapping waits for its layout. It is enabled when that layout is published');
        }

        $layoutId = (int) ($this->gateway->loadRule($rule->id)['layout_id'] ?? 0);
        if ($layoutId > 0 && (int) ($this->gateway->loadLayout($layoutId)['status'] ?? 0) !== Gateway::STATUS_PUBLISHED) {
            throw ReadOnlyStorageException::notSaved('the layout of the mapping is not published. Publish it first');
        }
    }

    private function isWaiting(int $ruleId): bool
    {
        return (string) ($this->gateway->loadRule($ruleId)['activate_with_layout'] ?? '') !== '';
    }

    /**
     * Returns the ID which the published layout has in Exponential.
     *
     * @throws \Netgen\Layouts\Exception\NotFoundException If there is no such layout which is published
     */
    private function getLayoutId(int|string $layoutId): int
    {
        foreach ($this->gateway->loadLayouts() as $row) {
            if (
                (int) $row['status'] === Gateway::STATUS_PUBLISHED
                && ((int) $row['id'] === $layoutId || UuidFactory::createForLayout((string) $row['identifier']) === $layoutId)
            ) {
                return (int) $row['id'];
            }
        }

        throw new NotFoundException('layout', $layoutId);
    }

    /**
     * Returns all rules made for the site, in the order in which Exponential tries them.
     *
     * @return \Netgen\Layouts\Persistence\Values\LayoutResolver\Rule[]
     */
    private function loadRules(): array
    {
        $layoutUuids = [];
        $layoutNames = [];
        foreach ($this->gateway->loadLayouts() as $layoutRow) {
            $layoutUuids[(int) $layoutRow['id']] = UuidFactory::createForLayout((string) $layoutRow['identifier']);
            $layoutNames[(string) $layoutRow['identifier']] = (string) $layoutRow['name'];
        }

        $rows = array_values(
            array_filter(
                $this->gateway->loadRules(),
                static fn (array $row): bool => (int) $row['layout_id'] === 0 || isset($layoutUuids[(int) $row['layout_id']]),
            ),
        );

        // Of two rules with the same priority, Exponential tries the newer one first. The platform sorts the rules
        // only by their priority, so it gets a higher one for the rule which is tried first.
        $priorities = [];
        $previousPriority = null;
        foreach (array_reverse($rows, true) as $index => $row) {
            $previousPriority = $previousPriority !== null ? max((int) $row['priority'], $previousPriority + 1) : (int) $row['priority'];
            $priorities[$index] = $previousPriority;
        }

        $rules = [];
        foreach ($rows as $index => $row) {
            $activatingLayout = (string) ($row['activate_with_layout'] ?? '');

            $rules[] = Rule::fromArray(
                [
                    'id' => (int) $row['id'],
                    'uuid' => UuidFactory::create(UuidFactory::TYPE_RULE, (int) $row['id']),
                    'status' => Status::Published,
                    'ruleGroupId' => self::ROOT_GROUP_ID,
                    'layoutUuid' => $layoutUuids[(int) $row['layout_id']] ?? null,
                    'isEnabled' => (bool) $row['enabled'],
                    'priority' => $priorities[$index],
                    'description' => $activatingLayout !== '' ?
                        sprintf(
                            'Exponential enables this rule when the layout "%s" is published.',
                            $layoutNames[$activatingLayout] ?? $activatingLayout,
                        ) :
                        '',
                ],
            );
        }

        return $rules;
    }

    /**
     * @return \Netgen\Layouts\Persistence\Values\LayoutResolver\Rule[]
     */
    private function loadLayoutRules(Layout $layout): array
    {
        return array_values(
            array_filter(
                $this->loadRules(),
                static fn (Rule $rule): bool => $rule->layoutUuid === $layout->uuid,
            ),
        );
    }

    /**
     * @return \Netgen\Layouts\Persistence\Values\LayoutResolver\Rule[]
     */
    private function loadGroupRules(RuleGroup $ruleGroup): array
    {
        return $ruleGroup->id === self::ROOT_GROUP_ID ? $this->loadRules() : [];
    }

    /**
     * @param \Netgen\Layouts\Persistence\Values\LayoutResolver\Rule[] $rules
     *
     * @return \Netgen\Layouts\Persistence\Values\LayoutResolver\Rule[]
     */
    private function slice(array $rules, int $offset, ?int $limit, bool $ascending): array
    {
        return array_slice($ascending ? array_reverse($rules) : $rules, $offset, $limit > 0 ? $limit : null);
    }

    /**
     * @param array<string, mixed> $row
     */
    private function mapTarget(array $row, Status $status): Target
    {
        return Target::fromArray(
            [
                'id' => (int) $row['id'],
                'uuid' => UuidFactory::create(UuidFactory::TYPE_TARGET, (int) $row['id']),
                'status' => $status,
                'ruleId' => (int) $row['rule_id'],
                'ruleUuid' => UuidFactory::create(UuidFactory::TYPE_RULE, (int) $row['rule_id']),
                'type' => $this->identifierMap->getTargetType((string) $row['target_type']),
                'value' => $this->ruleMatcher->normalizeTargetValue((string) $row['target_type'], (string) $row['target_value']),
            ],
        );
    }

    /**
     * @param array<string, mixed> $row
     */
    private function mapCondition(array $row, Status $status): RuleCondition
    {
        $type = (string) $row['condition_type'];

        return RuleCondition::fromArray(
            [
                'id' => (int) $row['id'],
                'uuid' => UuidFactory::create(UuidFactory::TYPE_CONDITION, (int) $row['id']),
                'status' => $status,
                'ruleId' => (int) $row['rule_id'],
                'ruleUuid' => UuidFactory::create(UuidFactory::TYPE_RULE, (int) $row['rule_id']),
                'type' => $this->identifierMap->getConditionType($type) ?? 'exponential_' . $type,
                'value' => $this->ruleMatcher->normalizeConditionValue($type, (string) $row['condition_value']),
            ],
        );
    }
}
