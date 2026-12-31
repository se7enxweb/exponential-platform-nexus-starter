<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\Database\SqlServer;

use Doctrine\DBAL\Driver\AbstractException;

/**
 * @internal
 */
final class SqlServerException extends AbstractException
{
    public static function fromLastError(): self
    {
        $errors = sqlsrv_errors(SQLSRV_ERR_ERRORS) ?? [];
        if ($errors === []) {
            return new self('SQL Server reported an error without a message.');
        }

        // the first one is the cause, the others follow from it ("the statement has been terminated")
        return new self(
            implode("\n", array_column($errors, 'message')),
            (string)$errors[0]['SQLSTATE'],
            (int)$errors[0]['code']
        );
    }

    public static function noIdentityValue(): self
    {
        return new self('The last INSERT gave no new id.');
    }

    public static function openedByAnotherProcess(): self
    {
        return new self(
            'This connection to SQL Server was opened before the process was forked and belongs to the other process.'
            . ' Close it before the fork, or open a new one.'
        );
    }

    /**
     * Has the state and the code of the error that ended the transaction, so that a deadlock is still one.
     */
    public static function transactionEnded(self $cause): self
    {
        return new self(
            'SQL Server ended the transaction after an earlier error, nothing of it is saved. ' . $cause->getMessage(),
            $cause->getSQLState(),
            $cause->getCode(),
            $cause
        );
    }
}
