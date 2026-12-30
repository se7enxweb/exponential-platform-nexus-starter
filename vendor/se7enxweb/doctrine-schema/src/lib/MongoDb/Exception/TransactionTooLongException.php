<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

/**
 * The server ended the transaction because it took longer than its setting transactionLifetimeLimitSeconds allows.
 *
 * Nothing of the transaction was stored. Trying it again takes as long and ends the same way.
 */
final class TransactionTooLongException extends TransactionConflictException {}
