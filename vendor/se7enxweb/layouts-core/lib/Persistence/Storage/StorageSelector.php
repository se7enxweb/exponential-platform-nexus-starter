<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Storage;

use Doctrine\DBAL\Exception;
use Netgen\Layouts\Persistence\Exponential\Gateway;
use Psr\Log\LoggerInterface;

use function sprintf;

/**
 * Decides which tables hold the layouts of the site.
 *
 * The configured storage is used, unless it is configured as "auto".
 *
 * Platform tables which hold a layout always win. The Exponential Layouts tables are used only if there is
 * no layout in platform tables (or no platform tables at all) and Exponential has at least one layout made
 * for the site.
 *
 * The answer is worked out on the first use of layouts in a request, with a single one row query on a site
 * which has its layouts in platform tables. It is kept for the request, and nothing is asked if the storage is configured.
 *
 * If the database does not answer, platform tables are used, as on a site without Exponential.
 */
final class StorageSelector
{
    public const string STORAGE_AUTO = 'auto';

    public const string STORAGE_EXPONENTIAL = 'exponential';

    public const string STORAGE_PLATFORM = 'platform';

    private ?bool $useExponential = null;

    private bool $isUncertain = false;

    public function __construct(
        private Gateway $gateway,
        private string $storage = self::STORAGE_AUTO,
        private ?LoggerInterface $logger = null,
    ) {}

    public function useExponential(): bool
    {
        if ($this->storage !== self::STORAGE_AUTO) {
            return $this->storage === self::STORAGE_EXPONENTIAL;
        }

        return $this->useExponential ??= $this->hasOnlyExponentialLayouts();
    }

    /**
     * Returns if platform tables are used only because the database did not answer.
     */
    public function isUncertain(): bool
    {
        return $this->isUncertain;
    }

    /**
     * Forgets the answer, so a process which serves many requests works it out again for the next one.
     */
    public function reset(): void
    {
        $this->useExponential = null;
        $this->isUncertain = false;
        $this->gateway->reset();
    }

    private function hasOnlyExponentialLayouts(): bool
    {
        try {
            return !$this->gateway->hasPlatformLayouts() && $this->gateway->hasSiteLayouts();
        } catch (Exception $e) {
            $this->isUncertain = true;
            $this->logger?->error(
                sprintf('The tables which hold the layouts could not be found out, so those of the platform are used: %s', $e->getMessage()),
                ['exception' => $e],
            );

            return false;
        }
    }
}
