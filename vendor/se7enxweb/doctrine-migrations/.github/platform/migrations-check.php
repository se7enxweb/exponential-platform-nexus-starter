<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 or later
 *
 * Runs the commands with all migrations of core and user on an empty database, which it deletes several times.
 *
 *     DATABASE_URL=... php migrations-check.php <checkout of user, with its packages>
 */
declare(strict_types=1);

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Config\Loader\LoaderInterface;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\DependencyInjection\ContainerBuilder;

ini_set('display_errors', 'stderr');
$user = (string)realpath($argv[1]);
require $user . '/vendor/autoload.php';

$work = sys_get_temp_dir() . '/migrations-check-' . getmypid();
mkdir($work . '/project', 0777, true);
define('CHECK_WORK', $work);
define('CHECK_USER', $user);

// The test kernel of user, with a directory for the migrations of the project as every site has it
$kernel = str_replace(
    ['final class IbexaTestKernel', 'class IbexaTestKernel', '__DIR__'],
    ['class CheckedKernel', 'class CheckedKernel', var_export($user . '/tests/integration', true)],
    (string)file_get_contents($user . '/tests/integration/IbexaTestKernel.php')
);
file_put_contents($work . '/CheckedKernel.php', $kernel);
require $work . '/CheckedKernel.php';

final class CheckKernel extends Ibexa\Tests\Integration\User\CheckedKernel
{
    /** Every build of the container gets a directory of its own */
    public static int $build = 0;

    public function registerContainerConfiguration(LoaderInterface $loader): void
    {
        parent::registerContainerConfiguration($loader);
        $loader->load(static function (ContainerBuilder $container): void {
            $container->loadFromExtension('doctrine_migrations', [
                'migrations_paths' => ['App\Migrations' => CHECK_WORK . '/project'],
            ]);
        });
    }

    public function getProjectDir(): string
    {
        return CHECK_USER;
    }

    public function getCacheDir(): string
    {
        return CHECK_WORK . '/cache-' . self::$build;
    }

    public function getLogDir(): string
    {
        return CHECK_WORK . '/log';
    }
}

$_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = getenv('DATABASE_URL');
$failed = 0;

function report(string $name, bool $passed, string $text = ''): void
{
    global $failed;
    $failed += $passed ? 0 : 1;
    echo $passed ? 'PASS ' : 'FAIL ', $name, $text === '' ? '' : ': ' . $text, "\n";
}

/** @return array{int, string} */
function command(string $name, array $input = []): array
{
    $kernel = new CheckKernel('test', true);
    $kernel->boot();
    $application = new Application($kernel);
    $application->setAutoExit(false);
    $arguments = new ArrayInput(['command' => 'ibexa:doctrine:migrations:' . $name] + $input);
    $arguments->setInteractive(false);
    $output = new BufferedOutput();
    $code = $application->run($arguments, $output);
    $kernel->shutdown();

    return [$code, (string)preg_replace('/\s+/', ' ', $output->fetch())];
}

function connection(): Connection
{
    $kernel = new CheckKernel('test', true);
    $kernel->boot();

    return $kernel->getContainer()->get('test.service_container')->get('doctrine.dbal.default_connection');
}

function schemaManager(Connection $connection)
{
    return method_exists($connection, 'createSchemaManager') ? $connection->createSchemaManager() : $connection->getSchemaManager();
}

function platform(AbstractPlatform $platform): string
{
    foreach (['Postgre' => 'postgresql', 'MySQL' => 'mysql', 'MariaDb' => 'mysql', 'MariaDB' => 'mysql'] as $part => $name) {
        foreach ([get_class($platform)] + class_parents($platform) as $class) {
            if (strpos($class, $part) !== false) {
                return $name;
            }
        }
    }

    return 'sqlite';
}

function emptyDatabase(): void
{
    $connection = connection();
    switch (platform($connection->getDatabasePlatform())) {
        case 'postgresql':
            $connection->executeStatement('DROP SCHEMA public CASCADE');
            $connection->executeStatement('CREATE SCHEMA public');
            break;
        case 'mysql':
            $name = $connection->getDatabase();
            $connection->executeStatement("DROP DATABASE $name");
            $connection->executeStatement("CREATE DATABASE $name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_520_ci");
            break;
        default:
            $path = (string)$connection->getParams()['path'];
            foreach (['', '-journal', '-wal', '-shm'] as $suffix) {
                if (is_file($path . $suffix)) {
                    unlink($path . $suffix);
                }
            }
    }
    $connection->close();
}

function runFile(string $file): void
{
    $sql = (string)file_get_contents($file);
    $connection = connection();
    $pdo = method_exists($connection, 'getNativeConnection')
        ? $connection->getNativeConnection()
        : $connection->getWrappedConnection();
    if (platform($connection->getDatabasePlatform()) === 'mysql') {
        $statement = $pdo->query($sql);
        while ($statement->nextRowset()) {
        }
    } else {
        $pdo->exec($sql);
    }
    $connection->close();
}

/** @return list<string> */
function versionsIn(string $file): array
{
    preg_match_all('/^-- Version (\S+)$/m', (string)file_get_contents($file), $found);

    return $found[1];
}

/** @return list<string> */
function order(): array
{
    preg_match_all('/([\w\\\\]+Migration)\b/', command('versions')[1], $found);

    return $found[1];
}

/** @return array<string, array{list<string>, list<string>, int}> columns, indexes and number of rows of every table */
function state(): array
{
    $connection = connection();
    $state = [];
    foreach (schemaManager($connection)->listTables() as $table) {
        $name = trim($table->getName(), '"`');
        if (strpos($name, 'migration_versions') !== false) {
            continue;
        }
        $columns = [];
        foreach ($table->getColumns() as $column) {
            $columns[] = implode(' ', [
                $column->getName(), get_class($column->getType()), (int)$column->getNotnull(),
                (string)$column->getLength(), json_encode($column->getDefault()),
            ]);
        }
        $indexes = [];
        foreach ($table->getIndexes() as $index) {
            $indexes[] = $index->getName() . ' (' . implode(',', $index->getColumns()) . ')' . ($index->isUnique() ? ' unique' : '');
        }
        foreach ($table->getForeignKeys() as $key) {
            $indexes[] = $key->getName() . ' -> ' . $key->getForeignTableName() . ' (' . implode(',', $key->getLocalColumns()) . ')';
        }
        sort($columns);
        sort($indexes);
        $state[$name] = [$columns, $indexes, (int)$connection->fetchOne('SELECT COUNT(*) FROM ' . $name)];
    }
    $connection->close();
    ksort($state);

    return $state;
}

/** @return list<string> */
function differences(array $expected, array $actual): array
{
    $lines = [];
    foreach (array_keys($expected + $actual) as $table) {
        if (!isset($expected[$table], $actual[$table])) {
            $lines[] = $table . ': only with ' . (isset($expected[$table]) ? 'migrate' : 'the file');
            continue;
        }
        foreach (['columns', 'indexes and keys'] as $part => $name) {
            foreach ([['migrate', $expected, $actual], ['the file', $actual, $expected]] as [$where, $one, $other]) {
                foreach (array_diff($one[$table][$part], $other[$table][$part]) as $only) {
                    $lines[] = "$table, $name, only with $where: $only";
                }
            }
        }
        if ($expected[$table][2] !== $actual[$table][2]) {
            $lines[] = "$table, rows: {$expected[$table][2]} with migrate, {$actual[$table][2]} with the file";
        }
    }

    return $lines;
}

emptyDatabase();
[$code, $text] = command('up-to-date');
report('up-to-date on an empty database exits with 1', $code === 1, substr($text, 0, 120));
$order = order();
report('versions names the migrations', $order !== [], (string)count($order));

[$code, $text] = command('migrate');
report('migrate', $code === 0, substr($text, -300));
$expected = state();
echo '     ', count($expected), " tables\n";
report('up-to-date afterwards', command('up-to-date')[0] === 0);
[$code, $text] = command('migrate');
report('a second migrate finds nothing to do', $code === 0 && strpos($text, 'Already at the latest version') !== false);

[$code, $text] = command('diff', ['--allow-empty-diff' => true]);
$generated = '';
foreach (glob(CHECK_WORK . '/project/*.php') as $file) {
    $generated .= file_get_contents($file);
}
report('diff leaves the record tables alone', $code === 0 && strpos($generated, 'migration_versions') === false, substr($text, 0, 400));
foreach (preg_grep('/addSql/', explode("\n", $generated)) as $line) {
    echo '     diff:', preg_replace('/\s+/', ' ', $line), "\n";
}

$same = true;
for ($build = 0; $build < 20; ++$build) {
    ++CheckKernel::$build;
    $same = $same && order() === $order;
}
report('the order is the same after 20 new builds of the container', $same);
echo '     ', implode("\n     ", $order), "\n";

// One file for each migration, as somebody does who has to run all statements by hand
emptyDatabase();
$file = CHECK_WORK . '/migration.sql';
$written = 0;
try {
    foreach ($order as $version) {
        if (is_file($file)) {
            unlink($file);
        }
        [$code, $text] = command('migrate', ['version' => $version, '--dry-run' => true, '--write-sql' => $file]);
        if ($code !== 0) {
            throw new RuntimeException($version . ': ' . substr($text, -500));
        }
        if (is_file($file) && versionsIn($file) !== []) {
            runFile($file);
            ++$written;
        }
        [$code, $text] = command('version', ['version' => $version, '--add' => true]);
        if ($code !== 0) {
            throw new RuntimeException($version . ': ' . substr($text, -500));
        }
    }
    $lines = differences($expected, state());
    report('one file for each migration gives the same database as migrate', $lines === [], $written . ' files');
    echo $lines === [] ? '' : '     ' . implode("\n     ", $lines) . "\n";
} catch (Throwable $exception) {
    report('one file for each migration', false, substr($exception->getMessage(), 0, 900));
}

// One file for all migrations. On an empty database it cannot hold what depends on an earlier migration of the run,
// so the differences are shown, and not counted as a failure.
emptyDatabase();
[$code, $text] = command('migrate', ['--dry-run' => true, '--write-sql' => $file]);
report('one file for all migrations', $code === 0 && is_file($file), $code === 0 ? '' : substr($text, -500));
try {
    runFile($file);
    $names = versionsIn($file);
    foreach ($names as $version) {
        command('version', ['version' => $version, '--add' => true]);
    }
    [$code, $text] = command('migrate');
    report('the file runs, and migrate after it', $code === 0, count($names) . ' migrations in the file');
    echo '     in the file: ', implode("\n     in the file: ", $names), "\n";
    foreach (differences($expected, state()) as $line) {
        echo '     difference: ', $line, "\n";
    }
} catch (Throwable $exception) {
    report('the file runs, and migrate after it', false, substr($exception->getMessage(), 0, 900));
}

exit($failed === 0 ? 0 : 1);
