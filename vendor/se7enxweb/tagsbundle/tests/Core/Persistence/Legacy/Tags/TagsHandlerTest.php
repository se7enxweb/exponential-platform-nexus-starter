<?php

declare(strict_types=1);

namespace Netgen\TagsBundle\Tests\Core\Persistence\Legacy\Tags;

use Ibexa\Contracts\Core\Repository\Exceptions\NotFoundException;
use Ibexa\Core\Persistence\Legacy\Content\Language\MaskGenerator;
use Ibexa\Tests\Core\Persistence\Legacy\TestCase;
use Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Gateway;
use Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler;
use Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Mapper;
use Netgen\TagsBundle\SPI\Persistence\Tags\CreateStruct;
use Netgen\TagsBundle\SPI\Persistence\Tags\Handler as HandlerInterface;
use Netgen\TagsBundle\SPI\Persistence\Tags\Handler as SPIHandler;
use Netgen\TagsBundle\SPI\Persistence\Tags\SynonymCreateStruct;
use Netgen\TagsBundle\SPI\Persistence\Tags\Tag;
use Netgen\TagsBundle\SPI\Persistence\Tags\TagInfo;
use Netgen\TagsBundle\SPI\Persistence\Tags\UpdateStruct;
use Netgen\TagsBundle\Tests\Core\Persistence\Legacy\Content\LanguageHandlerMock;
use PHPUnit\Framework\MockObject\MockObject;

final class TagsHandlerTest extends TestCase
{
    private MockObject&Gateway $gateway;

    private MockObject&Mapper $mapper;

    private SPIHandler $tagsHandler;

    protected function setUp(): void
    {
        $this->tagsHandler = $this->getTagsHandler();
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::__construct
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::load
     */
    public function testLoad(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getFullTagData')
            ->with(42)
            ->willReturn(
                [
                    [
                        'id' => 42,
                    ],
                ],
            );

        $tag = new Tag(['id' => 42]);

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with([['id' => 42]])
            ->willReturn([$tag]);

        self::assertSame($tag, $this->tagsHandler->load(42));
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::__construct
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::load
     */
    public function testLoadThrowsNotFoundException(): void
    {
        $this->expectException(NotFoundException::class);

        $this->gateway
            ->expects(self::once())
            ->method('getFullTagData')
            ->with(42)
            ->willReturn([]);

        $this->mapper
            ->expects(self::never())
            ->method('extractTagListFromRows');

        $this->tagsHandler->load(42);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadTagInfo
     */
    public function testLoadTagInfo(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getBasicTagData')
            ->with(42)
            ->willReturn(['id' => 42]);

        $tag = new TagInfo(['id' => 42]);

        $this->mapper
            ->expects(self::once())
            ->method('createTagInfoFromRow')
            ->with(['id' => 42])
            ->willReturn($tag);

        self::assertSame($tag, $this->tagsHandler->loadTagInfo(42));
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadByRemoteId
     */
    public function testLoadByRemoteId(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getFullTagDataByRemoteId')
            ->with('remote-id')
            ->willReturn(
                [
                    [
                        'remote_id' => 'remote-id',
                    ],
                ],
            );

        $tag = new Tag(['remoteId' => 'remote-id']);

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with([['remote_id' => 'remote-id']])
            ->willReturn([$tag]);

        self::assertSame($tag, $this->tagsHandler->loadByRemoteId('remote-id'));
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadByRemoteId
     */
    public function testLoadByRemoteIdThrowsNotFoundException(): void
    {
        $this->expectException(NotFoundException::class);

        $this->gateway
            ->expects(self::once())
            ->method('getFullTagDataByRemoteId')
            ->with('remote-id')
            ->willReturn([]);

        $this->mapper
            ->expects(self::never())
            ->method('extractTagListFromRows');

        $this->tagsHandler->loadByRemoteId('remote-id');
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadTagInfoByRemoteId
     */
    public function testLoadTagInfoByRemoteId(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getBasicTagDataByRemoteId')
            ->with('12345')
            ->willReturn(
                [
                    'remote_id' => '12345',
                ],
            );

        $tag = new TagInfo(['remoteId' => '12345']);

        $this->mapper
            ->expects(self::once())
            ->method('createTagInfoFromRow')
            ->with(['remote_id' => '12345'])
            ->willReturn($tag);

        self::assertSame($tag, $this->tagsHandler->loadTagInfoByRemoteId('12345'));
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadTagByKeywordAndParentId
     */
    public function testLoadTagByKeywordAndParentId(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getFullTagDataByKeywordAndParentId')
            ->with('eztags', 42)
            ->willReturn(
                [
                    [
                        'id' => 42,
                        'keyword' => 'eztags',
                    ],
                ],
            );

        $tag = new Tag(['id' => 42, 'keywords' => ['eng-GB' => 'eztags']]);

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with([['id' => 42, 'keyword' => 'eztags']])
            ->willReturn([$tag]);

        self::assertSame($tag, $this->tagsHandler->loadTagByKeywordAndParentId('eztags', 42));
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadTagByKeywordAndParentId
     */
    public function testLoadTagByKeywordAndParentIdThrowsNotFoundException(): void
    {
        $this->expectException(NotFoundException::class);

        $this->gateway
            ->expects(self::once())
            ->method('getFullTagDataByKeywordAndParentId')
            ->with('unknown', 999)
            ->willReturn([]);

        $this->tagsHandler->loadTagByKeywordAndParentId('unknown', 999);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadChildren
     */
    public function testLoadChildren(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getChildren')
            ->with(42)
            ->willReturn(
                [
                    [
                        'id' => 43,
                    ],
                    [
                        'id' => 44,
                    ],
                    [
                        'id' => 45,
                    ],
                ],
            );

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with(
                [
                    ['id' => 43],
                    ['id' => 44],
                    ['id' => 45],
                ],
            )
            ->willReturn(
                [
                    new Tag(['id' => 43]),
                    new Tag(['id' => 44]),
                    new Tag(['id' => 45]),
                ],
            );

        $tags = $this->tagsHandler->loadChildren(42);

        self::assertCount(3, $tags);
        self::assertContainsOnlyInstancesOf(Tag::class, $tags);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::getChildrenCount
     */
    public function testGetChildrenCount(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getChildrenCount')
            ->with(42)
            ->willReturn(3);

        $tagsCount = $this->tagsHandler->getChildrenCount(42);

        self::assertSame(3, $tagsCount);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadTagsByKeyword
     */
    public function testLoadTagsByKeyword(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getTagsByKeyword')
            ->with('eztags', 'eng-GB')
            ->willReturn(
                [
                    [
                        'keyword' => 'eztags',
                        'main_language_id' => 4,
                    ],
                    [
                        'keyword' => 'eztags',
                        'main_language_id' => 4,
                    ],
                ],
            );

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with(
                [
                    ['keyword' => 'eztags', 'main_language_id' => 4],
                    ['keyword' => 'eztags', 'main_language_id' => 4],
                ],
            )
            ->willReturn(
                [
                    new Tag(['keywords' => ['eng-GB' => 'eztags']]),
                    new Tag(['keywords' => ['eng-GB' => 'eztags']]),
                ],
            );

        $tags = $this->tagsHandler->loadTagsByKeyword('eztags', 'eng-GB');

        self::assertCount(2, $tags);
        self::assertContainsOnlyInstancesOf(Tag::class, $tags);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::getTagsByKeywordCount
     */
    public function testGetTagsByKeywordCount(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getTagsByKeywordCount')
            ->with('eztags', 'eng-GB')
            ->willReturn(2);

        $tagsCount = $this->tagsHandler->getTagsByKeywordCount('eztags', 'eng-GB');

        self::assertSame(2, $tagsCount);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::loadSynonyms
     */
    public function testLoadSynonyms(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getSynonyms')
            ->with(42)
            ->willReturn(
                [
                    [
                        'id' => 43,
                    ],
                    [
                        'id' => 44,
                    ],
                    [
                        'id' => 45,
                    ],
                ],
            );

        $this->mapper
            ->expects(self::once())
            ->method('extractTagListFromRows')
            ->with(
                [
                    ['id' => 43],
                    ['id' => 44],
                    ['id' => 45],
                ],
            )
            ->willReturn(
                [
                    new Tag(['id' => 43]),
                    new Tag(['id' => 44]),
                    new Tag(['id' => 45]),
                ],
            );

        $tags = $this->tagsHandler->loadSynonyms(42);

        self::assertCount(3, $tags);
        self::assertContainsOnlyInstancesOf(Tag::class, $tags);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::getSynonymCount
     */
    public function testGetSynonymCount(): void
    {
        $this->gateway
            ->expects(self::once())
            ->method('getSynonymCount')
            ->with(42)
            ->willReturn(3);

        $tagsCount = $this->tagsHandler->getSynonymCount(42);

        self::assertSame(3, $tagsCount);
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::create
     */
    public function testCreate(): void
    {
        $handler = $this->getMockedTagsHandler(['load']);

        $this->gateway
            ->expects(self::once())
            ->method('getBasicTagData')
            ->with(21)
            ->willReturn(
                [
                    'id' => 21,
                    'depth' => 2,
                    'path_string' => '/1/2/',
                ],
            );

        $this->gateway
            ->expects(self::once())
            ->method('create')
            ->with(
                new CreateStruct(
                    [
                        'parentTagId' => 21,
                        'mainLanguageCode' => 'eng-GB',
                        'keywords' => ['eng-GB' => 'New tag'],
                        'remoteId' => '123456remote-id',
                        'alwaysAvailable' => true,
                    ],
                ),
                [
                    'id' => 21,
                    'depth' => 2,
                    'path_string' => '/1/2/',
                ],
            )
            ->willReturn(95);

        $handler
            ->expects(self::once())
            ->method('load')
            ->with(95)
            ->willReturn(
                new Tag(
                    [
                        'id' => 95,
                        'parentTagId' => 21,
                        'mainTagId' => 0,
                        'keywords' => ['eng-GB' => 'New tag'],
                        'depth' => 3,
                        'pathString' => '/1/2/95/',
                        'remoteId' => '123456remote-id',
                        'alwaysAvailable' => true,
                        'mainLanguageCode' => 'eng-GB',
                        'languageIds' => [4],
                    ],
                ),
            );

        $tag = $handler->create(
            new CreateStruct(
                [
                    'parentTagId' => 21,
                    'mainLanguageCode' => 'eng-GB',
                    'keywords' => ['eng-GB' => 'New tag'],
                    'remoteId' => '123456remote-id',
                    'alwaysAvailable' => true,
                ],
            ),
        );

        $this->assertPropertiesCorrect(
            [
                'id' => 95,
                'parentTagId' => 21,
                'keywords' => ['eng-GB' => 'New tag'],
                'remoteId' => '123456remote-id',
                'mainLanguageCode' => 'eng-GB',
                'alwaysAvailable' => true,
                'languageIds' => [4],
            ],
            $tag,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::create
     */
    public function testCreateWithNoParent(): void
    {
        $handler = $this->getMockedTagsHandler(['load']);

        $this->gateway
            ->expects(self::once())
            ->method('create')
            ->with(
                new CreateStruct(
                    [
                        'parentTagId' => 0,
                        'mainLanguageCode' => 'eng-GB',
                        'keywords' => ['eng-GB' => 'New tag'],
                        'remoteId' => '123456remote-id',
                        'alwaysAvailable' => true,
                    ],
                ),
            )
            ->willReturn(95);

        $handler
            ->expects(self::once())
            ->method('load')
            ->with(95)
            ->willReturn(
                new Tag(
                    [
                        'id' => 95,
                        'parentTagId' => 0,
                        'mainTagId' => 0,
                        'keywords' => ['eng-GB' => 'New tag'],
                        'depth' => 3,
                        'pathString' => '/1/2/95/',
                        'remoteId' => '123456remote-id',
                        'alwaysAvailable' => true,
                        'mainLanguageCode' => 'eng-GB',
                        'languageIds' => [4],
                    ],
                ),
            );

        $tag = $handler->create(
            new CreateStruct(
                [
                    'parentTagId' => 0,
                    'mainLanguageCode' => 'eng-GB',
                    'keywords' => ['eng-GB' => 'New tag'],
                    'remoteId' => '123456remote-id',
                    'alwaysAvailable' => true,
                ],
            ),
        );

        $this->assertPropertiesCorrect(
            [
                'id' => 95,
                'parentTagId' => 0,
                'keywords' => ['eng-GB' => 'New tag'],
                'remoteId' => '123456remote-id',
                'mainLanguageCode' => 'eng-GB',
                'alwaysAvailable' => true,
                'languageIds' => [4],
            ],
            $tag,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::update
     */
    public function testUpdate(): void
    {
        $handler = $this->getMockedTagsHandler(['load']);

        $this->gateway
            ->expects(self::once())
            ->method('update')
            ->with(
                new UpdateStruct(
                    [
                        'keywords' => ['eng-US' => 'Updated tag US', 'eng-GB' => 'Updated tag'],
                        'remoteId' => '123456remote-id',
                        'mainLanguageCode' => 'eng-US',
                        'alwaysAvailable' => true,
                    ],
                ),
                40,
            );

        $handler
            ->expects(self::once())
            ->method('load')
            ->with(40)
            ->willReturn(
                new Tag(
                    [
                        'id' => 40,
                        'keywords' => ['eng-US' => 'Updated tag US', 'eng-GB' => 'Updated tag'],
                        'remoteId' => '123456remote-id',
                        'mainLanguageCode' => 'eng-US',
                        'alwaysAvailable' => true,
                        'languageIds' => [2, 4],
                    ],
                ),
            );

        $tag = $handler->update(
            new UpdateStruct(
                [
                    'keywords' => ['eng-US' => 'Updated tag US', 'eng-GB' => 'Updated tag'],
                    'remoteId' => '123456remote-id',
                    'mainLanguageCode' => 'eng-US',
                    'alwaysAvailable' => true,
                ],
            ),
            40,
        );

        $this->assertPropertiesCorrect(
            [
                'id' => 40,
                'keywords' => ['eng-US' => 'Updated tag US', 'eng-GB' => 'Updated tag'],
                'remoteId' => '123456remote-id',
                'mainLanguageCode' => 'eng-US',
                'alwaysAvailable' => true,
                'languageIds' => [2, 4],
            ],
            $tag,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::addSynonym
     */
    public function testAddSynonym(): void
    {
        $handler = $this->getMockedTagsHandler(['load']);

        $this->gateway
            ->expects(self::once())
            ->method('getBasicTagData')
            ->with(21)
            ->willReturn(
                [
                    'id' => 21,
                    'parent_id' => 1,
                    'depth' => 2,
                    'path_string' => '/1/21/',
                ],
            );

        $this->gateway
            ->expects(self::once())
            ->method('createSynonym')
            ->with(
                new SynonymCreateStruct(
                    [
                        'mainTagId' => 21,
                        'mainLanguageCode' => 'eng-GB',
                        'keywords' => ['eng-GB' => 'New synonym'],
                        'remoteId' => '12345',
                        'alwaysAvailable' => true,
                    ],
                ),
                [
                    'id' => 21,
                    'parent_id' => 1,
                    'depth' => 2,
                    'path_string' => '/1/21/',
                ],
            )
            ->willReturn(95);

        $handler
            ->expects(self::once())
            ->method('load')
            ->with(95)
            ->willReturn(
                new Tag(
                    [
                        'id' => 95,
                        'parentTagId' => 1,
                        'mainTagId' => 21,
                        'keywords' => ['eng-GB' => 'New synonym'],
                        'depth' => 2,
                        'pathString' => '/1/95/',
                        'remoteId' => '12345',
                        'mainLanguageCode' => 'eng-GB',
                        'alwaysAvailable' => true,
                        'languageIds' => [4],
                    ],
                ),
            );

        $tag = $handler->addSynonym(
            new SynonymCreateStruct(
                [
                    'mainTagId' => 21,
                    'mainLanguageCode' => 'eng-GB',
                    'keywords' => ['eng-GB' => 'New synonym'],
                    'remoteId' => '12345',
                    'alwaysAvailable' => true,
                ],
            ),
        );

        $this->assertPropertiesCorrect(
            [
                'id' => 95,
                'parentTagId' => 1,
                'mainTagId' => 21,
                'keywords' => ['eng-GB' => 'New synonym'],
                'depth' => 2,
                'pathString' => '/1/95/',
                'remoteId' => '12345',
                'mainLanguageCode' => 'eng-GB',
                'alwaysAvailable' => true,
                'languageIds' => [4],
            ],
            $tag,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::convertToSynonym
     */
    public function testConvertToSynonym(): void
    {
        $handler = $this->getMockedTagsHandler(['loadTagInfo', 'loadSynonyms', 'load']);

        $tag = new TagInfo(
            [
                'id' => 16,
                'parentTagId' => 0,
            ],
        );

        $mainTagData = [
            'id' => 66,
        ];

        $synonyms = [
            new Tag(['id' => 95]),
            new Tag(['id' => 96]),
        ];

        $handler
            ->method('loadTagInfo')
            ->with(16)
            ->willReturn($tag);

        $this->gateway
            ->method('getBasicTagData')
            ->with(66)
            ->willReturn($mainTagData);

        $handler
            ->method('loadSynonyms')
            ->with(16)
            ->willReturn($synonyms);

        $returnMap = [];
        foreach ($synonyms as $synonym) {
            $returnMap[] = [$synonym->id, $mainTagData, null];
        }

        $this->gateway
            ->method('moveSynonym')
            ->willReturnMap($returnMap);

        $this->gateway
            ->expects(self::once())
            ->method('convertToSynonym')
            ->with(16, $mainTagData);

        $handler
            ->method('load')
            ->with(16)
            ->willReturn(
                new Tag(
                    [
                        'id' => 16,
                    ],
                ),
            );

        $synonym = $handler->convertToSynonym(16, 66);

        $this->assertPropertiesCorrect(
            [
                'id' => 16,
            ],
            $synonym,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::moveSubtree
     */
    public function testMoveSubtree(): void
    {
        $handler = $this->getMockedTagsHandler(['load']);

        $sourceData = [
            'id' => 42,
            'parent_id' => 21,
            'depth' => 3,
            'path_string' => '/1/21/42/',
        ];

        $destinationData = [
            'id' => 66,
            'parent_id' => 21,
            'path_string' => '/1/21/66/',
        ];

        $movedData = [
            'id' => 42,
            'parent_id' => 66,
            'depth' => 4,
            'path_string' => '/1/21/66/42/',
            'modified' => 12345,
        ];

        $this->gateway
            ->method('getBasicTagData')
            ->willReturnMap(
                [
                    [42, $sourceData],
                    [66, $destinationData],
                ]
            );

        $this->gateway
            ->expects(self::once())
            ->method('moveSubtree')
            ->with($sourceData, $destinationData);

        $handler
            ->expects(self::once())
            ->method('load')
            ->with($movedData['id'])
            ->willReturn(
                new Tag(
                    [
                        'id' => $movedData['id'],
                        'parentTagId' => $movedData['parent_id'],
                        'depth' => $movedData['depth'],
                        'pathString' => $movedData['path_string'],
                        'modificationDate' => $movedData['modified'],
                    ],
                ),
            );

        $movedTag = $handler->moveSubtree(42, 66);

        $this->assertPropertiesCorrect(
            [
                'id' => $movedData['id'],
                'parentTagId' => $movedData['parent_id'],
                'depth' => $movedData['depth'],
                'pathString' => $movedData['path_string'],
                'modificationDate' => $movedData['modified'],
            ],
            $movedTag,
        );
    }

    /**
     * @covers \Netgen\TagsBundle\Core\Persistence\Legacy\Tags\Handler::deleteTag
     */
    public function testDeleteTag(): void
    {
        $handler = $this->getMockedTagsHandler(['loadTagInfo']);

        $handler
            ->expects(self::once())
            ->method('loadTagInfo')
            ->with(40)
            ->willReturn(
                new TagInfo(
                    [
                        'id' => 40,
                        'parentTagId' => 21,
                    ],
                ),
            );

        $this->gateway
            ->expects(self::once())
            ->method('deleteTag')
            ->with(40);

        $handler->deleteTag(40);
    }

    private function getTagsHandler(): HandlerInterface
    {
        $this->gateway = $this->createMock(Gateway::class);

        $languageHandlerMock = (new LanguageHandlerMock())($this);

        $this->mapper = $this->getMockBuilder(Mapper::class)
            ->setConstructorArgs(
                [
                    $languageHandlerMock,
                    new MaskGenerator($languageHandlerMock),
                ],
            )->getMock();

        return new Handler($this->gateway, $this->mapper);
    }

    /**
     * @param list<non-empty-string> $mockedMethods
     */
    private function getMockedTagsHandler(array $mockedMethods): MockObject&Handler
    {
        $this->gateway = $this->createMock(Gateway::class);

        $languageHandlerMock = (new LanguageHandlerMock())($this);

        $this->mapper = $this->getMockBuilder(Mapper::class)
            ->setConstructorArgs(
                [
                    $languageHandlerMock,
                    new MaskGenerator($languageHandlerMock),
                ],
            )->getMock();

        return $this->getMockBuilder(Handler::class)
            ->onlyMethods($mockedMethods)
            ->setConstructorArgs([$this->gateway, $this->mapper])
            ->getMock();
    }
}
