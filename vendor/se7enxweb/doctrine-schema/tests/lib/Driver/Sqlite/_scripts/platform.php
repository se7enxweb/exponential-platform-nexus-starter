<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

/*
 * One process of the tests with several processes: a Platform connection, made by the factory a project uses.
 *
 * php platform.php <task> <database> <process number> <number of saves> [wal: on|off]
 */

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;

require __DIR__ . '/../../../../../vendor/autoload.php';

$argv = $_SERVER['argv'];
[, $task, $database, $process, $saves] = $argv;
$factory = new SqliteConnectionFactory(new ConnectionFactory(), new SqliteSettings(true, $argv[5] ?? 'on'));
$connection = $factory->createConnection(['url' => 'sqlite:///' . $database]);
$connection->setNestTransactionsWithSavepoints(true);

$wait = static function (string $file): void {
    for ($i = 0; !file_exists($file) && $i < 10000; ++$i) {
        usleep(1000);
    }
};

switch ($task) {
    case 'save':
        touch($database . '.ready-' . $process);
        $wait($database . '.go');
        $failed = 0;
        for ($i = 0; $i < (int)$saves; ++$i) {
            try {
                // read, decide, write: the way content is saved
                $connection->beginTransaction();
                $id = 1 + (int)$connection->fetchOne('SELECT MAX(id) FROM saved');
                $total = (int)$connection->fetchOne('SELECT total FROM counter');
                usleep(2000);
                $connection->beginTransaction();
                $connection->insert('saved', ['id' => $id, 'process' => $process, 'number' => $i]);
                $connection->commit();
                $connection->update('counter', ['total' => $total + 1], ['id' => 1]);
                $connection->commit();
            } catch (Throwable $e) {
                ++$failed;
                fwrite(STDERR, $e->getMessage() . "\n");
                if ($connection->isTransactionActive()) {
                    $connection->rollBack();
                }
                while ($connection->isTransactionActive()) {
                    $connection->rollBack();
                }
            }
        }
        echo json_encode(['failed' => $failed]);
        break;

    case 'single':
        // statements outside a transaction
        touch($database . '.ready-' . $process);
        $wait($database . '.go');
        for ($i = 0; $i < (int)$saves; ++$i) {
            $connection->executeStatement('UPDATE counter SET total = total + 1 WHERE id = ?', [1]);
        }
        echo json_encode(['failed' => 0]);
        break;

    case 'hold':
        // is killed while it holds the lock
        $connection->beginTransaction();
        $connection->insert('saved', ['id' => 1000000, 'process' => $process, 'number' => 0]);
        $connection->update('counter', ['total' => 1000000], ['id' => 1]);
        touch($database . '.ready-' . $process);
        sleep(60);
        break;

    case 'read':
        // one long read, everything in it from the same moment
        $connection->executeStatement('BEGIN');
        $first = (int)$connection->fetchOne('SELECT total FROM counter');
        touch($database . '.ready-' . $process);
        $wait($database . '.go');
        $wait($database . '.finish');
        $last = (int)$connection->fetchOne('SELECT total FROM counter');
        $rows = (int)$connection->fetchOne('SELECT COUNT(*) FROM saved');
        $connection->executeStatement('COMMIT');
        echo json_encode(['failed' => 0, 'first' => $first, 'last' => $last, 'rows' => $rows]);
        break;

    case 'transaction':
        // a transaction that only reads, and takes its time
        $connection->beginTransaction();
        $connection->fetchOne('SELECT total FROM counter');
        touch($database . '.ready-' . $process);
        $wait($database . '.go');
        sleep(2);
        $connection->commit();
        echo json_encode(['failed' => 0]);
        break;
}
