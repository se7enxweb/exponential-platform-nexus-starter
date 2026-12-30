<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\Tests\DoctrineSchema\MongoDb;

use Doctrine\DBAL\Exception as DBALException;
use Ibexa\DoctrineSchema\MongoDb\Exception\DuplicateKeyException;
use Ibexa\DoctrineSchema\MongoDb\Exception\MissingValueException;
use Ibexa\DoctrineSchema\MongoDb\Exception\MongoDbException;
use Ibexa\DoctrineSchema\MongoDb\Exception\OperationFailedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionConflictException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionsNotSupportedException;
use Ibexa\DoctrineSchema\MongoDb\Exception\TransactionTooLongException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ExceptionTest extends TestCase
{
    /**
     * Callers convert errors of an SQL database by the exception of Doctrine DBAL.
     */
    #[DataProvider('provideExceptions')]
    public function testErrorsAreThoseOfADatabase(
        MongoDbException $exception,
        bool $isDatabaseError
    ): void {
        self::assertSame($isDatabaseError, $exception instanceof DBALException);
    }

    /**
     * @return iterable<string, array{MongoDbException, bool}>
     */
    public static function provideExceptions(): iterable
    {
        yield 'same key twice' => [new DuplicateKeyException(), true];
        yield 'missing value' => [MissingValueException::create('ezsection', 'name'), true];
        yield 'error of the server' => [new OperationFailedException(), true];
        yield 'conflict, to be tried again' => [new TransactionConflictException(), false];
        yield 'transaction took too long' => [new TransactionTooLongException(), false];
        yield 'no replica set' => [TransactionsNotSupportedException::create(), false];
    }
}
