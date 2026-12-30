<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb;

use Ibexa\DoctrineSchema\MongoDb\Exception\OperationFailedException;
use InvalidArgumentException;

/**
 * New ids for documents, from the counters Exponential uses: collection "ezsequence", one document per counter with
 * the counter's name as _id and the last used id as "seq".
 *
 * Counters are raised outside of transactions, like the sequences of an SQL database: a transaction that is rolled
 * back leaves a gap, and two programs never get the same id.
 *
 * Each change of a counter waits until the replica set has stored it. So a transaction that needs many ids of one
 * counter takes them in blocks, which grow with the number of ids it has used. What is left of a block when the
 * transaction ends is a gap, too.
 */
final class IdGenerator
{
    private const COLLECTION = 'ezsequence';

    /** Counters whose name is not "<collection>.<field>" in Exponential */
    private const COUNTER_NAMES = [
        'ezurlalias_ml.id' => 'ezurlalias_ml',
        'ezkeyword.id' => 'ezkeyword',
        'ezpreferences.id' => 'ezpreferences',
    ];

    /** @var Connection */
    private $connection;

    /** @var array<string, int> the lowest value each counter is known to have */
    private $knownValues = [];

    /** @var int */
    private $largestBlock;

    /** @var array<string, array{next: int, last: int, size: int}> ids the active transaction may still use */
    private $blocks = [];

    /** @var int|null the transaction the blocks belong to */
    private $transactionNumber;

    /**
     * @param int $largestBlock the most ids a transaction takes from a counter at once; 1 takes each one by itself
     */
    public function __construct(
        Connection $connection,
        int $largestBlock = 100
    ) {
        if ($largestBlock < 1) {
            throw new InvalidArgumentException('A block has at least one id');
        }
        $this->connection = $connection;
        $this->largestBlock = $largestBlock;
    }

    public function next(
        string $collection,
        string $field = 'id'
    ): int {
        $number = $this->connection->getTransactionNumber();
        if ($number === null || $number !== $this->transactionNumber) {
            $this->blocks = [];
            $this->transactionNumber = $number;
        }
        if ($number === null) {
            return $this->reserve($collection, $field, 1)[0];
        }

        $counter = $this->getCounterName($collection, $field);
        $block = $this->blocks[$counter] ?? ['next' => 1, 'last' => 0, 'size' => 0];
        if ($block['next'] > $block['last']) {
            $size = min($this->largestBlock, max(1, $block['size'] * 2));
            $ids = $this->reserve($collection, $field, $size);
            $block = ['next' => $ids[0], 'last' => $ids[$size - 1], 'size' => $size];
        }
        $id = $block['next']++;
        $this->blocks[$counter] = $block;

        return $id;
    }

    /**
     * @return int[] free ids that follow each other
     */
    public function reserve(
        string $collection,
        string $field,
        int $number
    ): array {
        if ($number < 1) {
            throw new InvalidArgumentException('At least one id has to be reserved');
        }

        $counter = $this->getCounterName($collection, $field);
        // A later id is always a higher one
        $this->dropBlock($counter);
        if (!isset($this->knownValues[$counter])) {
            $this->raise($counter, $this->getHighestId($collection, $field));
        }

        $last = $this->increase($counter, $number);
        if ($last - $number < $this->knownValues[$counter]) {
            // Someone emptied or restored the database while this program was running
            $this->raise($counter, $this->getHighestId($collection, $field));
            $last = $this->increase($counter, $number);
        }
        $this->knownValues[$counter] = $last;

        return range($last - $number + 1, $last);
    }

    /**
     * Tells the counter about an id that was chosen elsewhere, so it is never given out again.
     */
    public function notice(
        string $collection,
        string $field,
        int $id
    ): void {
        $counter = $this->getCounterName($collection, $field);
        if (isset($this->blocks[$counter]) && $id >= $this->blocks[$counter]['next']) {
            $this->dropBlock($counter);
        }
        if ($id > ($this->knownValues[$counter] ?? PHP_INT_MIN)) {
            $this->raise($counter, max($id, $this->getHighestId($collection, $field)));
        }
    }

    public function getCounterName(
        string $collection,
        string $field = 'id'
    ): string {
        $name = $collection . '.' . $field;

        return self::COUNTER_NAMES[$name] ?? $name;
    }

    private function dropBlock(string $counter): void
    {
        if (isset($this->blocks[$counter])) {
            $this->blocks[$counter]['next'] = $this->blocks[$counter]['last'] + 1;
        }
    }

    private function increase(
        string $counter,
        int $number
    ): int {
        $result = $this->connection->runOutsideTransaction(
            [
                'findAndModify' => self::COLLECTION,
                'query' => ['_id' => $counter],
                'update' => ['$inc' => ['seq' => $number]],
                'upsert' => true,
                'new' => true,
                'writeConcern' => ['w' => 'majority'],
            ]
        );
        $value = $result[0]['value']['seq'] ?? null;
        if (!is_numeric($value)) {
            throw new OperationFailedException(sprintf('The counter "%s" gave no new id', $counter));
        }

        return (int)$value;
    }

    private function getHighestId(
        string $collection,
        string $field
    ): int {
        // Numbers only: text sorts above every number
        $rows = $this->connection->runOutsideTransaction(
            [
                'find' => $collection,
                'filter' => [$field => ['$type' => 'number']],
                'sort' => [$field => -1],
                'limit' => 1,
                'projection' => ['_id' => 0, $field => 1],
            ]
        );

        return (int)($rows[0][$field] ?? 0);
    }

    /**
     * A counter can be missing or too low after an import. $max only ever raises it, so two programs that do this at
     * the same time do not disturb each other.
     */
    private function raise(
        string $counter,
        int $value
    ): void {
        $command = [
            'update' => self::COLLECTION,
            'updates' => [
                ['q' => ['_id' => $counter], 'u' => ['$max' => ['seq' => $value]], 'upsert' => true],
            ],
            'writeConcern' => ['w' => 'majority'],
        ];
        $result = $this->connection->runOutsideTransaction($command);
        if (isset($result[0]['writeErrors'])) {
            // Two programs created the counter at the same moment; now it exists
            $result = $this->connection->runOutsideTransaction($command);
            if (isset($result[0]['writeErrors'])) {
                throw new OperationFailedException(sprintf('The counter "%s" could not be set', $counter));
            }
        }
        $this->knownValues[$counter] = $value;
    }
}
