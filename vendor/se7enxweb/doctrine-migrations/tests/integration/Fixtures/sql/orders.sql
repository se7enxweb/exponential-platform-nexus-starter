CREATE TABLE test_order (id INTEGER NOT NULL, PRIMARY KEY (id));
-- ibexa:sql-statement-separator

-- ibexa:sql-statement-separator
CREATE TABLE test_order_item (id INTEGER NOT NULL, note VARCHAR(50) DEFAULT 'a;b' NOT NULL, PRIMARY KEY (id));
-- ibexa:sql-statement-separator
