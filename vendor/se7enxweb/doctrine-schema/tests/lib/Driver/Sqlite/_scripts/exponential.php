<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

/*
 * One process of the tests with Exponential: its own SQLite driver, on the database the Platform uses.
 *
 * php exponential.php <task> <database> <process number> <number of saves>
 *
 * EXPONENTIAL_ROOT names an unpacked Exponential.
 */

use Doctrine\Bundle\DoctrineBundle\ConnectionFactory;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Ibexa\Bundle\DoctrineSchema\Doctrine\SqliteConnectionFactory;
use Ibexa\DoctrineSchema\Database\Sqlite\SqliteSettings;

$argv = $_SERVER['argv'];
[, $task, $database, $process, $saves] = $argv;

if ($task === 'bridge') {
    // the Platform first, as with the LegacyBridge
    require __DIR__ . '/../../../../../vendor/autoload.php';
}

chdir((string)getenv('EXPONENTIAL_ROOT'));
require 'autoload.php';
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE & ~E_WARNING);

if ($task === 'bridge') {
    eZINI::instance()->setVariable('DatabaseSettings', 'SQLiteCLITransactionWait', 1);
}

$exponential = new eZSQLite3DB([
    'server' => '', 'port' => '', 'user' => '', 'password' => '', 'database' => $database, 'use_slave_server' => false,
    'slave_server' => '', 'slave_port' => '', 'slave_user' => '', 'slave_password' => '', 'slave_database' => '',
    'socket' => false, 'charset' => 'utf-8', 'is_internal_charset' => true, 'builtin_encoding' => false,
    'connect_retries' => 0, 'use_persistent_connection' => 'disabled',
]);
if (!$exponential->isConnected()) {
    fwrite(STDERR, "Exponential could not open the database\n");
    exit(1);
}
$exponential->setErrorHandling(eZDB::ERROR_HANDLING_EXCEPTIONS);

$save = static function (int $number) use ($exponential, $process): void {
    $exponential->begin();
    $row = $exponential->arrayQuery('SELECT (SELECT MAX(id) FROM saved) AS id, total FROM counter');
    usleep(2000);
    $exponential->query(sprintf(
        'INSERT INTO saved (id, process, number) VALUES (%d, %d, %d)',
        $row[0]['id'] + 1,
        $process,
        $number
    ));
    $exponential->query(sprintf('UPDATE counter SET total = %d WHERE id = 1', $row[0]['total'] + 1));
    $exponential->commit();
};

if ($task === 'save') {
    touch($database . '.ready-' . $process);
    while (!file_exists($database . '.go')) {
        usleep(1000);
    }

    $failed = 0;
    for ($i = 0; $i < (int)$saves; ++$i) {
        try {
            $save($i);
        } catch (Throwable $e) {
            ++$failed;
            fwrite(STDERR, $e->getMessage() . "\n");
            $exponential->rollback();
        }
    }
    echo json_encode(['failed' => $failed]);

    return;
}

// "bridge": both drivers in this one process, as with the LegacyBridge
$factory = new SqliteConnectionFactory(
    new ConnectionFactory(),
    new SqliteSettings()
);
$platform = $factory->createConnection(['url' => 'sqlite:///' . $database]);
$count = static function () use ($platform): int {
    return (int)$platform->fetchOne('SELECT COUNT(*) FROM saved');
};
$report = ['failed' => 0];

// one after the other
for ($i = 0; $i < (int)$saves; ++$i) {
    $save($i);
    $platform->beginTransaction();
    $platform->insert('saved', ['id' => 1 + (int)$platform->fetchOne('SELECT MAX(id) FROM saved'), 'process' => 99, 'number' => $i]);
    $platform->executeStatement('UPDATE counter SET total = total + 1');
    $platform->commit();
}
$report['in turn'] = $count();

// the Platform wants to write while Exponential has a transaction open
$exponential->begin();
$exponential->query('INSERT INTO saved (id, process, number) VALUES (5000, 1, 0)');
$start = microtime(true);
$platform->beginTransaction();
try {
    $platform->fetchOne('SELECT total FROM counter');
    $report['platform inside exponential'] = 'started';
} catch (LockWaitTimeoutException $e) {
    $report['platform inside exponential'] = $e->getMessage();
}
$platform->rollBack();
$report['platform waited'] = microtime(true) - $start;
$exponential->commit();

// Exponential wants to write while the Platform has a transaction open
$platform->beginTransaction();
$platform->insert('saved', ['id' => 6000, 'process' => 99, 'number' => 0]);
$start = microtime(true);
try {
    $save(0);
    $report['exponential inside platform'] = 'saved';
} catch (Throwable $e) {
    $report['exponential inside platform'] = get_class($e);
    $exponential->rollback();
}
$report['exponential waited'] = microtime(true) - $start;
$platform->commit();

// a Platform transaction that has not done anything yet holds up nobody
$platform->beginTransaction();
$save(2);
$report['exponential beside platform'] = $platform->fetchOne('SELECT COUNT(*) FROM saved') - $report['in turn'] - 2;
$platform->rollBack();

$report['kept'] = $count() - $report['in turn'];
$save(1);
$report['afterwards'] = $count() - $report['in turn'] - $report['kept'];
echo json_encode($report);
