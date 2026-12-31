<?php

declare(strict_types=1);

namespace Netgen\Bundle\SiteBundle\Tests\DataCollector;

use Netgen\Bundle\SiteBundle\DataCollector\GitDataCollector;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

use function is_dir;
use function mkdir;
use function rmdir;
use function sys_get_temp_dir;
use function uniqid;

final class GitDataCollectorTest extends TestCase
{
    private string $projectDir;

    protected function setUp(): void
    {
        $this->projectDir = sys_get_temp_dir() . '/ngsite-git-data-collector-' . uniqid('', true);
        mkdir($this->projectDir);
    }

    protected function tearDown(): void
    {
        if (is_dir($this->projectDir)) {
            rmdir($this->projectDir);
        }
    }

    public function testCollectWithoutGitRepositoryGivesEmptyValues(): void
    {
        $collector = new GitDataCollector($this->projectDir);

        $collector->collect(new Request(), new Response());

        self::assertSame('', $collector->getGitBranch());
        self::assertSame('', $collector->getLastCommitHash());
    }

    public function testCollectIsRepeatableAfterReset(): void
    {
        $collector = new GitDataCollector($this->projectDir);

        $collector->collect(new Request(), new Response());
        $collector->reset();
        $collector->collect(new Request(), new Response());

        self::assertSame('', $collector->getGitBranch());
        self::assertSame('', $collector->getLastCommitHash());
    }

    public function testCollectWithMissingProjectDirectoryGivesEmptyValues(): void
    {
        $collector = new GitDataCollector($this->projectDir . '/missing');

        $collector->collect(new Request(), new Response());

        self::assertSame('', $collector->getGitBranch());
        self::assertSame('', $collector->getLastCommitHash());
    }
}
