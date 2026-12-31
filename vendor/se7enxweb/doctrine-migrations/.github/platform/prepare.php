<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 or later
 *
 * Lets a checkout of a platform package use the packages that lie beside it.
 *
 *     php prepare.php <directory> <version> <directory of a package>[:<its version>]...
 *     php prepare.php --check <directory> <name of a package>...
 *
 * The second form reads the lock file and fails if one of the packages comes from anywhere else than a directory.
 */
declare(strict_types=1);

/** Tools for the code style and the static analysis are not needed to run the tests. */
const TOOLS = '{^(phpstan/|(ibexa|se7enxweb)/(code-style|phpstan|rector)$)}';

/** @return array<string, mixed> */
function readJson(string $file): array
{
    return json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
}

/** The bundle under test and the packages that replace it, or are replaced by it. */
const ONLY_LOCAL = ['se7enxweb/doctrine-migrations', 'ibexa/doctrine-migrations', 'se7enxweb/messenger', 'ibexa/messenger'];

$arguments = array_slice($argv, 1);

if ($arguments[0] === '--check') {
    $lock = readJson($arguments[1] . '/composer.lock');
    $wrong = [];
    $found = [];
    foreach (array_merge($lock['packages'], $lock['packages-dev']) as $package) {
        $local = ($package['dist']['type'] ?? '') === 'path';
        if ($local || preg_match('{^(ibexa|se7enxweb)/}', $package['name']) === 1) {
            echo $package['name'], ' ', $package['version'], $local ? ' (from a directory)' : '', "\n";
        }
        if ($local) {
            $found[] = $package['name'];
        } elseif (in_array($package['name'], ONLY_LOCAL, true)) {
            $wrong[] = $package['name'];
        }
    }
    $missing = array_diff(array_slice($arguments, 2), $found);
    if ($wrong !== [] || $missing !== []) {
        echo 'Not from a directory: ', implode(', ', array_merge($wrong, $missing)), "\n";
        exit(1);
    }
    exit(0);
}

[$directory, $version] = $arguments;
$composer = readJson($directory . '/composer.json');
$repositories = [];
$names = [];

foreach (array_slice($arguments, 2) as $argument) {
    [$path, $packageVersion] = explode(':', $argument) + [1 => $version];
    $package = readJson($path . '/composer.json');
    $names[$package['name']] = $packageVersion;
    foreach (['require', 'require-dev'] as $section) {
        foreach (array_keys(($package['replace'] ?? []) + [$package['name'] => '']) as $name) {
            unset($composer[$section][$name]);
        }
    }
    $repositories[] = [
        'type' => 'path',
        'url' => realpath($path),
        'options' => ['symlink' => false, 'versions' => [$package['name'] => $packageVersion]],
    ];
}

foreach (array_keys($composer['require-dev'] ?? []) as $name) {
    if (preg_match(TOOLS, $name) === 1) {
        unset($composer['require-dev'][$name]);
    }
}

$composer['require'] += $names;
$repositories[] = ['type' => 'composer', 'url' => 'https://repo.packagist.org', 'exclude' => ONLY_LOCAL];
$repositories[] = ['packagist.org' => false];
$composer['repositories'] = $repositories;
$composer['minimum-stability'] = 'dev';
$composer['prefer-stable'] = true;
$composer['config']['allow-plugins'] = ['*' => false];
$composer['config']['audit'] = ['block-insecure' => false];

file_put_contents(
    $directory . '/composer.json',
    json_encode($composer, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)
);
