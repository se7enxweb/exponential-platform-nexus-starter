<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Doctrine\DBAL\Connection;

use function json_encode;
use function time;

use const JSON_THROW_ON_ERROR;

/**
 * Tells the servers of Exponential that a layout was published here.
 *
 * Exponential keeps the layouts of its pages in caches of its own, and starts what follows a publish in the process
 * which publishes. The extension "explayouts" therefore looks for two kinds of rows in a table of the kernel: a change,
 * after which every server clears its caches, and a job, with which one of the servers does what follows a publish.
 * The rows are written in the transaction which publishes the layout.
 *
 * Versions of the extension which do not look for the rows are recognized by a missing entry in the site data, which
 * the extension creates.
 *
 * @internal
 */
final class ChangeNotifier
{
    private const string READER = 'explayouts_server_sync';

    private const string ACTION_CHANGE = 'explayouts_change';

    private const string ACTION_ONCE = 'explayouts_once';

    /**
     * Exponential does a job within seconds of the next request which it serves.
     */
    private const int JOB_TIMEOUT = 900;

    private bool $changed = false;

    public function __construct(
        private Connection $connection,
        private Gateway $gateway,
    ) {}

    /**
     * Returns if Exponential looks for changes which are made here.
     */
    public function isRead(): bool
    {
        return $this->gateway->hasSiteData(self::READER);
    }

    /**
     * Returns if Exponential did what follows the publishing of layouts until now.
     */
    public function isUpToDate(): bool
    {
        return !$this->gateway->hasPendingAction(self::ACTION_ONCE, time() - self::JOB_TIMEOUT);
    }

    /**
     * Tells that other pages can have another layout now.
     */
    public function rulesChanged(): void
    {
        if (!$this->isRead()) {
            return;
        }

        $this->insertChange();
        $this->changed = true;
    }

    public function layoutPublished(string $identifier): void
    {
        if (!$this->isRead()) {
            return;
        }

        $this->insertChange();
        $this->connection->insert(
            'ezpending_actions',
            [
                'action' => self::ACTION_ONCE,
                'created' => time(),
                'param' => json_encode(['identifier' => $identifier], JSON_THROW_ON_ERROR),
            ],
        );

        $this->changed = true;
    }

    /**
     * Returns if there was a change since the last call.
     */
    public function takeChange(): bool
    {
        $changed = $this->changed;
        $this->changed = false;

        return $changed;
    }

    private function insertChange(): void
    {
        $this->connection->insert('ezpending_actions', ['action' => self::ACTION_CHANGE, 'created' => time(), 'param' => '']);
    }
}
