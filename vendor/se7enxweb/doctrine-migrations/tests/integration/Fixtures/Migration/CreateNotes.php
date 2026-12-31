<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineMigrations\Integration\Fixtures\Migration;

use DateTimeImmutable;
use DateTimeInterface;
use Doctrine\DBAL\Schema\Schema;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationInterface;

final class CreateNotes extends AbstractSqlMigration implements IbexaMigrationInterface
{
    public const string TEXT = "It's :id; a \\ and? 'more'";
    public const string DATA = "\0\xff'\\x41";

    public function getDescription(): string
    {
        return 'Creates the notes table';
    }

    public static function getTargetVersion(): string
    {
        return '5.0.10';
    }

    public static function getCreationDate(): DateTimeInterface
    {
        return new DateTimeImmutable('2026-01-01 00:00:00');
    }

    public function up(Schema $schema): void
    {
        $this->addSql(sprintf(
            'CREATE TABLE test_note (id INTEGER NOT NULL, text VARCHAR(100), amount INTEGER, data %s, PRIMARY KEY (id));',
            $this->isPostgreSQL() ? 'BYTEA' : 'BLOB',
        ));
        $this->addSql(
            "INSERT INTO test_note (id, text, amount) VALUES (:id, :text, :amount) -- :id and it's :text",
            ['id' => 1, 'text' => self::TEXT, 'amount' => null, 'unused' => 'x']
        );
        $this->addSql("INSERT INTO test_note (id, text, amount) VALUES (?, 'What? :id', ?)", [2, 7], ['integer', 'integer']);
        $this->addSql(
            'INSERT INTO test_note (id, text, amount, data) VALUES (:id, :number, :number, :data)',
            ['id' => 3, 'number' => 7, 'data' => self::DATA],
            ['data' => 'blob'],
        );
        $this->addSql('UPDATE test_note SET amount = amount + 1 WHERE text = ?', [7]);

        if ($this->isPostgreSQL()) {
            $this->addSql("UPDATE test_note SET amount = ? WHERE '{\"a\": 1}'::jsonb ?? 'a' AND id = ?", [8, 2], ['integer', 'integer']);
        } elseif ($this->isMySQL() || $this->isMariaDB()) {
            $this->addSql('UPDATE test_note SET text = "\" ? ", amount = ? WHERE id = ?', [8, 2], ['integer', 'integer']);
        }
    }
}
