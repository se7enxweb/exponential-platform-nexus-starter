<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use Doctrine\DBAL\Connection;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;

use function is_array;
use function json_decode;
use function json_encode;
use function mb_strlen;
use function mb_substr;
use function random_int;
use function sprintf;
use function time;

use const JSON_THROW_ON_ERROR;

/**
 * Keeps the drafts of mappings, which Exponential does not have, in the site data. Every draft has an entry of its own.
 *
 * A draft has the values which the row of the mapping has in Exponential, the rows of its targets and conditions, and
 * the state in which the mapping was when the draft was made. The state is missing if the mapping is a new one.
 *
 * @internal
 */
final class RuleDraftStorage
{
    private const string NAME_PREFIX = 'explayouts_rule_draft_';

    /**
     * Drafts which nobody changes for 30 days are deleted.
     */
    private const int LIFETIME = 2592000;

    /**
     * Temporary IDs, up to the highest one which fits into a UUID, are far above those which the database gives.
     */
    private const int FIRST_TEMPORARY_ID = 2 ** 40;

    private const int LAST_TEMPORARY_ID = 2 ** 48 - 1;

    public function __construct(
        private Connection $connection,
        private Gateway $gateway,
    ) {}

    /**
     * Returns an ID for something which does not have one before the mapping is published.
     */
    public function createTemporaryId(): int
    {
        return random_int(self::FIRST_TEMPORARY_ID, self::LAST_TEMPORARY_ID);
    }

    public static function isTemporaryId(int $id): bool
    {
        return $id >= self::FIRST_TEMPORARY_ID;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function load(int $ruleId): ?array
    {
        return $this->loadAll()[$ruleId] ?? null;
    }

    /**
     * @return array<int, array<string, mixed>> Drafts by the ID of the mapping
     */
    public function loadAll(): array
    {
        $drafts = [];
        foreach ($this->gateway->loadSiteData(self::NAME_PREFIX) as $name => $value) {
            $draft = json_decode($value, true);
            if (is_array($draft)) {
                $drafts[(int) mb_substr($name, mb_strlen(self::NAME_PREFIX))] = $draft + ['targets' => [], 'conditions' => [], 'state' => null, 'modified' => 0];
            }
        }

        return $drafts;
    }

    /**
     * @param array<string, mixed> $draft
     */
    public function save(int $ruleId, array $draft): void
    {
        foreach ($this->loadAll() as $otherId => $otherDraft) {
            if ($otherId === $ruleId || $otherDraft['modified'] < time() - self::LIFETIME) {
                $this->delete($otherId);
            }
        }

        $draft['modified'] = time();
        $value = json_encode($draft, JSON_THROW_ON_ERROR);
        $name = self::NAME_PREFIX . $ruleId;
        $this->connection->insert('ezsite_data', ['name' => $name, 'value' => $value]);
        $this->gateway->reset();

        // MySQL can shorten a value which is too long without an error. Drafts of other mappings can begin with the same
        // name, such as those of 5 and 51.
        if (($this->gateway->loadSiteData($name)[$name] ?? null) !== $value) {
            throw ReadOnlyStorageException::cannotStore(sprintf('the database cannot hold the draft of mapping %d', $ruleId));
        }
    }

    public function delete(int $ruleId): void
    {
        $this->connection->delete('ezsite_data', ['name' => self::NAME_PREFIX . $ruleId]);
        $this->gateway->reset();
    }

    /**
     * Holds back others who want to change the same draft until the end of the transaction.
     */
    public function lock(int $ruleId): void
    {
        $this->connection->executeStatement('UPDATE ezsite_data SET name = name WHERE name = ?', [self::NAME_PREFIX . $ruleId]);
        $this->gateway->reset();
    }
}
