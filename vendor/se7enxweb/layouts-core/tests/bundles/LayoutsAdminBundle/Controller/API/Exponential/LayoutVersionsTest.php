<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Tests\Controller\API\Exponential;

use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\Layouts\RestoreVersion;
use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\Layouts\Versions;
use Netgen\Bundle\LayoutsAdminBundle\Controller\Admin\Layouts\ViewVersion;
use PHPUnit\Framework\Attributes\CoversClass;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

use function preg_match;
use function preg_match_all;

/**
 * Lists, shows and restores the old versions of a layout stored by Exponential.
 */
#[CoversClass(RestoreVersion::class)]
#[CoversClass(Versions::class)]
#[CoversClass(ViewVersion::class)]
final class LayoutVersionsTest extends ExponentialApiTestCase
{
    private const string LAYOUT_ID = 'aaaaaaaa-1111-5111-8000-1111111111aa';

    private const string VERSIONS_URL = '/nglayouts/admin/layouts/' . self::LAYOUT_ID . '/versions';

    public function testVersions(): void
    {
        // The refused request is logged
        $this->expectErrorLog();

        $this->addExponentialSettings();

        // The template of the layout type needs all of its zones
        foreach (['post_header', 'pre_footer'] as $index => $identifier) {
            $this->connection->insert('explayouts_zone', ['id' => 900 + $index, 'layout_id' => 1, 'identifier' => $identifier, 'status' => 2]);
        }

        $this->connection->executeStatement("UPDATE explayouts_block SET definition_identifier = 'title', view_type = 'title' WHERE id = 101");
        $this->connection->insert('explayouts_block_parameter', ['id' => 900, 'block_id' => 101, 'name' => 'title', 'value' => 'Title of the old version']);
        $this->connection->insert('explayouts_block_parameter', ['id' => 901, 'block_id' => 101, 'name' => 'tag', 'value' => 'h2']);

        self::assertStringContainsString('no old versions', $this->request(Request::METHOD_GET, self::VERSIONS_URL));

        $this->publish();
        $this->connection->executeStatement("UPDATE explayouts_block_parameter SET value = 'New title' WHERE value = 'Title of the old version'");
        $this->publish();

        $content = $this->request(Request::METHOD_GET, self::VERSIONS_URL);
        self::assertSame(2, preg_match_all('#/versions/\d/restore"#', $content));
        self::assertStringContainsString('Header / Footer', $content);
        self::assertStringContainsString('/nglayouts/admin/shared_layouts/list" class="nl-btn"', $content);

        $content = $this->request(Request::METHOD_GET, self::VERSIONS_URL . '/1');
        self::assertStringContainsString('zone-layout-layout2', $content);
        self::assertStringContainsString('Title of the old version', $content);
        $headers = $this->client->getResponse()->headers;
        self::assertTrue($headers->hasCacheControlDirective('no-store'));
        self::assertTrue($headers->hasCacheControlDirective('private'));

        $this->request(Request::METHOD_GET, self::VERSIONS_URL . '/9', [], Response::HTTP_NOT_FOUND);

        $this->request(Request::METHOD_POST, self::VERSIONS_URL . '/1/restore', ['_csrf_token' => 'wrong'], Response::HTTP_FORBIDDEN);
        self::assertSame(0, $this->countDrafts());

        $content = $this->request(Request::METHOD_GET, self::VERSIONS_URL);
        self::assertSame(1, preg_match('/name="_csrf_token" value="([^"]+)"/', $content, $matches));
        $this->request(Request::METHOD_POST, self::VERSIONS_URL . '/1/restore', ['_csrf_token' => $matches[1]], Response::HTTP_SEE_OTHER);
        self::assertSame(1, $this->countDrafts());

        $content = $this->request(Request::METHOD_GET, (string) $this->client->getResponse()->headers->get('Location'));
        self::assertStringContainsString('Version 1 is now the draft', $content);
        self::assertStringContainsString('Replace the draft', $content);
    }

    public function testVersionsAreNotOfferedWithoutTheTable(): void
    {
        // The refused request is logged
        $this->expectErrorLog();

        $this->request(Request::METHOD_GET, self::VERSIONS_URL, [], Response::HTTP_NOT_FOUND);

        self::assertStringNotContainsString('/versions"', $this->request(Request::METHOD_GET, '/nglayouts/admin/shared_layouts/list'));
    }

    public function testVersionsAreOffered(): void
    {
        $this->addExponentialSettings();

        self::assertStringContainsString(
            self::VERSIONS_URL . '"',
            $this->request(Request::METHOD_GET, '/nglayouts/admin/shared_layouts/list'),
        );
    }

    private function publish(): void
    {
        foreach (['/draft?html=false' => Response::HTTP_CREATED, '/publish' => Response::HTTP_NO_CONTENT] as $path => $statusCode) {
            // The session of the previous request would need a CSRF token
            $this->client->getCookieJar()->clear();
            $this->client->request(Request::METHOD_POST, '/nglayouts/app/api/layouts/' . self::LAYOUT_ID . $path, [], [], [], '{}');
            self::assertSame($statusCode, $this->client->getResponse()->getStatusCode());
        }
    }

    /**
     * @param array<string, string> $parameters
     */
    private function request(string $method, string $url, array $parameters = [], int $statusCode = Response::HTTP_OK): string
    {
        $this->client->request($method, $url, $parameters, [], ['CONTENT_TYPE' => 'application/x-www-form-urlencoded']);

        $response = $this->client->getResponse();
        self::assertSame($statusCode, $response->getStatusCode(), (string) $response->getContent());

        return (string) $response->getContent();
    }

    private function countDrafts(): int
    {
        return (int) $this->connection->fetchOne(
            "SELECT COUNT(*) FROM explayouts_layout WHERE identifier = 'aaaaaaaa1111511180001111111111aa' AND status = 1",
        );
    }
}
