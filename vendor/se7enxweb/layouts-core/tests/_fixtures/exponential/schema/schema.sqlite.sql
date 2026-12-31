DROP TABLE IF EXISTS "explayouts_layout";

CREATE TABLE "explayouts_layout" (
  "id" integer NOT NULL PRIMARY KEY,
  "identifier" text(255) NOT NULL DEFAULT '',
  "name" text(255) NOT NULL DEFAULT '',
  "layout_type" text(255) NOT NULL DEFAULT '',
  "status" integer NOT NULL DEFAULT 1,
  "shared" integer NOT NULL DEFAULT 0,
  "main_language_code" text(255) NOT NULL DEFAULT '',
  "created" integer NOT NULL DEFAULT 0,
  "modified" integer NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS "explayouts_zone";

CREATE TABLE "explayouts_zone" (
  "id" integer NOT NULL PRIMARY KEY,
  "layout_id" integer NOT NULL DEFAULT 0,
  "identifier" text(255) NOT NULL DEFAULT '',
  "position" integer NOT NULL DEFAULT 0,
  "status" integer NOT NULL DEFAULT 1,
  "linked_layout_id" integer DEFAULT NULL,
  "linked_zone_identifier" text(255) DEFAULT NULL
);

DROP TABLE IF EXISTS "explayouts_block";

CREATE TABLE "explayouts_block" (
  "id" integer NOT NULL PRIMARY KEY,
  "uuid" text(255) NOT NULL DEFAULT '',
  "layout_id" integer NOT NULL DEFAULT 0,
  "zone_id" integer NOT NULL DEFAULT 0,
  "parent_id" integer NOT NULL DEFAULT 0,
  "placeholder" text(255) NOT NULL DEFAULT '',
  "position" integer NOT NULL DEFAULT 0,
  "definition_identifier" text(255) NOT NULL DEFAULT '',
  "view_type" text(255) NOT NULL DEFAULT '',
  "item_view_type" text(255) NOT NULL DEFAULT '',
  "name" text(255) NOT NULL DEFAULT '',
  "status" integer NOT NULL DEFAULT 1
);

DROP TABLE IF EXISTS "explayouts_block_parameter";

CREATE TABLE "explayouts_block_parameter" (
  "id" integer NOT NULL PRIMARY KEY,
  "block_id" integer NOT NULL DEFAULT 0,
  "name" text(255) NOT NULL DEFAULT '',
  "value" text
);

DROP TABLE IF EXISTS "explayouts_block_parameter_translation";

CREATE TABLE "explayouts_block_parameter_translation" (
  "id" integer NOT NULL PRIMARY KEY,
  "block_id" integer NOT NULL DEFAULT 0,
  "name" text(255) NOT NULL DEFAULT '',
  "language_code" text(255) NOT NULL DEFAULT '',
  "value" text,
  "source_hash" text(40) NOT NULL DEFAULT '',
  "outdated" integer NOT NULL DEFAULT 0,
  "modified" integer NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS "explayouts_collection";

CREATE TABLE "explayouts_collection" (
  "id" integer NOT NULL PRIMARY KEY,
  "block_id" integer NOT NULL DEFAULT 0,
  "collection_type" text(255) NOT NULL DEFAULT '',
  "offset_value" integer NOT NULL DEFAULT 0,
  "limit_value" integer NOT NULL DEFAULT 0,
  "status" integer NOT NULL DEFAULT 1
);

DROP TABLE IF EXISTS "explayouts_collection_item";

CREATE TABLE "explayouts_collection_item" (
  "id" integer NOT NULL PRIMARY KEY,
  "collection_id" integer NOT NULL DEFAULT 0,
  "position" integer NOT NULL DEFAULT 0,
  "item_type" text(255) NOT NULL DEFAULT '',
  "value_type" text(255) NOT NULL DEFAULT '',
  "value_id" integer NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS "explayouts_collection_query";

CREATE TABLE "explayouts_collection_query" (
  "id" integer NOT NULL PRIMARY KEY,
  "collection_id" integer NOT NULL DEFAULT 0,
  "query_type" text(255) NOT NULL DEFAULT '',
  "parameters" text
);

DROP TABLE IF EXISTS "explayouts_rule";

CREATE TABLE "explayouts_rule" (
  "id" integer NOT NULL PRIMARY KEY,
  "layout_id" integer NOT NULL DEFAULT 0,
  "priority" integer NOT NULL DEFAULT 0,
  "enabled" integer NOT NULL DEFAULT 1,
  "activate_with_layout" text(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS "explayouts_rule_target";

CREATE TABLE "explayouts_rule_target" (
  "id" integer NOT NULL PRIMARY KEY,
  "rule_id" integer NOT NULL DEFAULT 0,
  "target_type" text(255) NOT NULL DEFAULT '',
  "target_value" text(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS "explayouts_rule_condition";

CREATE TABLE "explayouts_rule_condition" (
  "id" integer NOT NULL PRIMARY KEY,
  "rule_id" integer NOT NULL DEFAULT 0,
  "condition_type" text(255) NOT NULL DEFAULT '',
  "condition_value" text
);

DROP TABLE IF EXISTS "ezcontent_language";

CREATE TABLE "ezcontent_language" (
  "id" integer NOT NULL PRIMARY KEY,
  "locale" text(255) NOT NULL DEFAULT '',
  "name" text(255) NOT NULL DEFAULT '',
  "disabled" integer NOT NULL DEFAULT 0
);

DROP TABLE IF EXISTS "ezcontentobject";

CREATE TABLE "ezcontentobject" (
  "id" integer NOT NULL PRIMARY KEY,
  "remote_id" text(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS "ezcontentobject_tree";

CREATE TABLE "ezcontentobject_tree" (
  "node_id" integer NOT NULL PRIMARY KEY,
  "main_node_id" integer NOT NULL DEFAULT 0,
  "contentobject_id" integer NOT NULL DEFAULT 0,
  "remote_id" text(255) NOT NULL DEFAULT ''
);

DROP TABLE IF EXISTS "ezsite_data";

CREATE TABLE "ezsite_data" (
  "name" text(60) NOT NULL PRIMARY KEY,
  "value" text NOT NULL
);

DROP TABLE IF EXISTS "ezpending_actions";

CREATE TABLE "ezpending_actions" (
  "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  "action" text(64) NOT NULL DEFAULT '',
  "created" integer DEFAULT NULL,
  "param" text
);
