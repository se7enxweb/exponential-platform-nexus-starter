<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

use Ibexa\Tests\DoctrineMigrations\Integration\TestKernel;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Console\Input\ArrayInput;

/*
 * Runs one command of the test site in a process of its own: console.php <project directory> <migrations> <input>,
 * the last two as JSON.
 */
require dirname(__DIR__, 2) . '/vendor/autoload.php';

/** @var list<class-string> $migrations */
$migrations = json_decode($argv[2], true);
/** @var array<string, mixed> $parameters */
$parameters = json_decode($argv[3], true);

$input = new ArrayInput($parameters);
$input->setInteractive(false);

(new Application(new TestKernel($migrations, $argv[1])))->run($input);
