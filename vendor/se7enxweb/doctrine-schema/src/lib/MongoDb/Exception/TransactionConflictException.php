<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */
declare(strict_types=1);

namespace Ibexa\DoctrineSchema\MongoDb\Exception;

/**
 * The transaction was ended by the server, for example because another program changed the same document.
 *
 * Nothing of the transaction was stored. The whole transaction can be tried again, never a part of it.
 */
class TransactionConflictException extends MongoDbException {}
