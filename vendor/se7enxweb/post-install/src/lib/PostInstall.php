<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\PostInstall;

use Composer\Composer;
use Composer\EventDispatcher\EventSubscriberInterface;
use Composer\IO\IOInterface;
use Composer\Package\PackageInterface;
use Composer\Plugin\PluginInterface;
use Composer\Script\Event;
use Composer\Script\ScriptEvents;

class PostInstall implements PluginInterface, EventSubscriberInterface
{
    /**
     * Runs before the project's own scripts (asset builds, TypeScript configuration),
     * which look for packages under vendor/ibexa.
     */
    private const PRIORITY = 1000;

    /**
     * A Composer package name, vendor/name, as Composer itself validates it.
     */
    private const PACKAGE_NAME_PATTERN = '{^[a-z0-9]([_.-]?[a-z0-9]+)*/[a-z0-9](([_.]?|-{0,2})[a-z0-9]+)*$}iD';

    public function activate(
        Composer $composer,
        IOInterface $io
    ): void {
        $io->write('[Ibexa PostInstall tool] Activate', true, IOInterface::DEBUG);
    }

    public function deactivate(
        Composer $composer,
        IOInterface $io
    ): void {
        $io->write('[Ibexa PostInstall tool] Deactivate', true, IOInterface::DEBUG);
    }

    public function uninstall(
        Composer $composer,
        IOInterface $io
    ): void {
        $io->write('[Ibexa PostInstall tool] Uninstall', true, IOInterface::DEBUG);
    }

    /**
     * @return array<string, array{string, int}>
     */
    public static function getSubscribedEvents(): array
    {
        return [
            ScriptEvents::POST_INSTALL_CMD => ['linkReplacedIbexaPackages', self::PRIORITY],
            ScriptEvents::POST_UPDATE_CMD => ['linkReplacedIbexaPackages', self::PRIORITY],
        ];
    }

    /**
     * Packages published under another vendor name (for example se7enxweb/admin-ui, which
     * replaces ibexa/admin-ui) are installed in their own vendor directory. Front-end
     * tooling, such as the TypeScript configuration generator and Encore setups, only
     * looks under vendor/ibexa. For every replaced ibexa/* name that is not installed
     * itself, a relative link vendor/ibexa/<name> to the replacing package is created.
     */
    public function linkReplacedIbexaPackages(Event $event): void
    {
        $composer = $event->getComposer();
        $io = $event->getIO();
        $vendorDir = rtrim((string)$composer->getConfig()->get('vendor-dir'), '/\\');
        $installationManager = $composer->getInstallationManager();
        $packages = $composer->getRepositoryManager()->getLocalRepository()->getPackages();

        foreach ($packages as $package) {
            if (str_starts_with($package->getName(), 'ibexa/')) {
                continue;
            }

            $installPath = $installationManager->getInstallPath($package);
            if ($installPath === null || !is_dir($installPath)) {
                continue;
            }

            foreach (self::getReplacedIbexaPackageNames($package) as $replacedName) {
                $linkPath = $vendorDir . '/' . $replacedName;
                if (file_exists($linkPath) || is_link($linkPath)) {
                    continue;
                }

                if (!is_dir(dirname($linkPath)) && !mkdir(dirname($linkPath), 0777, true) && !is_dir(dirname($linkPath))) {
                    continue;
                }

                $target = $this->relativePath(dirname($linkPath), $installPath);
                if (@symlink($target, $linkPath)) {
                    $io->write(sprintf('[Ibexa PostInstall tool] Linked %s to %s', $replacedName, $package->getName()), true, IOInterface::VERBOSE);
                } else {
                    $io->writeError(sprintf('<warning>[Ibexa PostInstall tool] Could not link %s to %s</warning>', $replacedName, $package->getName()));
                }
            }
        }
    }

    /**
     * The ibexa/* names a package replaces, as strings.
     *
     * The replace map is keyed by package name, and PHP turns a numeric-string array key
     * into an integer, so the name is read from the link's target as a string. Anything
     * that is not a valid vendor/name package name is skipped, because the name becomes a
     * path under the vendor directory.
     *
     * @internal
     *
     * @return list<string>
     */
    public static function getReplacedIbexaPackageNames(PackageInterface $package): array
    {
        $names = [];
        foreach ($package->getReplaces() as $link) {
            // The key holds the same name, but PHP stores a numeric-string key as an integer.
            $replacedName = $link->getTarget();

            if (!str_starts_with($replacedName, 'ibexa/')) {
                continue;
            }

            if (preg_match(self::PACKAGE_NAME_PATTERN, $replacedName) !== 1) {
                continue;
            }

            $names[] = $replacedName;
        }

        return $names;
    }

    private function relativePath(
        string $fromDir,
        string $to
    ): string {
        $from = explode('/', trim(str_replace('\\', '/', (string)realpath($fromDir)), '/'));
        $target = explode('/', trim(str_replace('\\', '/', (string)realpath($to)), '/'));

        while ($from !== [] && $target !== [] && $from[0] === $target[0]) {
            array_shift($from);
            array_shift($target);
        }

        return str_repeat('../', count($from)) . implode('/', $target);
    }
}
