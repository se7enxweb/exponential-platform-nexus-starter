ALTER TABLE `explayouts_layout` ADD COLUMN `description` longtext;
ALTER TABLE `explayouts_block` ADD COLUMN `config` longtext;
ALTER TABLE `explayouts_block` ADD COLUMN `always_available` int(11) NOT NULL DEFAULT 1;
ALTER TABLE `explayouts_block` ADD COLUMN `translatable` int(11) NOT NULL DEFAULT 1;
ALTER TABLE `explayouts_collection_item` ADD COLUMN `view_type` varchar(255) NOT NULL DEFAULT '';
ALTER TABLE `explayouts_collection_item` ADD COLUMN `config` longtext;

DROP TABLE IF EXISTS `explayouts_layout_version`;

CREATE TABLE `explayouts_layout_version` (
  `id` int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `layout_identifier` varchar(255) NOT NULL DEFAULT '',
  `layout_created` int(11) NOT NULL DEFAULT 0,
  `version` int(11) NOT NULL DEFAULT 0,
  `layout_id` int(11) NOT NULL DEFAULT 0,
  `name` varchar(255) NOT NULL DEFAULT '',
  `published` int(11) NOT NULL DEFAULT 0,
  `archived` int(11) NOT NULL DEFAULT 0,
  `data` longtext
);

CREATE UNIQUE INDEX `idx_layout_version_identifier_version` ON `explayouts_layout_version` (`layout_identifier`, `version`);
