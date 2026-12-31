<?php

/**
 * Creates an administrator for a test run in a new installation, through the
 * Platform repository.
 *
 *   php tests/NewInstallation/create_administrator.php
 *
 * Login and password are random and made here for this run. In GitHub Actions
 * they are masked in the log and handed to the next steps as TEST_ADMIN_LOGIN
 * and TEST_ADMIN_PASSWORD. The user is placed in the group "Administrator
 * users" (content id 12, or TEST_ADMIN_GROUP). Prints PASS or FAIL and exits
 * 0 or 1.
 */

declare(strict_types=1);

use App\Kernel;
use Ibexa\Contracts\Core\Repository\Repository;
use Symfony\Component\Dotenv\Dotenv;

$root = dirname(__DIR__, 2);
require $root . '/vendor/autoload.php';
(new Dotenv())->bootEnv($root . '/.env');

$login = 'check' . bin2hex(random_bytes(4));
$password = randomCredential();
$group = (int) (getenv('TEST_ADMIN_GROUP') ?: 12);
$environmentFile = (string) getenv('GITHUB_ENV');
if ($environmentFile === '') {
    fwrite(STDERR, "GITHUB_ENV must name the file for the values of the next steps\n");
    exit(2);
}
echo "::add-mask::{$password}\n";
file_put_contents($environmentFile, "TEST_ADMIN_LOGIN={$login}\nTEST_ADMIN_PASSWORD={$password}\n", FILE_APPEND);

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

/** A random value with the kinds of characters the password rules of the Platform ask for. */
function randomCredential(): string
{
    return implode('-', [chr(random_int(65, 90)), chr(random_int(97, 122)), random_int(0, 9), bin2hex(random_bytes(16))]);
}
