<?php

declare(strict_types=1);

namespace Netgen\Bundle\SiteBundle\DataCollector;

use SebastianFeldmann\Git\Repository;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\DataCollector\DataCollector;
use Throwable;

final class GitDataCollector extends DataCollector
{
    /**
     * Git information read once for the lifetime of this service, so git is not
     * spawned again for every (sub-)request the profiler collects.
     *
     * @var array{git_branch: string, last_commit_hash: string}|null
     */
    private ?array $gitInfo = null;

    public function __construct(
        private string $projectDir,
    ) {}

    public function collect(Request $request, Response $response, ?Throwable $exception = null): void
    {
        $this->gitInfo ??= $this->readGitInfo();

        $this->data = $this->gitInfo;
    }

    public function getGitBranch(): string
    {
        return $this->data['git_branch'];
    }

    public function getLastCommitHash(): string
    {
        return $this->data['last_commit_hash'];
    }

    public function reset(): void
    {
        $this->data = self::emptyGitInfo();
    }

    public function getName(): string
    {
        return 'ngsite.data_collector.git';
    }

    /**
     * Reads the branch and the last commit hash of the project directory.
     *
     * Installations without a .git directory (composer create-project, archives)
     * and any git failure give empty values instead of an exception, which would
     * otherwise turn every profiled page into an HTTP 500.
     *
     * @return array{git_branch: string, last_commit_hash: string}
     */
    private function readGitInfo(): array
    {
        if ($this->projectDir === '' || !Repository::isGitRepository($this->projectDir)) {
            return self::emptyGitInfo();
        }

        try {
            $infoOperator = new Repository($this->projectDir)->getInfoOperator();

            return [
                'git_branch' => $infoOperator->getCurrentBranch(),
                'last_commit_hash' => $infoOperator->getCurrentCommitHash(),
            ];
        } catch (Throwable) {
            return self::emptyGitInfo();
        }
    }

    /**
     * @return array{git_branch: string, last_commit_hash: string}
     */
    private static function emptyGitInfo(): array
    {
        return [
            'git_branch' => '',
            'last_commit_hash' => '',
        ];
    }
}
