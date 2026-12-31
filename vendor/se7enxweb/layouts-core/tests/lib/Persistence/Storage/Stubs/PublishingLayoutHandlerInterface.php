<?php

declare(strict_types=1);

namespace Netgen\Layouts\Tests\Persistence\Storage\Stubs;

use Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface;
use Netgen\Layouts\Persistence\Handler\LayoutPublishHandlerInterface;

interface PublishingLayoutHandlerInterface extends LayoutHandlerInterface, LayoutPublishHandlerInterface {}
