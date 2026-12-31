<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Core\Service\Exponential;

use Netgen\Layouts\API\Values\LayoutResolver\Rule;
use Netgen\Layouts\API\Values\LayoutResolver\RuleCondition;
use Netgen\Layouts\API\Values\LayoutResolver\RuleGroup;
use Netgen\Layouts\API\Values\LayoutResolver\Target;
use Netgen\Layouts\Exception\NotFoundException;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\Layout\Resolver\Registry\ConditionTypeRegistry;
use Netgen\Layouts\Layout\Resolver\Registry\TargetTypeRegistry;
use Netgen\Layouts\Persistence\Doctrine\TransactionHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutResolverHandler;
use Netgen\Layouts\Persistence\Exponential\RuleDraftStorage;
use Netgen\Layouts\Persistence\Exponential\RuleWriter;
use Netgen\Layouts\Persistence\Exponential\UuidFactory;
use Netgen\Layouts\Persistence\TransactionHandlerInterface;
use Netgen\Layouts\Tests\Core\CoreTestCase;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Component\Uid\Uuid;
use Throwable;

use function array_column;
use function array_diff;
use function array_diff_key;
use function array_filter;
use function array_map;
use function array_slice;
use function array_values;
use function count;
use function json_decode;
use function json_encode;
use function str_repeat;
use function time;

use const JSON_THROW_ON_ERROR;

/**
 * Edits the mappings stored by Exponential through the services of the platform and checks the rows.
 */
#[CoversClass(LayoutResolverHandler::class)]
#[CoversClass(RuleDraftStorage::class)]
#[CoversClass(RuleWriter::class)]
final class MappingEditingTest extends CoreTestCase
{
    use RegistriesTrait;
    use TestCaseTrait {
        createLayoutHandler as protected;
        createBlockHandler as protected;
        createCollectionHandler as protected;
        createLayoutResolverHandler as protected;
    }

    private const string SHARED_UUID = 'aaaaaaaa-1111-5111-8000-1111111111aa';

    private const string UNFINISHED_UUID = 'cccccccc-3333-5333-8000-3333333333cc';

    protected function setUp(): void
    {
        $this->createExponentialDatabase();

        parent::setUp();

        // Exponential looks for changes
        $this->databaseConnection->insert('ezsite_data', ['name' => 'explayouts_server_sync', 'value' => '1']);
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testDraftIsNotVisible(): void
    {
        $before = $this->loadAllRows();

        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(2));
        self::assertTrue($draft->isDraft);
        self::assertSame(51, $draft->priority);
        self::assertCount(2, $draft->targets);
        self::assertCount(1, $draft->conditions);

        $this->addTarget($draft, 'ibexa_subtree', 183);
        $this->layoutResolverService->deleteCondition($this->getCondition($draft));
        $this->linkLayout($draft, self::SHARED_UUID);

        $draft = $this->loadDraft(2);
        self::assertSame([97, 152, 183], $this->getTargetValues($draft));
        self::assertCount(0, $draft->conditions);
        self::assertSame(self::SHARED_UUID, $draft->layout !== null ? $draft->layout->id->toString() : '');

        self::assertSame($before, $this->loadAllRows());
        self::assertCount(2, $this->loadRule(2)->targets);
        self::assertSame(0, $this->countChanges());

        $this->layoutResolverService->discardRuleDraft($draft);
        self::assertSame($before, $this->loadAllRows());
        self::assertSame([], $this->getDraftIds());
    }

    public function testPublish(): void
    {
        $before = $this->loadAllRows();

        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(2));
        $this->addTarget($draft, 'ibexa_subtree', 183);
        $this->layoutResolverService->deleteTarget($this->getTarget($draft));

        $target = $this->getTarget($this->loadDraft(2));
        $struct = $this->layoutResolverService->newTargetUpdateStruct();
        $struct->value = 154;
        $this->layoutResolverService->updateTarget($target, $struct);

        $condition = $this->getCondition($this->loadDraft(2));
        $struct = $this->layoutResolverService->newConditionUpdateStruct();
        $struct->value = ['ng_news'];
        $this->layoutResolverService->updateRuleCondition($condition, $struct);
        $this->addCondition($this->loadDraft(2), 'ibexa_site_access', ['site', 'ger']);
        $this->linkLayout($this->loadDraft(2), self::SHARED_UUID);

        $published = $this->layoutResolverService->publishRule($this->loadDraft(2));
        $after = $this->loadAllRows();

        self::assertTrue($published->isPublished);
        self::assertSame([154, 183], $this->getTargetValues($published));
        self::assertSame(['layout_id' => '1'] + $before['explayouts_rule'][2], ['layout_id' => '1'] + $after['explayouts_rule'][2]);
        self::assertSame('1', $after['explayouts_rule'][2]['layout_id']);
        self::assertSame([['subtree', '154'], ['subtree', '183']], $this->getParts($after, 'target', 2));
        self::assertSame([['class', '["ng_news"]'], ['siteaccess', '["site","ger"]']], $this->getParts($after, 'condition', 2));

        // The rows which are left have the ID which they had
        self::assertSame('154', $after['explayouts_rule_target'][3]['target_value']);
        self::assertSame([], $this->getDraftIds());
        self::assertSame(1, $this->countChanges());

        // All other rows are what they were
        foreach (['explayouts_rule' => 'id', 'explayouts_rule_target' => 'rule_id', 'explayouts_rule_condition' => 'rule_id'] as $table => $column) {
            $isOther = static fn (array $row): bool => $row[$column] !== '2';
            self::assertSame(array_filter($before[$table], $isOther), array_filter($after[$table], $isOther));
        }

        $tables = ['explayouts_rule' => 0, 'explayouts_rule_target' => 0, 'explayouts_rule_condition' => 0];
        self::assertSame(array_diff_key($before, $tables), array_diff_key($after, $tables));
    }

    public function testUnknownPartsAreKept(): void
    {
        $before = $this->loadAllRows();

        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(7));
        $this->linkLayout($draft, self::SHARED_UUID);
        $this->layoutResolverService->publishRule($this->loadDraft(7));

        $after = $this->loadAllRows();
        self::assertSame('1', $after['explayouts_rule'][7]['layout_id']);
        self::assertSame($before['explayouts_rule_target'], $after['explayouts_rule_target']);
        self::assertSame($before['explayouts_rule_condition'], $after['explayouts_rule_condition']);
    }

    public function testCreateRule(): void
    {
        $draft = $this->layoutResolverService->createRule($this->layoutResolverService->newRuleCreateStruct(), $this->loadGroup());
        self::assertTrue($draft->isDraft);
        self::assertCount(8, $this->loadAllRows()['explayouts_rule']);

        $rule = $this->layoutResolverService->publishRule($draft);
        self::assertSame(UuidFactory::create(UuidFactory::TYPE_RULE, 9), $rule->id->toString());
        self::assertSame(
            ['id' => '9', 'layout_id' => '0', 'priority' => '-5', 'enabled' => '1', 'activate_with_layout' => ''],
            $this->loadAllRows()['explayouts_rule'][9],
        );
        self::assertSame([], $this->getDraftIds());

        // It is the last one
        $rules = $this->layoutResolverService->loadRulesFromGroup($this->loadGroup());
        self::assertCount(8, $rules);
        self::assertSame(9, $this->getRuleIds()[7]);
    }

    public function testNewRuleTakesItsPartsWithIt(): void
    {
        $struct = $this->layoutResolverService->newRuleCreateStruct();
        $struct->layoutId = Uuid::fromString(self::SHARED_UUID);
        $struct->priority = 77;
        $struct->isEnabled = false;
        $draft = $this->layoutResolverService->createRule($struct, $this->loadGroup());

        $this->addTarget($draft, 'ibexa_semantic_path_info', '/');
        $this->addTarget($draft, 'ibexa_semantic_path_info', '/recipes/pasta');
        $this->addCondition($draft, 'time', ['from' => ['datetime' => '2026-03-01 10:00:00', 'timezone' => 'Europe/Berlin'], 'to' => null]);
        $this->addCondition($draft, 'query_parameter', ['parameter_name' => 'preview', 'parameter_values' => ['1']]);

        $rule = $this->layoutResolverService->publishRule($this->layoutResolverService->loadRuleDraft($draft->id));
        $rows = $this->loadAllRows();

        self::assertSame(['id' => '9', 'layout_id' => '1', 'priority' => '77', 'enabled' => '0', 'activate_with_layout' => ''], $rows['explayouts_rule'][9]);
        self::assertSame([['path', 'home'], ['path', 'recipes/pasta']], $this->getParts($rows, 'target', 9));
        self::assertSame(
            [
                ['time', '{"from":"2026-03-01 10:00:00 Europe/Berlin","to":null}'],
                ['query_parameter', '{"parameter_name":"preview","parameter_values":["1"]}'],
            ],
            $this->getParts($rows, 'condition', 9),
        );

        self::assertSame(['/', '/recipes/pasta'], $this->getTargetValues($rule));
        self::assertSame(
            ['from' => ['datetime' => '2026-03-01 10:00:00', 'timezone' => 'Europe/Berlin'], 'to' => null],
            $this->getCondition($rule)->value,
        );
    }

    public function testDraftsDoNotOverwriteEachOther(): void
    {
        $first = $this->layoutResolverService->createRuleDraft($this->loadRule(1));
        $second = $this->layoutResolverService->createRuleDraft($this->loadRule(6));
        $this->addTarget($first, 'ibexa_location', 183);
        $this->layoutResolverService->deleteCondition($this->getCondition($second));

        self::assertCount(2, $this->loadDraft(1)->targets);
        self::assertCount(1, $this->loadDraft(6)->conditions);
        self::assertSame(['1', '6'], $this->getDraftIds());

        $this->layoutResolverService->publishRule($this->loadDraft(1));
        self::assertSame(['6'], $this->getDraftIds());
        self::assertCount(1, $this->loadDraft(6)->conditions);
    }

    /**
     * The name of one draft can be the beginning of the name of another one.
     *
     * @param int[] $ruleIds
     */
    #[DataProvider('similarIdsDataProvider')]
    public function testDraftsOfSimilarIds(array $ruleIds): void
    {
        $ruleRow = $this->loadAllRows()['explayouts_rule'][5];
        foreach (array_diff($ruleIds, [5]) as $ruleId) {
            $this->databaseConnection->insert('explayouts_rule', ['id' => $ruleId] + $ruleRow);
        }

        $this->gateway->reset();
        foreach ($ruleIds as $ruleId) {
            $this->layoutResolverService->createRuleDraft($this->loadRule($ruleId));
        }

        // Every draft is saved again while the other ones exist
        foreach ($ruleIds as $ruleId) {
            $this->addTarget($this->loadDraft($ruleId), 'ibexa_semantic_path_info_prefix', '/section-' . $ruleId);
            $this->linkLayout($this->loadDraft($ruleId), self::SHARED_UUID);
        }

        foreach ($ruleIds as $index => $ruleId) {
            $published = $this->layoutResolverService->publishRule($this->loadDraft($ruleId));
            self::assertContains('/section-' . $ruleId, $this->getTargetValues($published));

            // Only this draft is gone
            self::assertEqualsCanonicalizing(array_slice($ruleIds, $index + 1), array_map('intval', $this->getDraftIds()));
        }

        $after = $this->loadAllRows();
        foreach ($ruleIds as $ruleId) {
            self::assertSame('1', $after['explayouts_rule'][$ruleId]['layout_id']);
            self::assertContains('/section-' . $ruleId, array_column($this->getParts($after, 'target', $ruleId), 1));
        }
    }

    /**
     * @return iterable<string, array{int[]}>
     */
    public static function similarIdsDataProvider(): iterable
    {
        yield '5 and 51' => [[5, 51]];

        yield '51 and 5' => [[51, 5]];

        yield '5 and 50' => [[5, 50]];

        yield '50, 5 and 51' => [[50, 5, 51]];
    }

    /**
     * @param array<string, mixed> $values
     */
    #[DataProvider('changeInExponentialDataProvider')]
    public function testChangeInExponentialIsNotOverwritten(string $table, array $values, string $column): void
    {
        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(2));
        $this->addTarget($draft, 'ibexa_subtree', 183);

        $this->databaseConnection->update($table, $values, [$column => 2]);
        $before = $this->loadAllRows();

        $this->assertRefused(fn () => $this->layoutResolverService->publishRule($this->loadDraft(2)), 'was changed by somebody else');
        self::assertSame($before, $this->loadAllRows());
        self::assertSame(['2'], $this->getDraftIds());

        // Starting again makes it possible to publish
        $this->layoutResolverService->publishRule($this->layoutResolverService->createRuleDraft($this->loadRule(2), true));
        self::assertSame([], $this->getDraftIds());
    }

    /**
     * @return iterable<string, array{string, array<string, mixed>, string}>
     */
    public static function changeInExponentialDataProvider(): iterable
    {
        yield 'layout' => ['explayouts_rule', ['layout_id' => 1], 'id'];

        yield 'target' => ['explayouts_rule_target', ['target_value' => '98'], 'id'];

        yield 'condition' => ['explayouts_rule_condition', ['condition_value' => '["ng_event"]'], 'rule_id'];

        yield 'activation' => ['explayouts_rule', ['activate_with_layout' => 'home'], 'id'];
    }

    public function testRowsWrittenAgainAreNoChange(): void
    {
        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(1));
        $this->addTarget($draft, 'ibexa_location', 183);

        // Exponential deletes and inserts the targets when the mapping is saved, and moving it changes its priority
        $this->databaseConnection->delete('explayouts_rule_target', ['id' => 1]);
        $this->databaseConnection->insert('explayouts_rule_target', ['id' => 50, 'rule_id' => 1, 'target_type' => 'node', 'target_value' => '152']);
        $this->databaseConnection->update('explayouts_rule', ['priority' => 60, 'enabled' => 0], ['id' => 1]);

        $rule = $this->layoutResolverService->publishRule($this->loadDraft(1));
        self::assertSame([152, 183], $this->getTargetValues($rule));
        self::assertSame(60, $rule->priority);
        self::assertFalse($rule->isEnabled);
        self::assertSame([['node', '152'], ['node', '183']], $this->getParts($this->loadAllRows(), 'target', 1));
    }

    public function testDeletedInExponential(): void
    {
        $this->layoutResolverService->createRuleDraft($this->loadRule(1));
        $this->databaseConnection->delete('explayouts_rule', ['id' => 1]);

        $this->assertRefused(fn () => $this->layoutResolverService->publishRule($this->loadDraft(1)), 'was deleted after');
        self::assertCount(7, $this->loadAllRows()['explayouts_rule']);
    }

    public function testOldDraftsAreDeleted(): void
    {
        $this->layoutResolverService->createRuleDraft($this->loadRule(1));
        $this->layoutResolverService->createRuleDraft($this->loadRule(2));

        foreach ([1 => 31, 2 => 29] as $ruleId => $days) {
            $name = ['name' => 'explayouts_rule_draft_' . $ruleId];
            $draft = json_decode((string) $this->databaseConnection->fetchOne('SELECT value FROM ezsite_data WHERE name = ?', [$name['name']]), true);
            $draft['modified'] = time() - $days * 86400;
            $this->databaseConnection->update('ezsite_data', ['value' => json_encode($draft, JSON_THROW_ON_ERROR)], $name);
        }

        self::assertSame(['1', '2'], $this->getDraftIds());
        $this->layoutResolverService->createRuleDraft($this->loadRule(6));
        self::assertSame(['2', '6'], $this->getDraftIds());
        self::assertSame(1, (int) $this->databaseConnection->fetchOne("SELECT count(*) FROM ezsite_data WHERE name = 'explayouts_server_sync'"));
    }

    public function testWaitingRule(): void
    {
        $rule = $this->loadRule(3);
        $this->assertRefused(fn () => $this->layoutResolverService->enableRule($rule), 'waits for its layout');

        $draft = $this->layoutResolverService->createRuleDraft($rule);
        $this->assertRefused(fn () => $this->linkLayout($draft, self::SHARED_UUID), 'waits for its layout');

        $this->addTarget($draft, 'ibexa_location', 183);
        $published = $this->layoutResolverService->publishRule($this->loadDraft(3));
        self::assertSame([152, 183], $this->getTargetValues($published));

        // It still waits
        self::assertSame(
            ['id' => '3', 'layout_id' => '2', 'priority' => '90', 'enabled' => '0', 'activate_with_layout' => 'home'],
            $this->loadAllRows()['explayouts_rule'][3],
        );
    }

    public function testLayoutHasToBePublished(): void
    {
        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(1));

        try {
            $this->linkLayout($draft, self::UNFINISHED_UUID);
            self::fail('A layout which is not published was accepted.');
        } catch (NotFoundException) {
            self::assertSame(['1'], $this->getDraftIds());
        }

        $unfinishedId = (int) $this->databaseConnection->fetchOne("SELECT id FROM explayouts_layout WHERE identifier = 'cccccccc3333533380003333333333cc'");
        $this->databaseConnection->update('explayouts_rule', ['layout_id' => $unfinishedId, 'enabled' => 0], ['id' => 6]);
        $this->assertRefused(fn () => $this->layoutResolverService->enableRule($this->loadRule(6)), 'is not published');
    }

    public function testEnableAndDisable(): void
    {
        $this->layoutResolverService->disableRule($this->loadRule(1));
        self::assertSame('0', $this->loadAllRows()['explayouts_rule'][1]['enabled']);

        $this->layoutResolverService->enableRule($this->loadRule(1));
        self::assertSame('1', $this->loadAllRows()['explayouts_rule'][1]['enabled']);
        self::assertSame(2, $this->countChanges());
    }

    public function testOrder(): void
    {
        $rules = [8, 5, 6, 7, 1, 2, 3];
        foreach ($rules as $index => $ruleId) {
            $struct = $this->layoutResolverService->newRuleMetadataUpdateStruct();
            $struct->priority = 10 * (count($rules) - $index);
            $this->layoutResolverService->updateRuleMetadata($this->loadRule($ruleId), $struct);
        }

        self::assertSame($rules, $this->getRuleIds());

        // The mapping of the administration layout is not moved
        self::assertSame(
            [1 => '30', 2 => '20', 3 => '10', 4 => '100', 5 => '60', 6 => '50', 7 => '40', 8 => '70'],
            array_column($this->loadAllRows()['explayouts_rule'], 'priority', 'id'),
        );
    }

    /**
     * The interface gives the copy the place after the original by a priority which is lower by one.
     */
    public function testCopy(): void
    {
        foreach ([2 => 9, 1 => 10, 6 => 11, 3 => 12] as $ruleId => $copyId) {
            $order = $this->getRuleIds();
            $rule = $this->loadRule($ruleId);
            $struct = $this->layoutResolverService->newRuleMetadataUpdateStruct();
            $struct->priority = $rule->priority - 1;

            $copy = $this->layoutResolverService->updateRuleMetadata($this->layoutResolverService->copyRule($rule, $this->loadGroup()), $struct);
            self::assertSame(UuidFactory::create(UuidFactory::TYPE_RULE, $copyId), $copy->id->toString());

            $newOrder = [];
            foreach ($order as $id) {
                $newOrder = [...$newOrder, ...($id === $ruleId ? [$id, $copyId] : [$id])];
            }

            self::assertSame($newOrder, $this->getRuleIds());

            $rows = $this->loadAllRows();
            self::assertSame($this->getParts($rows, 'target', $ruleId), $this->getParts($rows, 'target', $copyId));
            self::assertSame($this->getParts($rows, 'condition', $ruleId), $this->getParts($rows, 'condition', $copyId));
        }

        // The copy does not wait for the layout
        self::assertSame('', $this->loadAllRows()['explayouts_rule'][12]['activate_with_layout']);
    }

    public function testDelete(): void
    {
        $this->layoutResolverService->createRuleDraft($this->loadRule(2));
        $this->layoutResolverService->deleteRule($this->loadRule(2));

        $rows = $this->loadAllRows();
        self::assertArrayNotHasKey(2, $rows['explayouts_rule']);
        self::assertSame([], $this->getParts($rows, 'target', 2));
        self::assertSame([], $this->getParts($rows, 'condition', 2));
        self::assertCount(8, $rows['explayouts_rule_target']);
        self::assertSame([], $this->getDraftIds());
        self::assertSame(1, $this->countChanges());
    }

    public function testRefusedValues(): void
    {
        $draft = $this->layoutResolverService->createRuleDraft($this->loadRule(8));
        $this->layoutResolverService->deleteTarget($this->getTarget($draft));
        $draft = $this->loadDraft(8);

        $this->assertRefused(fn () => $this->addTarget($draft, 'ibexa_semantic_path_info', '/home'), 'name of the front page');

        $struct = $this->layoutResolverService->newRuleUpdateStruct();
        $struct->description = 'Text';
        $this->assertRefused(fn () => $this->layoutResolverService->updateRule($draft, $struct), 'do not have a description');

        $struct = $this->layoutResolverService->newRuleCreateStruct();
        $struct->uuid = Uuid::v4();
        $this->assertRefused(fn () => $this->layoutResolverService->createRule($struct, $this->loadGroup()), 'gets its ID from Exponential');

        if ($this->databaseServer !== 'sqlite') {
            $this->addTarget($draft, 'ibexa_semantic_path_info', '/' . str_repeat('a', 300));

            try {
                $this->layoutResolverService->publishRule($this->loadDraft(8));
                self::fail('A value which is too long was accepted.');
            } catch (Throwable) {
                self::assertCount(1, $this->getParts($this->loadAllRows(), 'target', 8));
            }
        }
    }

    protected function createTargetTypeRegistry(): TargetTypeRegistry
    {
        $registry = $this->registries->get('target_type');
        self::assertInstanceOf(TargetTypeRegistry::class, $registry);

        return $registry;
    }

    protected function createConditionTypeRegistry(): ConditionTypeRegistry
    {
        $registry = $this->registries->get('condition_type');
        self::assertInstanceOf(ConditionTypeRegistry::class, $registry);

        return $registry;
    }

    protected function createTransactionHandler(): TransactionHandlerInterface
    {
        return new TransactionHandler($this->databaseConnection);
    }

    private function loadGroup(): RuleGroup
    {
        return $this->layoutResolverService->loadRuleGroup(Uuid::fromString(RuleGroup::ROOT_UUID));
    }

    private function loadRule(int $ruleId): Rule
    {
        return $this->layoutResolverService->loadRule(Uuid::fromString(UuidFactory::create(UuidFactory::TYPE_RULE, $ruleId)));
    }

    private function loadDraft(int $ruleId): Rule
    {
        return $this->layoutResolverService->loadRuleDraft(Uuid::fromString(UuidFactory::create(UuidFactory::TYPE_RULE, $ruleId)));
    }

    private function addTarget(Rule $draft, string $type, mixed $value): void
    {
        $struct = $this->layoutResolverService->newTargetCreateStruct($type);
        $struct->value = $value;
        $this->layoutResolverService->addTarget($draft, $struct);
    }

    private function addCondition(Rule $draft, string $type, mixed $value): void
    {
        $struct = $this->layoutResolverService->newConditionCreateStruct($type);
        $struct->value = $value;
        $this->layoutResolverService->addRuleCondition($draft, $struct);
    }

    private function linkLayout(Rule $draft, string $layoutUuid): void
    {
        $struct = $this->layoutResolverService->newRuleUpdateStruct();
        $struct->layoutId = Uuid::fromString($layoutUuid);
        $this->layoutResolverService->updateRule($draft, $struct);
    }

    private function getTarget(Rule $rule): Target
    {
        $target = $rule->targets[0];
        self::assertInstanceOf(Target::class, $target);

        return $target;
    }

    private function getCondition(Rule $rule): RuleCondition
    {
        $condition = $rule->conditions[0];
        self::assertInstanceOf(RuleCondition::class, $condition);

        return $condition;
    }

    /**
     * @return mixed[]
     */
    private function getTargetValues(Rule $rule): array
    {
        $values = [];
        foreach ($rule->targets as $target) {
            $values[] = $target->value;
        }

        return $values;
    }

    /**
     * @return int[]
     */
    private function getRuleIds(): array
    {
        $ruleIds = [];
        foreach ($this->layoutResolverService->loadRulesFromGroup($this->loadGroup()) as $rule) {
            $ruleIds[] = (int) UuidFactory::getId(UuidFactory::TYPE_RULE, $rule->id->toString());
        }

        return $ruleIds;
    }

    /**
     * @param array<string, array<int, array<string, string|null>>> $rows
     *
     * @return array<int, array<int, string|null>>
     */
    private function getParts(array $rows, string $kind, int $ruleId): array
    {
        return array_values(
            array_map(
                static fn (array $row): array => [$row[$kind . '_type'], $row[$kind . '_value']],
                array_filter($rows['explayouts_rule_' . $kind], static fn (array $row): bool => (int) $row['rule_id'] === $ruleId),
            ),
        );
    }

    /**
     * @return string[]
     */
    private function getDraftIds(): array
    {
        return array_map(
            'strval',
            $this->databaseConnection->fetchFirstColumn("SELECT REPLACE(name, 'explayouts_rule_draft_', '') FROM ezsite_data WHERE name LIKE 'explayouts_rule_draft_%' ORDER BY name"),
        );
    }

    private function countChanges(): int
    {
        return (int) $this->databaseConnection->fetchOne("SELECT count(*) FROM ezpending_actions WHERE action = 'explayouts_change'");
    }

    private function assertRefused(callable $change, string $reason): void
    {
        try {
            $change();
        } catch (ReadOnlyStorageException $e) {
            self::assertStringContainsString($reason, $e->getMessage());

            return;
        }

        self::fail('The change was not refused.');
    }
}
