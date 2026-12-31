<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsBundle\EventListener;

use Netgen\Layouts\Persistence\Exponential\ChangeNotifier;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Symfony\Component\Console\Event\ConsoleTerminateEvent;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpClient\HttpClient;
use Symfony\Component\HttpKernel\Event\TerminateEvent;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

use function count;
use function sprintf;

/**
 * Calls the configured addresses of Exponential after a layout was published in its tables, so its servers look for
 * the change at once and not with the next request of a visitor.
 *
 * This is done after the response is sent. A server which does not answer finds the change on its own later.
 */
final class ExponentialChangeListener implements EventSubscriberInterface
{
    private const int TIMEOUT = 3;

    private HttpClientInterface $httpClient;

    private LoggerInterface $logger;

    /**
     * @param string[] $urls
     */
    public function __construct(
        private ChangeNotifier $changeNotifier,
        private array $urls,
        ?HttpClientInterface $httpClient = null,
        ?LoggerInterface $logger = null,
    ) {
        $this->httpClient = $httpClient ?? HttpClient::create();
        $this->logger = $logger ?? new NullLogger();
    }

    public static function getSubscribedEvents(): array
    {
        return [
            TerminateEvent::class => 'onTerminate',
            ConsoleTerminateEvent::class => 'onTerminate',
        ];
    }

    public function onTerminate(): void
    {
        if (count($this->urls) === 0 || !$this->changeNotifier->takeChange()) {
            return;
        }

        $responses = [];
        foreach ($this->urls as $url) {
            try {
                // Requests run at the same time, the answers are waited for below
                $responses[$url] = $this->httpClient->request(
                    'GET',
                    $url,
                    ['timeout' => self::TIMEOUT, 'max_duration' => self::TIMEOUT, 'max_redirects' => 0],
                );
            } catch (ExceptionInterface $e) {
                $this->logFailure($url, $e->getMessage());
            }
        }

        foreach ($responses as $url => $response) {
            try {
                $statusCode = $response->getStatusCode();
                if ($statusCode < 200 || $statusCode >= 300) {
                    $this->logFailure($url, sprintf('the status code is %d', $statusCode));
                }
            } catch (ExceptionInterface $e) {
                $this->logFailure($url, $e->getMessage());
            }
        }
    }

    private function logFailure(string $url, string $reason): void
    {
        $this->logger->warning(
            sprintf('Exponential was not told about the changed layout at "%s", it finds the change with its next request: %s', $url, $reason),
        );
    }
}
