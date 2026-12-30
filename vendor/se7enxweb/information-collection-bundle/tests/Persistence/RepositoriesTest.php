<?php

declare(strict_types=1);

namespace Netgen\InformationCollection\Tests\Persistence;

use DateTimeImmutable;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Tools\DsnParser;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Ibexa\Contracts\Core\Repository\Values\Content\Field;
use Ibexa\Core\Repository\Values\ContentType\FieldDefinition;
use Netgen\InformationCollection\API\Value\Attribute;
use Netgen\InformationCollection\API\Value\AttributeValue;
use Netgen\InformationCollection\API\Value\Filter\CollectionId;
use Netgen\InformationCollection\Core\Persistence\Gateway\DoctrineDatabase;
use Netgen\InformationCollection\Doctrine\Entity\EzInfoCollection;
use Netgen\InformationCollection\Doctrine\Entity\EzInfoCollectionAttribute;
use Netgen\InformationCollection\Doctrine\Repository\EzInfoCollectionAttributeRepository;
use Netgen\InformationCollection\Doctrine\Repository\EzInfoCollectionRepository;
use PHPUnit\Framework\TestCase;

use function array_column;
use function array_map;
use function getenv;
use function ksort;
use function sort;

/**
 * Runs on SQLite, or on the database at DATABASE_URL, whose tables of these names it replaces.
 */
class RepositoriesTest extends TestCase
{
    protected Connection $connection;

    protected EzInfoCollectionRepository $collections;

    protected EzInfoCollectionAttributeRepository $attributes;

    protected DoctrineDatabase $gateway;

    protected function setUp(): void
    {
        $configuration = ORMSetup::createConfiguration(true);
        $configuration->enableNativeLazyObjects(true);
        $configuration->setMetadataDriverImpl(new SimplifiedXmlDriver(
            [__DIR__ . '/../../lib/Doctrine/mappings' => 'Netgen\InformationCollection\Doctrine\Entity'],
        ));
        $url = (string) getenv('DATABASE_URL');
        $this->connection = DriverManager::getConnection($url === '' ? ['driver' => 'pdo_sqlite', 'memory' => true] : (new DsnParser([
            'mysql' => 'pdo_mysql',
            'postgresql' => 'pdo_pgsql',
        ]))->parse($url));
        foreach (['ezinfocollection', 'ezinfocollection_attribute', 'ibexa_content', 'ibexa_content_type', 'ibexa_content_tree'] as $table) {
            $this->connection->executeStatement('DROP TABLE IF EXISTS ' . $table);
        }
        $entityManager = new EntityManager($this->connection, $configuration);
        (new SchemaTool($entityManager))->createSchema($entityManager->getMetadataFactory()->getAllMetadata());

        $this->connection->executeStatement('CREATE TABLE ibexa_content (id INTEGER, content_type_id INTEGER)');
        $this->connection->executeStatement('CREATE TABLE ibexa_content_type (id INTEGER, status INTEGER)');
        $this->connection->executeStatement('CREATE TABLE ibexa_content_tree (node_id INTEGER, main_node_id INTEGER, contentobject_id INTEGER)');

        $this->collections = $entityManager->getRepository(EzInfoCollection::class);
        $this->attributes = $entityManager->getRepository(EzInfoCollectionAttribute::class);
        $this->gateway = new DoctrineDatabase($this->connection);
    }

    public function testSaveAndLoad(): void
    {
        $saved = $this->saveCollection(10, 1000);
        $collection = $this->collections->loadCollection($saved->getId());

        self::assertNotNull($collection);
        self::assertSame(10, $collection->getContentObjectId());
        self::assertSame(1000, $collection->getCreated());
        self::assertSame(1001, $collection->getModified());
        self::assertSame(14, $collection->getCreatorId());
        self::assertSame('admin', $collection->getUserIdentifier());
        self::assertNull($this->collections->loadCollection(999));

        $attribute = $this->saveAttribute($saved, 7, 'A text', 3, 1.5);
        [$loaded] = $this->attributes->findBy(['informationCollectionId' => $saved->getId()]);
        self::assertSame($attribute->getId(), $loaded->getId());
        self::assertSame(10, $loaded->getContentObjectId());
        self::assertSame(7, $loaded->getContentClassAttributeId());
        self::assertSame(70, $loaded->getContentObjectAttributeId());
        self::assertSame(['A text', 3, 1.5], [$loaded->getDataText(), $loaded->getDataInt(), $loaded->getDataFloat()]);
    }

    public function testCollectionsOfAContent(): void
    {
        $first = $this->saveCollection(10, 1000)->getId();
        $second = $this->saveCollection(10, 2000)->getId();
        $third = $this->saveCollection(10, 3000)->getId();
        $other = $this->saveCollection(11, 500)->getId();

        $later = $this->saveCollection(20, 2000)->getId();
        $earlier = $this->saveCollection(20, 1000)->getId();

        self::assertSame($first, $this->collections->getFirstCollection(10)?->getId());
        self::assertSame($third, $this->collections->getLastCollection(10)?->getId());
        self::assertSame($earlier, $this->collections->getFirstCollection(20)?->getId());
        self::assertSame($later, $this->collections->getLastCollection(20)?->getId());
        self::assertNull($this->collections->getFirstCollection(12));
        self::assertSame(3, $this->collections->getChildrenCount(10));
        self::assertSame(0, $this->collections->getChildrenCount(12));
        self::assertSame([$first, $second, $third], $this->getIds($this->collections->findByContentId(10)));
        self::assertSame(
            [$first, $second],
            $this->getIds($this->collections->findByContentIdOlderThan(10, new DateTimeImmutable('@2000'))),
        );

        $from = new DateTimeImmutable('@1000');
        $to = new DateTimeImmutable('@2000');
        self::assertSame([$first, $second], array_column($this->collections->filterByIntervalOfCreation(10, $from, $to), 'id'));
        self::assertSame([$second], array_column($this->collections->filterByIntervalOfCreation(10, $from, $to, 1, 1), 'id'));

        self::assertSame([$second], $this->getIds($this->collections->findBy(['contentObjectId' => 10], [], 1, 1)));
        self::assertSame([$first, $other], $this->getIds($this->collections->findBy(['id' => [$first, $other, 999]])));
        self::assertSame([$first], $this->getIds($this->collections->findBy(['contentObjectId' => 10, 'id' => [$first, $other]])));
        self::assertSame([], $this->collections->findBy(['id' => []]));
    }

    public function testAttributes(): void
    {
        $collection = $this->saveCollection(10, 1000);
        $other = $this->saveCollection(10, 2000);
        $text = $this->saveAttribute($collection, 7, 'Äpfel and 100% pears')->getId();
        $number = $this->saveAttribute($collection, 8, '', 3)->getId();
        $this->saveAttribute($other, 7, 'plums');

        self::assertSame([$text, $number], $this->getIds($this->attributes->findByCollectionId($collection->getId())));
        self::assertSame(
            [$number],
            $this->getIds($this->attributes->findByCollectionIdAndFieldDefinitionIds($collection->getId(), [8, 9])),
        );
        self::assertSame(
            [$text],
            $this->getIds($this->attributes->findBy([
                'contentObjectId' => 10,
                'informationCollectionId' => $collection->getId(),
                'contentClassAttributeId' => [7],
            ])),
        );
        self::assertSame(3, $this->attributes->getCountByContentId(10));
        self::assertSame(0, $this->attributes->getCountByContentId(11));

        self::assertEquals([$collection->getId()], $this->attributes->search(10, 'PEARS'));
        self::assertEquals([$collection->getId(), $other->getId()], $this->attributes->search(10, 'p'));
        self::assertSame([], $this->attributes->search(10, 'cherries'));
        self::assertSame([], $this->attributes->search(11, 'pears'));
    }

    public function testUpdateAttribute(): void
    {
        $collection = $this->saveCollection(10, 1000);
        $attribute = $this->saveAttribute($collection, 7, 'A name');
        $this->saveAttribute($collection, 8, 'stays');

        $this->attributes->updateByCollectionId(
            new CollectionId($collection->getId()),
            $this->createAttribute($attribute->getId(), new AttributeValue(0, 0.0, 'XXXXXX')),
        );

        $texts = [];
        foreach ($this->attributes->findByCollectionId($collection->getId()) as $loaded) {
            $texts[$loaded->getContentClassAttributeId()] = $loaded->getDataText();
        }
        // The databases give a changed row at different places
        ksort($texts);
        self::assertSame([7 => 'XXXXXX', 8 => 'stays'], $texts);

        $this->expectException(\InvalidArgumentException::class);
        $this->attributes->updateByCollectionId(
            new CollectionId(999),
            $this->createAttribute($attribute->getId(), new AttributeValue(0, 0.0, '')),
        );
    }

    public function testRemove(): void
    {
        $collection = $this->saveCollection(10, 1000);
        $this->saveAttribute($collection, 7, 'goes');
        $other = $this->saveCollection(10, 2000);
        $this->saveAttribute($other, 7, 'stays');

        $this->attributes->remove($this->attributes->findBy(['informationCollectionId' => $collection->getId()]));
        $this->collections->remove([$this->collections->loadCollection($collection->getId())]);
        $this->collections->remove([]);

        self::assertSame([$other->getId()], $this->getIds($this->collections->findByContentId(10)));
        self::assertSame(1, $this->attributes->getCountByContentId(10));
    }

    public function testContentsWithCollections(): void
    {
        $this->insert('ibexa_content_type', ['id' => 1, 'status' => 0]);
        foreach ([10 => 100, 11 => 110, 12 => 120, 14 => null] as $contentId => $mainNodeId) {
            $this->insert('ibexa_content', ['id' => $contentId, 'content_type_id' => 1]);
            if ($mainNodeId !== null) {
                $this->insert('ibexa_content_tree', ['node_id' => $mainNodeId, 'main_node_id' => $mainNodeId, 'contentobject_id' => $contentId]);
            }
        }
        // A second location
        $this->insert('ibexa_content_tree', ['node_id' => 101, 'main_node_id' => 100, 'contentobject_id' => 10]);

        self::assertSame(0, $this->gateway->getContentsWithCollectionsCount());
        self::assertSame([], $this->gateway->getObjectsWithCollections(10, 0));

        // Content 13 is deleted, content 14 has no location
        foreach ([10, 10, 12, 13, 14] as $contentId) {
            $this->saveCollection($contentId, 1000);
        }

        self::assertSame(3, $this->gateway->getContentsWithCollectionsCount());
        $contents = $this->gateway->getObjectsWithCollections(10, 0);
        $ids = array_column($contents, 'content_id');
        sort($ids);
        self::assertSame([10, 12, 14], $ids);
        $mainNodes = array_column($contents, 'main_node_id', 'content_id');
        self::assertSame([100, 120, null], [$mainNodes[10], $mainNodes[12], $mainNodes[14]]);

        self::assertSame(
            $contents,
            [...$this->gateway->getObjectsWithCollections(2, 0), ...$this->gateway->getObjectsWithCollections(2, 2)],
        );
    }

    /**
     * @param array<string, int> $row
     */
    protected function insert(string $table, array $row): void
    {
        $this->connection->insert($table, $row);
    }

    private function saveCollection(int $contentId, int $created): EzInfoCollection
    {
        $collection = $this->collections->getInstance();
        $collection->setContentObjectId($contentId);
        $collection->setCreated($created);
        $collection->setModified($created + 1);
        $collection->setCreatorId(14);
        $collection->setUserIdentifier('admin');
        $this->collections->save($collection);

        return $collection;
    }

    private function saveAttribute(EzInfoCollection $collection, int $fieldDefinitionId, string $text, int $int = 0, float $float = 0.0): EzInfoCollectionAttribute
    {
        $attribute = $this->attributes->getInstance();
        $attribute->setInformationCollectionId($collection->getId());
        $attribute->setContentObjectId($collection->getContentObjectId());
        $attribute->setContentClassAttributeId($fieldDefinitionId);
        $attribute->setContentObjectAttributeId($fieldDefinitionId * 10);
        $attribute->setDataText($text);
        $attribute->setDataInt($int);
        $attribute->setDataFloat($float);
        $this->attributes->save($attribute);

        return $attribute;
    }

    private function createAttribute(int $id, AttributeValue $value): Attribute
    {
        return new Attribute(
            $id,
            new Field(['id' => 70]),
            new FieldDefinition(['id' => 7]),
            $value,
        );
    }

    /**
     * @param array<EzInfoCollection|EzInfoCollectionAttribute|null> $entities
     *
     * @return int[]
     */
    private function getIds(array $entities): array
    {
        return array_map(static fn (EzInfoCollection|EzInfoCollectionAttribute|null $entity): int => $entity?->getId() ?? 0, $entities);
    }
}
