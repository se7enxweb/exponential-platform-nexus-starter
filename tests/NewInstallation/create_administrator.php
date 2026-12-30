<?php

/**
 * Creates an administrator for a test run in a new installation, through the
 * Platform repository.
 *
 *   TEST_ADMIN_LOGIN=... TEST_ADMIN_PASSWORD=... php tests/NewInstallation/create_administrator.php
 *
 * Login and password come from the environment only and are never printed. The
 * user is placed in the group "Administrator users" (content id 12, or
 * TEST_ADMIN_GROUP). Prints PASS or FAIL and exits 0 or 1.
 */

declare(strict_types=1);

use App\Kernel;
use Ibexa\Contracts\Core\Repository\Repository;
use Symfony\Component\Dotenv\Dotenv;

$root = dirname(__DIR__, 2);
require $root . '/vendor/autoload.php';
(new Dotenv())->bootEnv($root . '/.env');

$login = (string) getenv('TEST_ADMIN_LOGIN');
$password = (string) getenv('TEST_ADMIN_PASSWORD');
$group = (int) (getenv('TEST_ADMIN_GROUP') ?: 12);
if ($login === '' || $password === '') {
    fwrite(STDERR, "TEST_ADMIN_LOGIN and TEST_ADMIN_PASSWORD must be set\n");
    exit(2);
}

$kernel = new Kernel((string) $_SERVER['APP_ENV'], false);
$kernel->boot();
/** @var Repository $repository */
$repository = $kernel->getContainer()->get('ezpublish.api.repository');

try {
    $id = $repository->sudo(static function (Repository $repository) use ($login, $password, $group): int {
        $users = $repository->getUserService();
        $struct = $users->newUserCreateStruct($login, $login . '@example.com', $password, 'eng-GB');
        $struct->setField('first_name', 'Test');
        $struct->setField('last_name', 'Administrator');

        return $users->createUser($struct, [$users->loadUserGroup($group)])->getUserId();
    });
} catch (Throwable $e) {
    echo 'FAIL: ', $e::class, ': ', str_replace($password, '***', $e->getMessage()), "\n";
    exit(1);
}

echo "PASS: administrator created (content $id, group $group)\n";
