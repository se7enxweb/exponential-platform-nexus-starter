DROP TABLE IF EXISTS `explayouts_layout`;

CREATE TABLE `explayouts_layout` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `identifier` varchar(255) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL DEFAULT '',
  `layout_type` varchar(255) NOT NULL DEFAULT '',
  `status` int(11) NOT NULL DEFAULT '1',
  `shared` int(11) NOT NULL DEFAULT '0',
  `main_language_code` varchar(255) NOT NULL DEFAULT '',
  `created` int(11) NOT NULL DEFAULT '0',
  `modified` int(11) NOT NULL DEFAULT '0'
);

DROP TABLE IF EXISTS `explayouts_zone`;

CREATE TABLE `explayouts_zone` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `layout_id` int(11) NOT NULL DEFAULT '0',
  `identifier` varchar(255) NOT NULL DEFAULT '',
  `position` int(11) NOT NULL DEFAULT '0',
  `status` int(11) NOT NULL DEFAULT '1',
  `linked_layout_id` int(11) DEFAULT NULL,
  `linked_zone_identifier` varchar(255) DEFAULT NULL
);

DROP TABLE IF EXISTS `explayouts_block`;

CREATE TABLE `explayouts_block` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `uuid` varchar(255) NOT NULL DEFAULT '',
  `layout_id` int(11) NOT NULL DEFAULT '0',
  `zone_id` int(11) NOT NULL DEFAULT '0',
  `parent_id` int(11) NOT NULL DEFAULT '0',
  `placeholder` varchar(255) NOT NULL DEFAULT '',
  `position` int(11) NOT NULL DEFAULT '0',
  `definition_identifier` varchar(255) NOT NULL DEFAULT '',
  `view_type` varchar(255) NOT NULL DEFAULT '',
  `item_view_type` varchar(255) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL DEFAULT '',
  `status` int(11) NOT NULL DEFAULT '1'
);

DROP TABLE IF EXISTS `explayouts_block_parameter`;

CREATE TABLE `explayouts_block_parameter` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `block_id` int(11) NOT NULL DEFAULT '0',
  `name` varchar(255) NOT NULL DEFAULT '',
  `value` longtext
);

DROP TABLE IF EXISTS `explayouts_block_parameter_translation`;

CREATE TABLE `explayouts_block_parameter_translation` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `block_id` int(11) NOT NULL DEFAULT '0',
  `name` varchar(255) NOT NULL DEFAULT '',
  `language_code` varchar(255) NOT NULL DEFAULT '',
  `value` longtext,
  `source_hash` varchar(40) NOT NULL DEFAULT '',
  `outdated` int(11) NOT NULL DEFAULT '0',
  `modified` int(11) NOT NULL DEFAULT '0'
);

DROP TABLE IF EXISTS `explayouts_collection`;

CREATE TABLE `explayouts_collection` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `block_id` int(11) NOT NULL DEFAULT '0',
  `collection_type` varchar(255) NOT NULL DEFAULT '',
  `offset_value` int(11) NOT NULL DEFAULT '0',
  `limit_value` int(11) NOT NULL DEFAULT '0',
  `status` int(11) NOT NULL DEFAULT '1'
);

DROP TABLE IF EXISTS `explayouts_collection_item`;

CREATE TABLE `explayouts_collection_item` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `collection_id` int(11) NOT NULL DEFAULT '0',
  `position` int(11) NOT NULL DEFAULT '0',
  `item_type` varchar(255) NOT NULL DEFAULT '',
  `value_type` varchar(255) NOT NULL DEFAULT '',
  `value_id` int(11) NOT NULL DEFAULT '0'
);

DROP TABLE IF EXISTS `explayouts_collection_query`;

CREATE TABLE `explayouts_collection_query` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `collection_id` int(11) NOT NULL DEFAULT '0',
  `query_type` varchar(255) NOT NULL DEFAULT '',
  `parameters` longtext
);

DROP TABLE IF EXISTS `explayouts_rule`;

CREATE TABLE `explayouts_rule` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `layout_id` int(11) NOT NULL DEFAULT '0',
  `priority` int(11) NOT NULL DEFAULT '0',
  `enabled` int(11) NOT NULL DEFAULT '1',
  `activate_with_layout` varchar(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS `explayouts_rule_target`;

CREATE TABLE `explayouts_rule_target` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `rule_id` int(11) NOT NULL DEFAULT '0',
  `target_type` varchar(255) NOT NULL DEFAULT '',
  `target_value` varchar(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS `explayouts_rule_condition`;

CREATE TABLE `explayouts_rule_condition` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `rule_id` int(11) NOT NULL DEFAULT '0',
  `condition_type` varchar(255) NOT NULL DEFAULT '',
  `condition_value` longtext
);

DROP TABLE IF EXISTS `ezcontent_language`;

CREATE TABLE `ezcontent_language` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `locale` varchar(255) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL DEFAULT '',
  `disabled` int(11) NOT NULL DEFAULT '0'
);

DROP TABLE IF EXISTS `ezcontentobject`;

CREATE TABLE `ezcontentobject` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `remote_id` varchar(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS `ezcontentobject_tree`;

CREATE TABLE `ezcontentobject_tree` (
  `node_id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `main_node_id` int(11) NOT NULL DEFAULT '0',
  `contentobject_id` int(11) NOT NULL DEFAULT '0',
  `remote_id` varchar(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS `ezsite_data`;

CREATE TABLE `ezsite_data` (
  `name` varchar(60) NOT NULL PRIMARY KEY,
  `value` longtext NOT NULL
);

DROP TABLE IF EXISTS `ezpending_actions`;

CREATE TABLE `ezpending_actions` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `action` varchar(64) NOT NULL DEFAULT '',
  `created` int(11) DEFAULT NULL,
  `param` longtext
);
