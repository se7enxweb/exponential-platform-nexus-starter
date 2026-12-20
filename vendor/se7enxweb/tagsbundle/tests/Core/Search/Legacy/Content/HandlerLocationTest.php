<?php

declare(strict_types=1);

namespace Netgen\TagsBundle\Tests\Core\Search\Legacy\Content;

use Ibexa\Core\Persistence\Doctrine\JoinedTablesTracker;
use Doctrine\DBAL\Connection;
use Ibexa\Contracts\Core\Persistence\Content\Location as IbexaLocation;
use Ibexa\Contracts\Core\Repository\Values\Content\LocationQuery;
use Ibexa\Contracts\Core\Repository\Values\Content\Query;
use Ibexa\Contracts\Core\Repository\Values\Content\Query\SortClause;
use Ibexa\Contracts\Core\Repository\Values\Content\Search\SearchHit;
use Ibexa\Contracts\Core\Repository\Values\Content\Search\SearchResult;
use Ibexa\Core\Persistence\Legacy\Content\Location\Mapper as LocationMapper;
use Ibexa\Core\Persistence\Legacy\Content\Mapper as ContentMapper;
use Ibexa\Core\Search\Legacy\Content;
use Ibexa\Core\Search\Legacy\Content\Common\Gateway\CriteriaConverter;
use Ibexa\Core\Search\Legacy\Content\Common\Gateway\CriterionHandler as CommonCriterionHandler;
use Ibexa\Core\Search\Legacy\Content\Common\Gateway\SortClauseConverter;
use Ibexa\Core\Search\Legacy\Content\Common\Gateway\SortClauseHandler as CommonSortClauseHandler;
use Ibexa\Core\Search\Legacy\Content\Handler;
use Ibexa\Core\Search\Legacy\Content\Location\Gateway\SortClauseHandler as LocationSortClauseHandler;
use Ibexa\Tests\Core\Persistence\Legacy\Content\LanguageAwareTestCase;
use Netgen\TagsBundle\API\Repository\Values\Content\Query\Criterion;
use Netgen\TagsBundle\Core\Search\Legacy\Content\Common\Gateway\CriterionHandler\Tags\TagId as TagIdCriterionHandler;
use Netgen\TagsBundle\Core\Search\Legacy\Content\Common\Gateway\CriterionHandler\Tags\TagKeyword as TagKeywordCriterionHandler;
use PHPUnit\Framework\MockObject\MockObject;

use function array_filter;
use function array_map;
use function array_values;
use function file_get_contents;
use function preg_split;
use function sort;

/**
 * @todo Test with criterion target
 * @todo Test TagKeyword criterion with languages/translations
 */
final class HandlerLocationTest extends LanguageAwareTestCase
{
    private static Connection $dbConnection;

    /**
     * Only set up once for these read only tests on a large fixture.
     *
     * Skipping the reset-up, since setting up for these tests takes quite some
     * time, which is not required to spent, since we are only reading from the
     * database anyways.
     */
    protected function setUp(): void
    {
        if (!isset(self::$dbConnection)) {
            parent::setUp();
            $this->insertDatabaseFixture(__DIR__ . '/../../../../../vendor/se7enxweb/exponential-platform-dxp-core/tests/lib/Search/Legacy/_fixtures/full_dump.php');
            self::$dbConnection = $this->getDatabaseConnection();

            $dbConnection = $this->getDatabaseConnection();

            $schema = __DIR__ . '/../../../../_fixtures/schema/schema.' . $this->db . '.sql';

            $queries = preg_split('(;\s*$)m', (string) file_get_contents($schema));

            if (!is_array($queries)) {
                return;
            }

            $queries = array_filter($queries, static fn (?string $query): bool => $query !== null && $query !== '');
            foreach ($queries as $query) {
                $dbConnection->executeStatement($query);
            }

            $this->insertDatabaseFixture(__DIR__ . '/../../../../_fixtures/tags_tree.php');
            $this->insertDatabaseFixture(__DIR__ . '/../../../../_fixtures/content_fields.php');
            $this->insertDatabaseFixture(__DIR__ . '/../../../../_fixtures/content_type_field_definitions.php');
        }
    }

    public function testTagIdFilter(): void
    {
        $this->assertSearchResults(
            [59, 62],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagId(40),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\Location\Id()],
                    ],
                ),
            ),
        );
    }

    public function testTagIdFilterWithTarget(): void
    {
        $this->assertSearchResults(
            [59],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagId(61),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\Location\Id()],
                    ],
                ),
            ),
        );
    }

    public function testTagIdFilterIn(): void
    {
        $this->assertSearchResults(
            [59, 62, 63],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagId([40, 41]),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\Location\Id()],
                    ],
                ),
            ),
        );
    }

    public function testTagIdFilterWithLogicalAnd(): void
    {
        $this->assertSearchResults(
            [59],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Query\Criterion\LogicalAnd(
                            [
                                new Criterion\TagId(16),
                                new Criterion\TagId(40),
                            ],
                        ),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\Location\Id()],
                    ],
                ),
            ),
        );
    }

    public function testTagKeywordFilter(): void
    {
        $this->assertSearchResults(
            [59, 62],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagKeyword(Query\Criterion\Operator::EQ, 'eztags'),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\ContentId()],
                    ],
                ),
            ),
        );
    }

    public function testTagKeywordFilterWithTarget(): void
    {
        $this->assertSearchResults(
            [59],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagKeyword(Query\Criterion\Operator::EQ, 'template', 'tags'),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\ContentId()],
                    ],
                ),
            ),
        );
    }

    public function testTagKeywordFilterIn(): void
    {
        $this->assertSearchResults(
            [59, 62, 63],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagKeyword(Query\Criterion\Operator::IN, ['eztags', 'cms']),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\ContentId()],
                    ],
                ),
            ),
        );
    }

    public function testTagKeywordFilterInWithLogicalAnd(): void
    {
        $this->assertSearchResults(
            [59],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Query\Criterion\LogicalAnd(
                            [
                                new Criterion\TagKeyword(Query\Criterion\Operator::EQ, 'mobile'),
                                new Criterion\TagKeyword(Query\Criterion\Operator::EQ, 'eztags'),
                            ],
                        ),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\ContentId()],
                    ],
                ),
            ),
        );
    }

    public function testTagKeywordFilterLike(): void
    {
        $this->assertSearchResults(
            [59, 60, 61, 62],
            $this->getContentSearchHandler()->findLocations(
                new LocationQuery(
                    [
                        'filter' => new Criterion\TagKeyword(Query\Criterion\Operator::LIKE, '%e%'),
                        'limit' => 10,
                        'sortClauses' => [new SortClause\ContentId()],
                    ],
                ),
            ),
        );
    }

    /**
     * @param int[] $expectedIds
     * @param \Ibexa\Contracts\Core\Repository\Values\Content\Search\SearchResult<\Ibexa\Contracts\Core\Persistence\Content\Location> $searchResult
     */
    private function assertSearchResults(array $expectedIds, SearchResult $searchResult): void
    {
        $ids = array_map(
            static fn (SearchHit $hit): int => $hit->valueObject->id,
            $searchResult->searchHits,
        );

        sort($ids);

        self::assertSame($expectedIds, $ids);
    }

    /**
     * Returns the content search handler to test.
     *
     * This method returns a fully functional search handler to perform tests
     * on.
     */
    private function getContentSearchHandler(): Handler
    {
        return new Handler(
            $this->createMock(Content\Gateway::class),
            new Content\Location\Gateway\DoctrineDatabase(
                $this->getDatabaseConnection(),
                new CriteriaConverter(
                    [
                        new TagIdCriterionHandler($this->getDatabaseConnection(), new JoinedTablesTracker()),
                        new TagKeywordCriterionHandler($this->getDatabaseConnection(), new JoinedTablesTracker()),
                        new CommonCriterionHandler\ContentId($this->getDatabaseConnection(), new JoinedTablesTracker()),
                        new CommonCriterionHandler\LogicalAnd($this->getDatabaseConnection(), new JoinedTablesTracker()),
                        new CommonCriterionHandler\MatchAll($this->getDatabaseConnection(), new JoinedTablesTracker()),
                    ],
                ),
                new SortClauseConverter(
                    [
                        new LocationSortClauseHandler\Location\Id($this->getDatabaseConnection()),
                        new CommonSortClauseHandler\ContentId($this->getDatabaseConnection()),
                    ],
                ),
                $this->getLanguageHandler(),
            ),
            $this->createMock(Content\WordIndexer\Gateway::class),
            $this->createMock(ContentMapper::class),
            $this->getLocationMapperMock(),
            $this->getLanguageHandler(),
            $this->createMock(Content\Mapper\FullTextMapper::class),
        );
    }

    private function getLocationMapperMock(): MockObject&LocationMapper
    {
        $mapperMock = $this->createMock(LocationMapper::class);

        $mapperMock
            ->method('createLocationsFromRows')
            ->with(self::isType('array'))
            ->willReturnCallback(
                static function (array $rows): array {
                    $locations = [];
                    foreach ($rows as $row) {
                        $locationId = (int) $row['node_id'];
                        if (!isset($locations[$locationId])) {
                            $locations[$locationId] = new IbexaLocation();
                            $locations[$locationId]->id = $locationId;
                        }
                    }

                    return array_values($locations);
                },
            );

        return $mapperMock;
    }
}
