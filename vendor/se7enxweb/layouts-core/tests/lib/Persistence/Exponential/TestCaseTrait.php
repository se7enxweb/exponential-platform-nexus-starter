<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Exponential;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Block\BlockDefinition;
use Netgen\Layouts\Block\BlockDefinition\Configuration\Collection as CollectionConfig;
use Netgen\Layouts\Block\BlockDefinition\Configuration\ConfigProviderInterface;
use Netgen\Layouts\Block\BlockDefinition\Configuration\ItemViewType;
use Netgen\Layouts\Block\BlockDefinition\Configuration\Provider\StaticConfigProvider;
use Netgen\Layouts\Block\BlockDefinition\Configuration\ViewType;
use Netgen\Layouts\Block\ContainerDefinition;
use Netgen\Layouts\Block\Registry\BlockDefinitionRegistry;
use Netgen\Layouts\Collection\QueryType\QueryType;
use Netgen\Layouts\Collection\Registry\QueryTypeRegistry;
use Netgen\Layouts\Item\CmsItemLoaderInterface;
use Netgen\Layouts\Item\Registry\ValueTypeRegistry;
use Netgen\Layouts\Layout\Registry\LayoutTypeRegistry;
use Netgen\Layouts\Layout\Resolver\ConditionType\QueryParameter;
use Netgen\Layouts\Layout\Resolver\ConditionType\Time;
use Netgen\Layouts\Layout\Resolver\Registry\ConditionTypeRegistry;
use Netgen\Layouts\Layout\Resolver\Registry\TargetTypeRegistry;
use Netgen\Layouts\Layout\Resolver\TargetType\PathInfo;
use Netgen\Layouts\Layout\Resolver\TargetType\PathInfoPrefix;
use Netgen\Layouts\Layout\Type\LayoutType;
use Netgen\Layouts\Parameters\ParameterDefinition;
use Netgen\Layouts\Parameters\ParameterType;
use Netgen\Layouts\Parameters\ParameterType\ItemLink\RemoteIdConverter;
use Netgen\Layouts\Persistence\Exponential\BlockSettings;
use Netgen\Layouts\Persistence\Exponential\ChangeNotifier;
use Netgen\Layouts\Persistence\Exponential\Definitions;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Netgen\Layouts\Persistence\Exponential\Handler\BlockHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\CollectionHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutHandler;
use Netgen\Layouts\Persistence\Exponential\Handler\LayoutResolverHandler;
use Netgen\Layouts\Persistence\Exponential\IdentifierMap;
use Netgen\Layouts\Persistence\Exponential\LayoutLoader;
use Netgen\Layouts\Persistence\Exponential\LayoutTypeFilter;
use Netgen\Layouts\Persistence\Exponential\LayoutVersions;
use Netgen\Layouts\Persistence\Exponential\LayoutWriter;
use Netgen\Layouts\Persistence\Exponential\LocaleMapper;
use Netgen\Layouts\Persistence\Exponential\ParameterDenormalizer;
use Netgen\Layouts\Persistence\Exponential\ParameterNormalizer;
use Netgen\Layouts\Persistence\Exponential\ReferenceResolver;
use Netgen\Layouts\Persistence\Exponential\RuleDraftStorage;
use Netgen\Layouts\Persistence\Exponential\RuleMatcher;
use Netgen\Layouts\Persistence\Exponential\RuleWriter;
use Netgen\Layouts\Persistence\Handler\BlockHandlerInterface;
use Netgen\Layouts\Persistence\Handler\CollectionHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutResolverHandlerInterface;
use Netgen\Layouts\Tests\Block\Stubs\BlockDefinitionHandler;
use Netgen\Layouts\Tests\Block\Stubs\ContainerDefinitionHandler;
use Netgen\Layouts\Tests\Persistence\Doctrine\DatabaseTrait;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\ContentTypeCondition;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\LocationTarget;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\SemanticPathInfoPrefixTarget;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\SemanticPathInfoTarget;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\SiteAccessCondition;
use Netgen\Layouts\Tests\Persistence\Exponential\Stubs\SubtreeTarget;
use Netgen\Layouts\Tests\Stubs\Container;
use Symfony\Component\OptionsResolver\OptionsResolver;

use function array_combine;
use function array_diff_key;
use function array_fill_keys;
use function array_keys;
use function array_map;
use function count;
use function is_array;
use function str_starts_with;

trait TestCaseTrait
{
    use DatabaseTrait;

    private Gateway $gateway;

    private Definitions $definitions;

    private IdentifierMap $identifierMap;

    private LocaleMapper $localeMapper;

    private LayoutLoader $layoutLoader;

    private ReferenceResolver $referenceResolver;

    private ParameterNormalizer $parameterNormalizer;

    private ChangeNotifier $changeNotifier;

    private LayoutWriter $layoutWriter;

    private LayoutVersions $layoutVersions;

    private BlockSettings $blockSettings;

    private Container $registries;

    private function createExponentialDatabase(): void
    {
        $this->createDatabaseConnection();
        $this->executeStatements('schema', __DIR__ . '/../../../_fixtures/exponential/schema');
        $this->insertDatabaseFixtures(__DIR__ . '/../../../_fixtures/exponential');

        if ($this->databaseServer === 'pgsql') {
            $this->executeStatements('setval', __DIR__ . '/../../../_fixtures/exponential/schema');
        }

        $this->gateway = new Gateway($this->databaseConnection, new LayoutTypeFilter(['admin_', 'mail_']));
        $this->definitions = $this->createDefinitions();
        $this->identifierMap = new IdentifierMap($this->definitions);
        $this->localeMapper = new LocaleMapper($this->gateway, 'en');
        $this->layoutLoader = new LayoutLoader($this->gateway, $this->identifierMap, $this->localeMapper);
        $this->referenceResolver = new ReferenceResolver(
            $this->gateway,
            [190 => 'media-n-744', 195 => 'media-n-missing', 721 => 152],
            ['media-o-%offset_id', 'media-o-%id'],
            776,
        );
        $this->parameterNormalizer = new ParameterNormalizer($this->referenceResolver);
        $this->changeNotifier = new ChangeNotifier($this->databaseConnection, $this->gateway);
        $this->layoutVersions = new LayoutVersions($this->databaseConnection, $this->gateway);
        $this->layoutWriter = new LayoutWriter($this->databaseConnection, $this->gateway, $this->changeNotifier, $this->layoutVersions);
        $this->blockSettings = new BlockSettings($this->gateway);
    }

    /**
     * Updates the tables to the version of the extension which has settings of blocks and old versions of layouts.
     */
    private function addExponentialSettings(): void
    {
        $this->executeStatements('settings', __DIR__ . '/../../../_fixtures/exponential/schema');
        $this->gateway->reset();
    }

    /**
     * Removes the tables, as a database which is not in the memory is used by other tests too.
     */
    private function closeExponentialDatabase(): void
    {
        foreach (array_keys(require __DIR__ . '/../../../_fixtures/exponential/data.php') as $tableName) {
            $this->databaseConnection->executeStatement('DROP TABLE IF EXISTS ' . $tableName);
        }

        $this->databaseConnection->executeStatement('DROP TABLE IF EXISTS explayouts_layout_version');
        $this->closeDatabase();
    }

    /**
     * Returns all rows of the tables of Exponential Layouts, by the name of the table and the ID of the row.
     *
     * @return array<string, array<int, array<string, string|null>>>
     */
    private function loadAllRows(): array
    {
        /** @var array<string, mixed> $fixtures */
        $fixtures = require __DIR__ . '/../../../_fixtures/exponential/data.php';

        $allRows = [];
        foreach (array_keys($fixtures) as $tableName) {
            if (!str_starts_with($tableName, 'explayouts_')) {
                continue;
            }

            $allRows[$tableName] = [];
            foreach ($this->databaseConnection->executeQuery('SELECT * FROM ' . $tableName . ' ORDER BY id ASC')->fetchAllAssociative() as $row) {
                $allRows[$tableName][(int) $row['id']] = array_map(
                    static fn ($value): ?string => $value !== null ? (string) $value : null,
                    $row,
                );
            }
        }

        return $allRows;
    }

    private function createLayoutHandler(): LayoutHandlerInterface
    {
        return new LayoutHandler($this->gateway, $this->layoutLoader, $this->identifierMap, $this->layoutWriter, $this->localeMapper);
    }

    private function createBlockHandler(): BlockHandlerInterface
    {
        return new BlockHandler(
            $this->gateway,
            $this->layoutLoader,
            $this->identifierMap,
            $this->definitions,
            $this->parameterNormalizer,
            $this->referenceResolver,
            $this->localeMapper,
            $this->layoutWriter,
            new ParameterDenormalizer($this->parameterNormalizer),
            $this->blockSettings,
        );
    }

    private function createCollectionHandler(): CollectionHandlerInterface
    {
        return new CollectionHandler(
            $this->gateway,
            $this->createBlockHandler(),
            $this->identifierMap,
            $this->definitions,
            $this->parameterNormalizer,
            $this->referenceResolver,
            $this->layoutWriter,
            $this->blockSettings,
        );
    }

    private function createLayoutResolverHandler(): LayoutResolverHandlerInterface
    {
        $draftStorage = new RuleDraftStorage($this->databaseConnection, $this->gateway);

        return new LayoutResolverHandler(
            $this->gateway,
            $this->identifierMap,
            new RuleMatcher(),
            new RuleWriter($this->databaseConnection, $this->gateway, $draftStorage, $this->changeNotifier),
            $draftStorage,
        );
    }

    /**
     * @param bool $withIntegration If the types which come with the integration with the content kernel are registered
     */
    private function createDefinitions(bool $withIntegration = true): Definitions
    {
        $common = ['css_class' => new ParameterType\TextLineType(), 'set_container' => new ParameterType\BooleanType()];

        $this->registries = new Container(
            [
                'layout_type' => new LayoutTypeRegistry(
                    ['layout_2' => LayoutType::fromArray(['identifier' => 'layout_2', 'isEnabled' => true])],
                ),
                'block_definition' => new BlockDefinitionRegistry(
                    [
                        'title' => $this->createBlockDefinition(
                            'title',
                            [
                                'title' => [new ParameterType\TextLineType(), ['translatable' => true]],
                                'tag' => [new ParameterType\ChoiceType(), ['multiple' => false, 'options' => ['H1' => 'h1', 'H2' => 'h2', 'H3' => 'h3']], 'h1'],
                                'use_link' => [
                                    new ParameterType\Compound\BooleanType(),
                                    ['translatable' => true],
                                    false,
                                    [
                                        'link' => [
                                            new ParameterType\LinkType(new ValueTypeRegistry([]), new RemoteIdConverter(self::createStub(CmsItemLoaderInterface::class))),
                                            ['translatable' => true],
                                        ],
                                    ],
                                ],
                            ] + $common,
                            ['title' => ['standard'], 'section_centered' => ['standard']],
                        ),
                        'twig_block' => $this->createBlockDefinition(
                            'twig_block',
                            ['block_name' => new ParameterType\IdentifierType()],
                            ['twig_block' => ['standard']],
                        ),
                        'list' => $this->createBlockDefinition(
                            'list',
                            [
                                'number_of_columns' => [new ParameterType\ChoiceType(), ['multiple' => false, 'options' => ['1' => 1, '2' => 2, '3' => 3]], 1, [], true],
                                'paged_collections:enabled' => [
                                    new ParameterType\Compound\BooleanType(),
                                    [],
                                    false,
                                    [
                                        'paged_collections:type' => [new ParameterType\ChoiceType(), ['multiple' => false, 'options' => ['Pager' => 'pager', 'Load more' => 'load_more']], 'pager'],
                                        'paged_collections:max_pages' => new ParameterType\IntegerType(),
                                    ],
                                ],
                            ],
                            ['list' => ['standard'], 'grid' => ['standard', 'overlay']],
                            ['default'],
                        ),
                        'gallery' => $this->createBlockDefinition(
                            'gallery',
                            [],
                            ['slider' => ['standard'], 'thumb_gallery' => ['standard']],
                            ['default'],
                        ),
                        'ibexa_component_hero' => $this->createBlockDefinition(
                            'ibexa_component_hero',
                            ['content' => new ParameterType\IntegerType(), 'content_type_identifier' => new ParameterType\IdentifierType()],
                            [],
                        ),
                        'project_block' => $this->createBlockDefinition('project_block', [], ['default' => ['standard']]),
                        'two_columns' => ContainerDefinition::fromArray(
                            [
                                'identifier' => 'two_columns',
                                'isTranslatable' => false,
                                'handler' => new ContainerDefinitionHandler([], ['left', 'right']),
                                'configProvider' => $this->createConfigProvider('two_columns', ['two_columns_50_50' => ['standard'], 'two_columns_33_66' => ['standard']]),
                            ],
                        ),
                    ],
                ),
                'query_type' => new QueryTypeRegistry(
                    [
                        'ibexa_content_search' => QueryType::fromArray(
                            [
                                'type' => 'ibexa_content_search',
                                'isEnabled' => true,
                                'parameterDefinitions' => $this->createParameterDefinitions(
                                    [
                                        'use_current_location' => [
                                            new ParameterType\Compound\BooleanType(),
                                            ['reverse' => true],
                                            false,
                                            ['parent_location_id' => new ParameterType\IntegerType()],
                                        ],
                                        'sort_type' => new ParameterType\TextLineType(),
                                        'sort_direction' => new ParameterType\TextLineType(),
                                        'query_type' => new ParameterType\TextLineType(),
                                        'content_types' => [new ParameterType\ChoiceType(), ['multiple' => true, 'options' => ['Article' => 'ng_article', 'News' => 'ng_news', 'Video' => 'ng_video']], null],
                                    ],
                                ),
                            ],
                        ),
                        'content_by_topic' => QueryType::fromArray(
                            [
                                'type' => 'content_by_topic',
                                'isEnabled' => true,
                                'parameterDefinitions' => $this->createParameterDefinitions(
                                    [
                                        'use_topic_from_current_content' => [
                                            new ParameterType\Compound\BooleanType(),
                                            ['reverse' => true],
                                            true,
                                            ['topic_content_id' => new ParameterType\IntegerType()],
                                        ],
                                        'use_current_location' => [
                                            new ParameterType\Compound\BooleanType(),
                                            ['reverse' => true],
                                            false,
                                            ['parent_location_id' => new ParameterType\IntegerType()],
                                        ],
                                        'sort_type' => [new ParameterType\TextLineType(), [], 'date_published'],
                                        'query_type' => [new ParameterType\TextLineType(), [], 'list'],
                                    ],
                                ),
                            ],
                        ),
                    ],
                ),
                'target_type' => new TargetTypeRegistry(
                    $withIntegration ?
                        [new LocationTarget(), new SubtreeTarget(), new SemanticPathInfoTarget(), new SemanticPathInfoPrefixTarget()] :
                        [new PathInfo(), new PathInfoPrefix()],
                ),
                'condition_type' => new ConditionTypeRegistry(
                    $withIntegration ?
                        [new ContentTypeCondition(), new SiteAccessCondition(), new QueryParameter(), new Time()] :
                        [new QueryParameter(), new Time()],
                ),
            ],
        );

        return new Definitions($this->registries);
    }

    /**
     * @param array<string, mixed> $parameters
     * @param array<string, string[]> $viewTypes
     * @param string[] $collections
     */
    private function createBlockDefinition(string $identifier, array $parameters, array $viewTypes, array $collections = []): BlockDefinition
    {
        return BlockDefinition::fromArray(
            [
                'identifier' => $identifier,
                'isTranslatable' => true,
                'handler' => new BlockDefinitionHandler(),
                'parameterDefinitions' => $this->createParameterDefinitions($parameters),
                'configProvider' => $this->createConfigProvider($identifier, $viewTypes),
                'collections' => array_map(
                    static fn (string $collection): CollectionConfig => CollectionConfig::fromArray(['identifier' => $collection]),
                    array_combine($collections, $collections),
                ),
            ],
        );
    }

    /**
     * @param array<string, string[]> $viewTypes
     */
    private function createConfigProvider(string $identifier, array $viewTypes): ConfigProviderInterface
    {
        if (count($viewTypes) === 0) {
            // Knows its view types only when it has the block, as the provider of the component blocks
            $configProvider = self::createStub(ConfigProviderInterface::class);
            $configProvider->method('provideViewTypes')->willReturnCallback(
                static fn (?Block $block = null): array => $block === null ? [] : [
                    $block->viewType => ViewType::fromArray(
                        [
                            'identifier' => $block->viewType,
                            'name' => 'View type',
                            'itemViewTypes' => [
                                $block->itemViewType => ItemViewType::fromArray(['identifier' => $block->itemViewType, 'name' => 'Item view type']),
                            ],
                            'validParameters' => null,
                        ],
                    ),
                ],
            );

            return $configProvider;
        }

        return new StaticConfigProvider(
            $identifier,
            [
                'view_types' => array_map(
                    static fn (array $itemViewTypes): array => [
                        'name' => 'View type',
                        'enabled' => true,
                        'valid_parameters' => null,
                        'item_view_types' => array_fill_keys($itemViewTypes, ['name' => 'Item view type', 'enabled' => true]),
                    ],
                    $viewTypes,
                ),
            ],
        );
    }

    /**
     * @param array<string, mixed> $parameters Parameter type, or the type, options, default value, sub-parameters and if it is required
     *
     * @return array<string, \Netgen\Layouts\Parameters\ParameterDefinition>
     */
    private function createParameterDefinitions(array $parameters): array
    {
        $definitions = [];

        foreach ($parameters as $name => $parameter) {
            [$type, $options, $defaultValue, $children, $isRequired] = (is_array($parameter) ? $parameter : [$parameter]) + [null, [], null, [], false];

            // The options which every parameter has, as in the builder of the parameters
            $optionsResolver = new OptionsResolver();
            $optionsResolver->setDefaults(['required' => $isRequired, 'default_value' => $defaultValue, 'translatable' => false]);
            $type->configureOptions($optionsResolver);
            $options = $optionsResolver->resolve($options);

            $data = [
                'name' => $name,
                'type' => $type,
                'options' => array_diff_key($options, ['required' => true, 'default_value' => true, 'translatable' => true]),
                'defaultValue' => $options['default_value'],
                'isRequired' => $isRequired,
                'isReadOnly' => false,
                'isTranslatable' => $options['translatable'],
                'label' => null,
            ];

            $definitions[$name] = ParameterDefinition::fromArray(
                $data + ['parameterDefinitions' => $this->createParameterDefinitions($children)],
            );
        }

        return $definitions;
    }
}
