<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Throwable;

use function array_change_key_case;
use function array_chunk;
use function array_column;
use function array_map;
use function array_slice;
use function count;
use function in_array;
use function json_encode;
use function sprintf;
use function time;

use const CASE_LOWER;
use const JSON_INVALID_UTF8_SUBSTITUTE;
use const JSON_THROW_ON_ERROR;
use const JSON_UNESCAPED_SLASHES;
use const JSON_UNESCAPED_UNICODE;

/**
 * Keeps the published version of a layout which is about to be replaced, in the same way as Exponential does it.
 *
 * Nothing is kept if the version of the extension does not have the table for it. Exponential decides how many versions
 * are kept. As long as it did not tell the number, no version is removed here: it does so when a layout is published there.
 *
 * @internal
 */
final class LayoutVersions
{
    private const string TABLE = 'explayouts_layout_version';

    private const int MAX_IDS = 500;

    private LoggerInterface $logger;

    /**
     * Identifiers of layouts whose oldest versions are to be removed, with the time at which the layout was created.
     *
     * An identifier which consists of digits only is a number as the key of an array.
     *
     * @var array<int|string, int>
     */
    private array $changedLayouts = [];

    public function __construct(
        private Connection $connection,
        private Gateway $gateway,
        ?LoggerInterface $logger = null,
    ) {
        $this->logger = $logger ?? new NullLogger();
    }

    /**
     * Keeps the published layout as it is now. Has to be called in the transaction which replaces it: if the version
     * cannot be stored, the layout is not published.
     */
    public function keep(int $publishedLayoutId): void
    {
        $layoutRow = $this->fetchRows('explayouts_layout', 'id', [$publishedLayoutId])[0] ?? null;
        if ($layoutRow === null || !$this->gateway->hasLayoutVersions()) {
            return;
        }

        $identifier = (string) $layoutRow['identifier'];
        if ($this->getLimit() === 0) {
            $this->changedLayouts[$identifier] = (int) $layoutRow['created'];

            return;
        }

        $data = json_encode(
            $this->createDocument($layoutRow),
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR,
        );

        $version = 1 + (int) $this->connection->fetchOne(
            'SELECT MAX(version) FROM ' . self::TABLE . ' WHERE layout_identifier = ?',
            [$identifier],
        );

        $this->connection->insert(
            self::TABLE,
            [
                'layout_identifier' => $identifier,
                'layout_created' => (int) $layoutRow['created'],
                'version' => $version,
                'layout_id' => $publishedLayoutId,
                'name' => (string) $layoutRow['name'],
                'published' => (int) $layoutRow['modified'],
                'archived' => time(),
                'data' => $data,
            ],
        );

        // MySQL can shorten a value which is too long without an error
        $storedData = $this->connection->fetchOne(
            'SELECT data FROM ' . self::TABLE . ' WHERE layout_identifier = ? AND version = ?',
            [$identifier, $version],
        );

        if ($storedData !== $data) {
            throw ReadOnlyStorageException::cannotStore('the database cannot hold the version which would be replaced');
        }

        $this->changedLayouts[$identifier] = (int) $layoutRow['created'];
    }

    /**
     * Removes the oldest versions of the layouts which were published here, if there are too many of them. Has to be
     * called after the layouts are published for good. A failure is only logged, as the next publish does it too.
     */
    public function removeOldest(): void
    {
        if (count($this->changedLayouts) === 0 || $this->connection->isTransactionActive()) {
            return;
        }

        $changedLayouts = $this->changedLayouts;
        $this->changedLayouts = [];

        try {
            $limit = $this->getLimit();
            if ($limit === null) {
                return;
            }

            foreach ($changedLayouts as $identifier => $created) {
                foreach (array_slice($this->gateway->loadLayoutVersions((string) $identifier, $created), $limit) as $versionRow) {
                    $this->connection->delete(self::TABLE, ['id' => (int) $versionRow['id']]);
                }
            }
        } catch (Throwable $t) {
            $this->logger->error(sprintf('The oldest versions of a layout could not be removed: %s', $t->getMessage()), ['exception' => $t]);
        }
    }

    /**
     * Returns how many versions of a layout Exponential keeps, or null if it did not tell.
     */
    private function getLimit(): ?int
    {
        $limit = $this->gateway->loadSharedSettings()['keep_versions'] ?? null;

        return $limit !== null && (int) $limit >= 0 ? (int) $limit : null;
    }

    /**
     * Returns the rows of the layout with all of their columns, so nothing is lost which this version does not know.
     *
     * @param array<string, string|null> $layoutRow
     *
     * @return array<string, mixed>
     */
    private function createDocument(array $layoutRow): array
    {
        $document = ['format' => LayoutVersionRows::FORMAT, 'layout' => $layoutRow];
        $ids = ['layout' => [(int) $layoutRow['id']]];

        foreach (LayoutVersionRows::PARTS as $part => [$table, $column, $parentPart]) {
            $document[$part] = [];

            if ($part !== 'block_translations' || $this->gateway->hasBlockTranslations()) {
                foreach ($this->fetchRows($table, $column, $ids[$parentPart] ?? []) as $row) {
                    if (!in_array($part, ['zones', 'blocks'], true) || $row['status'] === $layoutRow['status']) {
                        $document[$part][] = $row;
                    }
                }
            }

            $ids[$part] = array_map('intval', array_column($document[$part], 'id'));
        }

        return $document;
    }

    /**
     * @param int[] $values
     *
     * @return array<int, array<string, string|null>>
     */
    private function fetchRows(string $table, string $column, array $values): array
    {
        $rows = [];
        foreach (array_chunk($values, self::MAX_IDS) as $chunk) {
            $chunkRows = $this->connection->executeQuery(
                sprintf('SELECT * FROM %s WHERE %s IN (?) ORDER BY id ASC', $table, $column),
                [$chunk],
                [ArrayParameterType::INTEGER],
            )->fetchAllAssociative();

            foreach ($chunkRows as $row) {
                $rows[] = array_map(
                    static fn ($value): ?string => $value !== null ? (string) $value : null,
                    array_change_key_case($row, CASE_LOWER),
                );
            }
        }

        return $rows;
    }
}
