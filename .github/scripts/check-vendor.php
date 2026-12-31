<?php

/**
 * Compares composer.lock with the packages in vendor/, which this repository keeps in its tree.
 *
 * Every package must have the same name, version and reference in composer.lock, vendor/composer/installed.json and
 * vendor/composer/installed.php. Development packages are compared when vendor/ was installed with them.
 *
 *   php .github/scripts/check-vendor.php
 */

$root = dirname(__DIR__, 2);
$read = static function (string $file) use ($root): array {
    $data = json_decode((string) file_get_contents($root . '/' . $file), true);
    if (!is_array($data)) {
        fwrite(STDERR, "$file cannot be read.\n");
        exit(2);
    }

    return $data;
};
$list = static function (array $packages): array {
    $list = [];
    foreach ($packages as $package) {
        $reference = $package['dist']['reference'] ?? $package['source']['reference'] ?? '';
        $list[strtolower($package['name'])] = ltrim($package['version'], 'v') . ' ' . $reference;
    }

    return $list;
};

$lock = $read('composer.lock');
$installed = $read('vendor/composer/installed.json');
$dev = (bool) ($installed['dev'] ?? false);
$locked = $list(array_merge($lock['packages'], $dev ? $lock['packages-dev'] : []));

$runtime = [];
$php = require $root . '/vendor/composer/installed.php';
foreach ($php['versions'] as $name => $package) {
    // Names without a version are only replaced or provided by another package.
    if ($name !== $php['root']['name'] && isset($package['pretty_version'])) {
        $runtime[$name] = ltrim($package['pretty_version'], 'v') . ' ' . ($package['reference'] ?? '');
    }
}

$errors = 0;
foreach (['installed.json' => $list($installed['packages']), 'installed.php' => $runtime] as $file => $present) {
    foreach (array_keys($locked + $present) as $name) {
        if (($locked[$name] ?? null) !== ($present[$name] ?? null)) {
            echo "$name: composer.lock ", $locked[$name] ?? 'does not have it', ", vendor/composer/$file ", $present[$name] ?? 'does not have it', "\n";
            ++$errors;
        }
    }
}

if ($errors > 0) {
    echo "\nvendor/ is not what composer.lock says. Run composer install and commit vendor/ together with composer.lock.\n";
    exit(1);
}
echo count($locked), ' packages', $dev ? ', development packages included' : '', ": vendor/ is what composer.lock says.\n";
