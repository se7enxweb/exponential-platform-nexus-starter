<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function array_key_first;
use function array_keys;
use function count;
use function in_array;
use function mb_strlen;
use function mb_substr;
use function str_starts_with;

/**
 * Maps the identifiers used by Exponential Layouts to those registered in the application.
 *
 * An identifier which is registered in the application is never changed. An identifier which has no counterpart is
 * kept too, so the entity is shown with the "null" definition of its kind: such block is only reported, such query
 * has no items and the rest of the page is shown as usual.
 *
 * @internal
 */
final class IdentifierMap
{
    private const string COMPONENT_PREFIX = 'exp_component_';

    private const string PLATFORM_COMPONENT_PREFIX = 'ibexa_component_';

    /**
     * Identifier of the block definition, together with the view type which replaces a separate definition.
     */
    private const array BLOCK_DEFINITIONS = [
        'tpl_block' => ['twig_block', null],
        'html' => ['html_snippet', null],
        'video' => ['external_video', null],
        'slider' => ['gallery', 'slider'],
        'thumb_gallery' => ['gallery', 'thumb_gallery'],
        'grid_gallery' => ['gallery', 'grid_gallery'],
        'sushi_bar' => ['gallery', 'sushi_bar'],
        'list_zigzag' => ['list', 'list_zigzag'],
        'list_accordion' => ['list', 'list_accordion'],
        // A list in an application which does not have the view type
        'product_highlight' => ['list', 'product_highlight'],
        'exp_content_field' => ['ibexa_content_field', null],
        // Lists and galleries with another name
        'grid' => ['list', 'grid'],
        'carousel' => ['gallery', 'slider'],
        'logos' => ['gallery', 'grid_gallery'],
    ];

    /**
     * Blocks which come with Exponential and are shown with a plain template if the application does not have them.
     * Their definitions have this prefix here, so they are never mixed up with those of the application.
     */
    private const string STANDARD_BLOCK_PREFIX = 'exponential_';

    private const array STANDARD_BLOCKS = [
        'image',
        'spacer',
        'divider',
        'card',
        'alert',
        'badge',
        'progress',
        'accordion',
        'tabs',
        'quote',
        'single',
        'hero',
        'about',
        'lead',
        'features',
    ];

    /**
     * Identifiers used for new blocks, by the identifier of the platform.
     */
    private const array EXPONENTIAL_BLOCK_DEFINITIONS = [
        'twig_block' => 'tpl_block',
        'html_snippet' => 'html',
        'external_video' => 'video',
        'ibexa_content_field' => 'exp_content_field',
    ];

    /**
     * Block definitions which come with Exponential and have a definition of the platform, with the parameters which
     * Exponential shows in the language of the page.
     */
    private const array TRANSLATABLE_PARAMETERS = [
        'column' => [],
        'two_columns' => [],
        'three_columns' => [],
        'four_columns' => [],
        'tpl_block' => [],
        'text' => ['content'],
        'title' => ['title'],
        'html' => ['content'],
        'rich_text' => ['content'],
        'markdown' => ['content'],
        'button' => ['text', 'label'],
        'video' => ['caption'],
        'map' => [],
        'full_view' => [],
        'list' => [],
        'list_zigzag' => [],
        'list_accordion' => [],
        'gallery' => [],
        'slider' => [],
        'thumb_gallery' => [],
        'grid_gallery' => [],
        'sushi_bar' => [],
        'exp_component_hero' => [],
        'exp_component_features' => [],
        'exp_component_about' => [],
        'exp_component_logos' => [],
        'exp_component_quote' => [],
        'exp_component_lead' => [],
    ];

    /**
     * Queries which Exponential runs for the collection of a block, with their identifiers there and the parameters
     * which it uses. Other queries of Exponential are only used in the parameters of a block.
     */
    private const array COLLECTION_QUERY_TYPES = [
        'ibexa_content_search' => [
            'exponential_content_search',
            [
                'use_current_location',
                'parent_location_id',
                'sort_type',
                'sort_direction',
                'query_type',
                'only_main_locations',
                'exclude_current_location',
                'filter_by_content_type',
                'content_types',
                'content_types_filter',
                'filter_by_section',
                'sections',
                'filter_by_object_state',
                'object_states',
            ],
        ],
        'content_by_topic' => [
            'content_by_topic',
            [
                'use_topic_from_current_content',
                'topic_content_id',
                'use_current_location',
                'parent_location_id',
                'sort_type',
                'sort_direction',
                'query_type',
                'only_main_locations',
                'filter_by_content_type',
                'content_types',
                'content_types_filter',
                'filter_by_section',
                'sections',
                'filter_by_object_state',
                'object_states',
            ],
        ],
    ];

    /**
     * Parameters of such queries for which Exponential only knows some of the values. It acts as if the first one was
     * set, whatever is stored.
     */
    private const array COLLECTION_QUERY_VALUES = [
        'content_by_topic' => [
            'use_current_location' => [false],
            'sort_type' => ['date_published', 'date_modified', 'content_name'],
            'query_type' => ['tree'],
            'only_main_locations' => [true],
            'content_types_filter' => ['include'],
            'filter_by_section' => [false],
            'filter_by_object_state' => [false],
        ],
    ];

    private const array QUERY_TYPES = [
        'exponential_content_search' => 'ibexa_content_search',
        'exp_content_relation_list' => 'ibexa_content_relation_list',
        'exp_content_reverse_relation_list' => 'ibexa_content_reverse_relation_list',
        'exp_content_tags' => 'ibexa_content_tags',
    ];

    /**
     * Possible target types, the first one which is registered is used.
     */
    private const array TARGET_TYPES = [
        'node' => ['ibexa_location'],
        'subtree' => ['ibexa_subtree'],
        'path' => ['ibexa_semantic_path_info', 'path_info'],
        'path_prefix' => ['ibexa_semantic_path_info_prefix', 'path_info_prefix'],
        'path_info_prefix' => ['ibexa_semantic_path_info_prefix', 'path_info_prefix'],
        'path_regex' => ['ibexa_semantic_path_info', 'path_info'],
    ];

    private const array CONDITION_TYPES = [
        'siteaccess' => 'ibexa_site_access',
        'class' => 'ibexa_content_type',
        'content_type' => 'ibexa_content_type',
        'ibexa_content_type' => 'ibexa_content_type',
        'query_parameter' => 'query_parameter',
        'route_parameter' => 'route_parameter',
        'time' => 'time',
    ];

    /**
     * Zones of the layout types which Exponential and the platform have in common.
     */
    private const array LAYOUT_TYPES = [
        'layout_1' => ['main'],
        'layout_2' => ['header', 'post_header', 'main', 'pre_footer', 'footer'],
        'layout_3' => ['header', 'post_header', 'left', 'right', 'pre_footer', 'footer'],
        'layout_4' => ['header', 'post_header', 'left', 'right', 'pre_footer', 'footer'],
        'layout_5' => ['header', 'post_header', 'left', 'right', 'pre_footer', 'footer'],
        'layout_6' => ['header', 'post_header', 'top', 'left', 'center', 'right', 'pre_footer', 'footer'],
    ];

    /**
     * The layout type which shows the layouts whose type is not registered, and its zones for the zones which do
     * not go to the default one.
     */
    private const string FALLBACK_LAYOUT_TYPE = 'layout_2';

    private const string FALLBACK_ZONE = 'main';

    private const array FALLBACK_ZONES = [
        'header' => 'header',
        'top' => 'post_header',
        'hero' => 'post_header',
        'post_header' => 'post_header',
        'bottom' => 'pre_footer',
        'pre_footer' => 'pre_footer',
        'footer' => 'footer',
    ];

    public function __construct(
        private Definitions $definitions,
    ) {}

    /**
     * Returns if the layout type comes with Exponential. Other ones can come from the project.
     */
    public static function isExponentialLayoutType(string $layoutType): bool
    {
        return isset(self::LAYOUT_TYPES[$layoutType]);
    }

    /**
     * Returns the zones which the layout type has in Exponential. They are not known for types of the project.
     *
     * @return string[]
     */
    public static function getExponentialZones(string $layoutType): array
    {
        return self::LAYOUT_TYPES[$layoutType] ?? [];
    }

    /**
     * Returns if the layout type has the zone in Exponential. It is not known for types of the project.
     */
    public static function isExponentialZone(string $layoutType, string $zoneIdentifier): bool
    {
        return in_array($zoneIdentifier, self::LAYOUT_TYPES[$layoutType] ?? [$zoneIdentifier], true);
    }

    public function getLayoutType(string $layoutType): string
    {
        return $this->usesFallbackLayoutType($layoutType) ? self::FALLBACK_LAYOUT_TYPE : $layoutType;
    }

    /**
     * Returns the identifier of the zone of the platform layout type in which the zone of provided layout
     * type is shown.
     */
    public function getZone(string $layoutType, string $zoneIdentifier): string
    {
        return $this->usesFallbackLayoutType($layoutType) ?
            self::FALLBACK_ZONES[$zoneIdentifier] ?? self::FALLBACK_ZONE :
            $zoneIdentifier;
    }

    /**
     * Returns the identifiers of the block definition, the view type and the item view type.
     *
     * @return array{string, string, string}
     */
    public function getBlockDefinition(string $identifier, string $viewType, string $itemViewType): array
    {
        $definition = $this->definitions->getBlockDefinition($identifier);

        if ($definition === null) {
            [$mappedIdentifier, $mappedViewType] = str_starts_with($identifier, self::COMPONENT_PREFIX) ?
                [self::PLATFORM_COMPONENT_PREFIX . mb_substr($identifier, 14), null] :
                self::BLOCK_DEFINITIONS[$identifier] ??
                [in_array($identifier, self::STANDARD_BLOCKS, true) ? self::STANDARD_BLOCK_PREFIX . $identifier : $identifier, null];

            $definition = $this->definitions->getBlockDefinition($mappedIdentifier);
            if ($definition === null) {
                return [$identifier, $viewType, $itemViewType];
            }

            // The galleries differ only in the view type which a new block gets, any of them can have the other ones
            if ($mappedViewType !== null && !($mappedIdentifier === 'gallery' && $definition->hasViewType($viewType))) {
                $viewType = $mappedViewType;
            }

            $identifier = $mappedIdentifier;
        }

        // Some definitions only know their view types when they have the block. Nothing is changed for them.
        $viewTypes = $definition->viewTypes;
        if (count($viewTypes) === 0) {
            return [$identifier, $viewType, $itemViewType !== '' ? $itemViewType : 'standard'];
        }

        if (!$definition->hasViewType($viewType)) {
            $viewType = (string) array_key_first($viewTypes);
        }

        $itemViewTypes = array_keys($definition->getViewType($viewType)->itemViewTypes);
        if (count($itemViewTypes) > 0 && !in_array($itemViewType, $itemViewTypes, true)) {
            $itemViewType = in_array('standard', $itemViewTypes, true) ? 'standard' : (string) $itemViewTypes[0];
        }

        return [$identifier, $viewType, $itemViewType];
    }

    /**
     * Returns the identifier under which Exponential stores new blocks of the platform block definition.
     */
    public function getExponentialBlockDefinition(string $identifier): string
    {
        $standardBlock = mb_substr($identifier, mb_strlen(self::STANDARD_BLOCK_PREFIX));
        if ($identifier === self::STANDARD_BLOCK_PREFIX . $standardBlock && in_array($standardBlock, self::STANDARD_BLOCKS, true)) {
            return $standardBlock;
        }

        return str_starts_with($identifier, self::PLATFORM_COMPONENT_PREFIX) ?
            self::COMPONENT_PREFIX . mb_substr($identifier, 16) :
            self::EXPONENTIAL_BLOCK_DEFINITIONS[$identifier] ?? $identifier;
    }

    /**
     * Returns if the block definition comes with Exponential. Other definitions can come from the project.
     */
    public function isExponentialBlockDefinition(string $identifier): bool
    {
        return isset(self::TRANSLATABLE_PARAMETERS[$identifier]);
    }

    /**
     * Returns the identifier of the Exponential block definition which has the view type, for a block which is changed
     * to it. Some of the definitions are only another name for one of the view types of the list.
     */
    public function getBlockDefinitionForViewType(string $identifier, string $viewType): string
    {
        [$mappedIdentifier, $mappedViewType] = self::BLOCK_DEFINITIONS[$identifier] ?? [$identifier, null];

        return $mappedIdentifier === 'list' && $mappedViewType === $identifier && $viewType !== $mappedViewType ? 'list' : $identifier;
    }

    /**
     * Returns if Exponential shows the translation of the parameter. It is not known for definitions of the project.
     */
    public function isTranslatableInExponential(string $identifier, string $parameterName): bool
    {
        return in_array($parameterName, self::TRANSLATABLE_PARAMETERS[$identifier] ?? [$parameterName], true);
    }

    /**
     * Returns the identifier of the query in Exponential, or null if Exponential does not run it for a collection.
     */
    public static function getCollectionQueryType(string $type): ?string
    {
        return self::COLLECTION_QUERY_TYPES[$type][0] ?? null;
    }

    /**
     * Returns if Exponential uses the parameter when it runs the query for a collection.
     */
    public static function isCollectionQueryParameter(string $type, string $parameterName): bool
    {
        return in_array($parameterName, self::COLLECTION_QUERY_TYPES[$type][1] ?? [], true);
    }

    /**
     * Returns the values which Exponential knows for parameters of the query. It knows all values of other parameters.
     *
     * @return array<string, array<int, bool|string>>
     */
    public static function getCollectionQueryValues(string $type): array
    {
        return self::COLLECTION_QUERY_VALUES[$type] ?? [];
    }

    public function getQueryType(string $type): string
    {
        $mappedType = self::QUERY_TYPES[$type] ?? $type;

        return $this->definitions->getQueryType($type) === null && $this->definitions->getQueryType($mappedType) !== null ?
            $mappedType :
            $type;
    }

    public function getTargetType(string $type): string
    {
        foreach (self::TARGET_TYPES[$type] ?? [] as $mappedType) {
            if ($this->definitions->hasTargetType($mappedType)) {
                return $mappedType;
            }
        }

        // Exponential has its own meaning of the types which are not in the map (e.g. "route")
        return 'exponential_' . $type;
    }

    /**
     * Returns the types used by Exponential for the provided target type.
     *
     * @return string[]
     */
    public function getExponentialTargetTypes(string $targetType): array
    {
        $types = [];
        foreach (array_keys(self::TARGET_TYPES) as $type) {
            if ($this->getTargetType($type) === $targetType) {
                $types[] = $type;
            }
        }

        return $types;
    }

    /**
     * Returns null if the condition cannot be evaluated in the application.
     */
    public function getConditionType(string $type): ?string
    {
        $mappedType = self::CONDITION_TYPES[$type] ?? null;

        return $mappedType !== null && $this->definitions->hasConditionType($mappedType) ? $mappedType : null;
    }

    /**
     * Returns the type with which Exponential stores new targets of the provided type, or null if it has none.
     *
     * The prefix is stored with a slash at the start, as this is the only type which can have all pages.
     */
    public function getNewTargetType(string $targetType): ?string
    {
        $types = $this->getExponentialTargetTypes($targetType);

        return in_array('path_info_prefix', $types, true) ? 'path_info_prefix' : ($types[0] ?? null);
    }

    /**
     * Returns the type with which Exponential stores new conditions of the provided type, or null if it has none.
     */
    public function getNewConditionType(string $conditionType): ?string
    {
        foreach (array_keys(self::CONDITION_TYPES) as $type) {
            if ($this->getConditionType($type) === $conditionType) {
                return $type;
            }
        }

        return null;
    }

    private function usesFallbackLayoutType(string $layoutType): bool
    {
        return $this->definitions->getLayoutType($layoutType) === null
            && $this->definitions->getLayoutType(self::FALLBACK_LAYOUT_TYPE) !== null;
    }
}
