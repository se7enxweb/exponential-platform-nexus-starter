<?php

declare(strict_types=1);

// Layouts as Exponential Layouts stores them. The shape of the rows (published copies with IDs of their own, rows
// without a block definition, parameters stored as strings, links in both formats, content IDs of the installation
// in which the package was made) is the one of the layouts which come with its default multisite package.

$block = static fn (int $id, int $layoutId, int $zoneId, int $position, string $definition, string $viewType = '', string $itemViewType = 'standard', int $parentId = 0, string $placeholder = 'root', int $status = 2, string $uuid = ''): array => [
    'id' => $id,
    'uuid' => $uuid,
    'layout_id' => $layoutId,
    'zone_id' => $zoneId,
    'parent_id' => $parentId,
    'placeholder' => $placeholder,
    'position' => $position,
    'definition_identifier' => $definition,
    'view_type' => $viewType !== '' ? $viewType : $definition,
    'item_view_type' => $itemViewType,
    'name' => $definition !== '' ? 'Block ' . $id : '',
    'status' => $status,
];

$parameters = [];
foreach (
    [
        101 => ['block_name' => 'site_header'],
        201 => [
            'title' => 'Latest news',
            'tag' => 'h2',
            'use_link' => '1',
            'link' => '{"link_type": "internal", "link": "exp-remote-location://media-n-744", "link_suffix": null, "new_window": false}',
            'css_class' => '',
            'set_container' => '1',
        ],
        204 => ['title' => 'Left title', 'tag' => 'h3', 'use_link' => '1', 'link' => '/recipes', 'set_container' => ''],
        205 => ['number_of_columns' => '3', 'query_type' => 'manual', 'paged_collections:enabled' => '1', 'paged_collections:type' => 'load_more'],
        206 => ['number_of_columns' => '2', 'query_type' => 'manual'],
        207 => ['number_of_columns' => '1', 'query_type' => 'children', 'parent_node_id' => '152', 'sort' => 'name:asc', 'class_filter' => 'ng_article, ng_news', 'limit' => '5'],
        212 => ['number_of_columns' => '7', 'query_type' => 'manual'],
        208 => ['content' => '757', 'content_type_identifier' => 'ng_component_hero'],
        209 => ['image_url' => '/var/image.png'],
        210 => ['number_of_columns' => '1'],
        211 => ['number_of_columns' => '1', 'query_type' => 'siblings', 'node_id' => '152'],
        301 => ['title' => 'Draft title', 'tag' => 'h1'],
        401 => ['title' => 'Top'],
        402 => ['title' => 'Left'],
        403 => ['title' => 'Right'],
        501 => ['title' => 'Search'],
    ] as $blockId => $blockParameters
) {
    foreach ($blockParameters as $name => $value) {
        $parameters[] = ['id' => \count($parameters) + 1, 'block_id' => $blockId, 'name' => $name, 'value' => $value];
    }
}

$searchParameters = [
    'use_current_location' => false,
    'parent_location_id' => 190,
    'sort_type' => 'date_published',
    'sort_direction' => 'descending',
    'query_type' => 'list',
    'content_types' => ['ng_video'],
];

$layout = static fn (int $id, string $identifier, string $name, string $type, int $status = 2, int $shared = 0, string $language = ''): array => [
    'id' => $id,
    'identifier' => $identifier,
    'name' => $name,
    'layout_type' => $type,
    'status' => $status,
    'shared' => $shared,
    'main_language_code' => $language,
    'created' => 1_700_000_000,
    'modified' => 1_700_000_000 + $id,
];

$zone = static fn (int $id, int $layoutId, string $identifier, int $position, int $linkedLayoutId = 0, string $linkedZone = '', int $status = 2): array => [
    'id' => $id,
    'layout_id' => $layoutId,
    'identifier' => $identifier,
    'position' => $position,
    'status' => $status,
    'linked_layout_id' => $linkedLayoutId,
    'linked_zone_identifier' => $linkedZone,
];

$collection = static fn (int $id, int $blockId, string $type, int $offset = 0, int $limit = 0, int $status = 2): array => [
    'id' => $id,
    'block_id' => $blockId,
    'collection_type' => $type,
    'offset_value' => $offset,
    'limit_value' => $limit,
    'status' => $status,
];

$item = static fn (int $id, int $collectionId, int $position, int $valueId, string $valueType = 'ez_location'): array => [
    'id' => $id,
    'collection_id' => $collectionId,
    'position' => $position,
    'item_type' => 'manual',
    'value_type' => $valueType,
    'value_id' => $valueId,
];

$rule = static fn (int $id, int $layoutId, int $priority, int $enabled = 1, string $activateWith = ''): array => [
    'id' => $id,
    'layout_id' => $layoutId,
    'priority' => $priority,
    'enabled' => $enabled,
    'activate_with_layout' => $activateWith,
];

$target = static fn (int $id, int $ruleId, string $type, string $value): array => [
    'id' => $id,
    'rule_id' => $ruleId,
    'target_type' => $type,
    'target_value' => $value,
];

$condition = static fn (int $id, int $ruleId, string $type, string $value): array => [
    'id' => $id,
    'rule_id' => $ruleId,
    'condition_type' => $type,
    'condition_value' => $value,
];

return [
    'explayouts_layout' => [
        $layout(1, 'aaaaaaaa1111511180001111111111aa', 'Header / Footer', 'layout_2', 2, 1),
        $layout(2, 'bbbbbbbb2222522280002222222222bb', 'Landing page', 'layout_2'),
        $layout(3, 'bbbbbbbb2222522280002222222222bb', 'Landing page', 'layout_2', 1),
        $layout(4, 'home', 'Home', 'hero', 2, 0, 'ger-DE'),
        $layout(5, 'admin-main', 'Administration', 'admin_3col'),
        $layout(6, 'cccccccc3333533380003333333333cc', 'Unfinished', 'layout_2', 1),
    ],
    'explayouts_zone' => [
        $zone(10, 1, 'header', 0),
        $zone(11, 1, 'main', 1),
        $zone(12, 1, 'footer', 2, 1, 'header'),
        $zone(20, 2, 'header', 0, 1, 'header'),
        $zone(21, 2, 'post_header', 1, 1, ''),
        $zone(22, 2, 'main', 2),
        // Linked through the footer of the shared layout, which is linked to its header
        $zone(23, 2, 'footer', 4, 1, 'footer'),
        $zone(24, 2, 'pre_footer', 3, 99, 'main'),
        $zone(30, 3, 'main', 0, 0, '', 1),
        $zone(40, 4, 'top', 0),
        $zone(41, 4, 'left', 1),
        $zone(42, 4, 'main', 2, 1, 'header'),
        $zone(43, 4, 'right', 3),
        $zone(50, 5, 'main', 0),
        $zone(60, 6, 'main', 0, 0, '', 1),
    ],
    'explayouts_block' => [
        $block(100, 1, 10, 0, ''),
        $block(101, 1, 10, 0, 'tpl_block'),
        $block(200, 2, 22, 0, ''),
        $block(203, 2, 22, 4, 'two_columns', 'two_columns_33_66'),
        // Belongs to the row without a block definition, which Exponential does not show
        $block(201, 2, 22, 1, 'title', 'section_centered', 'standard', 200, 'root', 2, 'D0000000-0000-4000-8000-000000000201'),
        $block(204, 2, 22, 7, 'title', 'title', 'standard', 203, 'left'),
        $block(205, 2, 22, 2, 'list', 'grid', 'overlay', 203, 'right'),
        $block(206, 2, 22, 5, 'list', 'default', 'mini', 203, 'right'),
        $block(207, 2, 22, 9, 'list', 'list', ''),
        $block(208, 2, 22, 10, 'exp_component_hero', 'hero_style_1'),
        $block(209, 2, 22, 11, 'image', 'default'),
        $block(210, 2, 22, 12, 'thumb_gallery', 'default'),
        $block(211, 2, 22, 13, 'list', 'list'),
        $block(212, 2, 22, 14, 'product_highlight', 'product_highlight', 'product_card'),
        $block(301, 3, 30, 0, 'title', 'title', 'standard', 0, '', 1, 'd0000000-0000-4000-8000-000000000201'),
        $block(401, 4, 40, 0, 'title'),
        $block(402, 4, 41, 0, 'title'),
        $block(403, 4, 43, 0, 'title'),
        $block(501, 5, 50, 0, 'admin_search', 'default'),
    ],
    'explayouts_block_parameter' => $parameters,
    'explayouts_block_parameter_translation' => [
        ['id' => 1, 'block_id' => 201, 'name' => 'title', 'language_code' => 'ger-DE', 'value' => 'Neueste Nachrichten'],
        ['id' => 2, 'block_id' => 201, 'name' => 'items.title', 'language_code' => 'ger-DE', 'value' => '["x"]'],
    ],
    'explayouts_collection' => [
        $collection(1, 205, 'dynamic', 0, 6),
        // The status of the collection differs from the one of the block, which Exponential does not mind
        $collection(2, 206, 'manual', 1, 0, 1),
        $collection(3, 207, 'manual', 0, 3),
        $collection(4, 210, 'manual'),
        $collection(5, 955, 'manual'),
    ],
    'explayouts_collection_item' => [
        $item(1, 1, 2, 160),
        $item(2, 2, 3, 161),
        $item(3, 2, 1, 162, 'ez_content'),
        $item(4, 2, 2, 999, 'ez_object_pending'),
        $item(5, 3, 0, 163),
        $item(6, 4, 1, 164),
        $item(7, 5, 0, 165),
    ],
    'explayouts_collection_query' => [
        ['id' => 1, 'collection_id' => 1, 'query_type' => 'exponential_content_search', 'parameters' => \json_encode($searchParameters)],
        // Left over from the time when the collection was dynamic
        ['id' => 2, 'collection_id' => 2, 'query_type' => 'content_by_topic', 'parameters' => '{}'],
    ],
    'explayouts_rule' => [
        $rule(1, 2, 50),
        $rule(2, 4, 50),
        $rule(3, 2, 90, 0, 'home'),
        $rule(4, 5, 100),
        $rule(5, 2, 10),
        $rule(6, 4, 20),
        $rule(7, 2, 30),
        $rule(8, 0, 5),
    ],
    'explayouts_rule_target' => [
        $target(1, 1, 'node', '152'),
        $target(2, 2, 'subtree', '97'),
        $target(3, 2, 'subtree', '152'),
        $target(4, 3, 'node', '152'),
        $target(5, 4, 'module_view', 'content/edit'),
        $target(6, 5, 'path_info_prefix', '/'),
        $target(7, 6, 'path_regex', '^recipes/[0-9]+$'),
        $target(8, 7, 'path', 'home'),
        $target(9, 7, 'route', 'content/search'),
        $target(10, 8, 'path_prefix', 'recipes'),
    ],
    'explayouts_rule_condition' => [
        $condition(1, 2, 'class', '["ng_article","ng_news"]'),
        $condition(2, 1, 'siteaccess', 'site'),
        $condition(3, 7, 'user_role', 'editor'),
        $condition(4, 6, 'query_parameter', '{"parameter_name":"preview","parameter_values":["1"," 2 "]}'),
        $condition(5, 6, 'time', '{"from":{"year":2026,"month":1,"day":2,"hour":3},"to":null}'),
    ],
    'ezcontent_language' => [
        ['id' => 2, 'locale' => 'eng-GB', 'name' => 'English (United Kingdom)', 'disabled' => 0],
        ['id' => 4, 'locale' => 'ger-DE', 'name' => 'German', 'disabled' => 0],
    ],
    'ezcontentobject' => [
        ['id' => 205, 'remote_id' => 'media-o-1533'],
        ['id' => 293, 'remote_id' => 'media-o-1202'],
        ['id' => 1000, 'remote_id' => 'something-else'],
    ],
    'ezcontentobject_tree' => [
        ['node_id' => 152, 'main_node_id' => 152, 'contentobject_id' => 300, 'remote_id' => 'media-n-744'],
        ['node_id' => 183, 'main_node_id' => 183, 'contentobject_id' => 301, 'remote_id' => 'media-n-851'],
    ],
    'ezsite_data' => [],
    'ezpending_actions' => [],
];
