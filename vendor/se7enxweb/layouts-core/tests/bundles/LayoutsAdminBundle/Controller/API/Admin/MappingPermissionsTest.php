<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Tests\Controller\API\Admin;

use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\LayoutResolver\CreateRule;
use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\LayoutResolver\Index;
use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\LayoutResolver\UpdatePriorities;
use Netgen\Layouts\API\Values\LayoutResolver\RuleGroup;
use Netgen\Layouts\Tests\Persistence\Doctrine\DatabaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * A user who may only look at the mappings does not see how to change them, and the server refuses the change.
 */
#[CoversClass(CreateRule::class)]
#[CoversClass(Index::class)]
#[CoversClass(UpdatePriorities::class)]
final class MappingPermissionsTest extends WebTestCase
{
    use DatabaseTrait;

    private const string MAPPINGS_URL = '/nglayouts/admin/mappings';

    private const string GROUP_URL = self::MAPPINGS_URL . '/groups/' . RuleGroup::ROOT_UUID;

    private const array PRIORITIES = [
        'ids' => [
            '55622437-f700-5378-99c9-7dafe89a8fb6' => 'rule',
            '26768324-03dd-5952-8a55-4b449d6cd634' => 'rule',
        ],
    ];

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->createDatabase();
    }

    protected function tearDown(): void
    {
        $this->closeDatabase();

        parent::tearDown();
    }

    public function testControlsAreLeftOutWithoutThePermission(): void
    {
        $content = $this->request('reader', Request::METHOD_GET, self::MAPPINGS_URL . '/list', Response::HTTP_OK);

        self::assertStringContainsString('id="rules"', $content);
        self::assertStringNotContainsString('js-sort-start', $content);
        self::assertStringNotContainsString('js-add-rule', $content);
    }

    public function testControlsAreShownWithThePermission(): void
    {
        $content = $this->request('admin', Request::METHOD_GET, self::MAPPINGS_URL . '/list', Response::HTTP_OK);

        self::assertStringContainsString('js-sort-start', $content);
        self::assertStringContainsString('js-add-rule', $content);
    }

    public function testCreateRuleIsRefusedWithoutThePermission(): void
    {
        // The refused request is logged
        $this->expectErrorLog();

        $before = $this->loadRules();

        $this->request('reader', Request::METHOD_POST, self::GROUP_URL . '/new_rule', Response::HTTP_FORBIDDEN);
        self::assertSame($before, $this->loadRules());

        // The same request is fine with the permission
        $this->request('admin', Request::METHOD_POST, self::GROUP_URL . '/new_rule', Response::HTTP_OK);
        self::assertNotSame($before, $this->loadRules());
    }

    public function testReorderIsRefusedWithoutThePermission(): void
    {
        // The refused request is logged
        $this->expectErrorLog();

        $before = $this->loadRules();

        $this->request('reader', Request::METHOD_POST, self::GROUP_URL . '/priorities', Response::HTTP_FORBIDDEN, self::PRIORITIES);
        self::assertSame($before, $this->loadRules());

        $this->request('admin', Request::METHOD_POST, self::GROUP_URL . '/priorities', Response::HTTP_NO_CONTENT, self::PRIORITIES);
        self::assertNotSame($before, $this->loadRules());
    }

    /**
     * @param array<string, mixed> $parameters
     */
    private function request(string $user, string $method, string $url, int $statusCode, array $parameters = []): string
    {
        // Without a session no CSRF token is needed, so a refusal comes from the permission
        $this->client->getCookieJar()->clear();
        $this->client->request($method, $url, $parameters, [], ['PHP_AUTH_USER' => $user, 'PHP_AUTH_PW' => $user]);

        $response = $this->client->getResponse();
        self::assertSame($statusCode, $response->getStatusCode(), (string) $response->getContent());

        return (string) $response->getContent();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function loadRules(): array
    {
        return $this->databaseConnection->fetchAllAssociative('SELECT rule_id, priority FROM nglayouts_rule_data ORDER BY rule_id');
    }
}
