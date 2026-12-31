ALTER TABLE "explayouts_layout" ADD COLUMN "description" text;
ALTER TABLE "explayouts_block" ADD COLUMN "config" text;
ALTER TABLE "explayouts_block" ADD COLUMN "always_available" integer NOT NULL DEFAULT 1;
ALTER TABLE "explayouts_block" ADD COLUMN "translatable" integer NOT NULL DEFAULT 1;
ALTER TABLE "explayouts_collection_item" ADD COLUMN "view_type" character varying(255) NOT NULL DEFAULT '';
ALTER TABLE "explayouts_collection_item" ADD COLUMN "config" text;

DROP TABLE IF EXISTS "explayouts_layout_version";

CREATE TABLE "explayouts_layout_version" (
  "id" serial NOT NULL PRIMARY KEY,
  "layout_identifier" character varying(255) NOT NULL DEFAULT '',
  "layout_created" integer NOT NULL DEFAULT 0,
  "version" integer NOT NULL DEFAULT 0,
  "layout_id" integer NOT NULL DEFAULT 0,
  "name" character varying(255) NOT NULL DEFAULT '',
  "published" integer NOT NULL DEFAULT 0,
  "archived" integer NOT NULL DEFAULT 0,
  "data" text
);

CREATE UNIQUE INDEX "idx_layout_version_identifier_version" ON "explayouts_layout_version" ("layout_identifier", "version");
