<?php

/**
 * @copyright Copyright (C) Ibexa AS. All rights reserved.
 * @license For full copyright and license information view LICENSE file distributed with this source code.
 */

namespace Ibexa\Tests\HttpCache\ContextProvider;

use FOS\HttpCache\UserContext\UserContext;
use Ibexa\Contracts\Core\Repository\LocationService;
use Ibexa\Contracts\Core\Repository\RoleService;
use Ibexa\Contracts\Core\Repository\UserService;
use Ibexa\Contracts\Core\Repository\Values\Content\ContentInfo;
use Ibexa\Contracts\Core\Repository\Values\User\Limitation;
use Ibexa\Contracts\Core\Repository\Values\User\Limitation\RoleLimitation;
use Ibexa\Contracts\Core\Repository\Values\User\Limitation\SubtreeLimitation;
use Ibexa\Contracts\Core\Repository\Values\User\Role;
use Ibexa\Contracts\Core\Repository\Values\User\User as APIUser;
use Ibexa\Contracts\Core\Repository\Values\User\UserReference;
use Ibexa\Core\Repository\Permission\PermissionResolver;
use Ibexa\Core\Repository\Repository;
use Ibexa\Core\Repository\Values\Content\Location;
use Ibexa\Core\Repository\Values\Content\VersionInfo;
use Ibexa\Core\Repository\Values\User\Policy;
use Ibexa\Core\Repository\Values\User\Role as RoleValue;
use Ibexa\Core\Repository\Values\User\UserRoleAssignment;
use Ibexa\HttpCache\ContextProvider\RoleIdentify;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\MockObject\Stub;
use PHPUnit\Framework\TestCase;

/**
 * Class RoleIdentify test.
 */
class RoleIdentifyTest extends TestCase
{
    private Repository & Stub $repository;

    private RoleService & MockObject $roleServiceMock;

    protected function setUp(): void
    {
        parent::setUp();
        $this->roleServiceMock = $this->createMock(RoleService::class);

        $this->repository = self::createStub(Repository::class);
        $this->repository
            ->method('getRoleService')
            ->willReturn($this->roleServiceMock);
        $this->repository
            ->method('sudo')
            ->willReturnCallback(function (callable $callback) {
                return $callback($this->repository);
            });
    }

    public function testSetIdentity(): void
    {
        $user = self::createStub(APIUser::class);
        $userReference = self::createStub(UserReference::class);
        $userContext = new UserContext();

        $permissionResolver = self::createStub(PermissionResolver::class);
        $permissionResolver
            ->method('getCurrentUserReference')
            ->willReturn($userReference);

        $this->repository
            ->method('getPermissionResolver')
            ->willReturn($permissionResolver);

        $userService = self::createStub(UserService::class);
        $userService
            ->method('loadUser')
            ->willReturn($user);

        $roleId1 = 123;
        $roleId2 = 456;
        $roleId3 = 789;
        $limitationForRole2 = $this->generateLimitationMock(
            [
                'limitationValues' => ['/1/2', '/1/2/43'],
            ]
        );
        $limitationForRole3 = $this->generateLimitationMock(
            [
                'limitationValues' => ['foo', 'bar'],
            ]
        );
        $returnedRoleAssignments = [
            $this->generateRoleAssignmentMock(
                [
                    'role' => $this->generateRoleMock(
                        [
                            'id' => $roleId1,
                        ]
                    ),
                ]
            ),
            $this->generateRoleAssignmentMock(
                [
                    'role' => $this->generateRoleMock(
                        [
                            'id' => $roleId2,
                        ]
                    ),
                    'limitation' => $limitationForRole2,
                ]
            ),
            $this->generateRoleAssignmentMock(
                [
                    'role' => $this->generateRoleMock(
                        [
                            'id' => $roleId3,
                        ]
                    ),
                    'limitation' => $limitationForRole3,
                ]
            ),
        ];

        $this->roleServiceMock
            ->expects(self::once())
            ->method('getRoleAssignmentsForUser')
            ->with($user, true)
            ->willReturn($returnedRoleAssignments);

        self::assertSame([], $userContext->getParameters());
        $contextProvider = new RoleIdentify(
            $this->repository,
            $permissionResolver,
            $userService
        );
        $contextProvider->updateUserContext($userContext);
        $userContextParams = $userContext->getParameters();
        self::assertArrayHasKey('roleIdList', $userContextParams);
        self::assertSame([$roleId1, $roleId2, $roleId3], $userContextParams['roleIdList']);
        self::assertArrayHasKey('roleLimitationList', $userContextParams);
        $limitationIdentifierForRole2 = \get_class($limitationForRole2);
        $limitationIdentifierForRole3 = \get_class($limitationForRole3);
        self::assertSame(
            [
                "$roleId2-$limitationIdentifierForRole2" => ['/1/2', '/1/2/43'],
                "$roleId3-$limitationIdentifierForRole3" => ['foo', 'bar'],
            ],
            $userContextParams['roleLimitationList']
        );
    }

    /**
     * @return iterable<string, array{list<array{string, string, list<string>}>, bool}>
     */
    public static function policies(): iterable
    {
        return [
            'section' => [[['content', 'read', ['Section']]], false],
            'owner' => [[['content', 'read', ['Owner']]], true],
            'group' => [[['content', 'read', ['Section', 'Group']]], true],
            'owner of embedded content' => [[['content', 'read', ['Section']], ['content', 'view_embed', ['Owner']]], true],
            'owner, for editing only' => [[['content', 'edit', ['Owner']]], false],
            'owner beside unlimited' => [[['content', 'read', ['Owner']], ['content', 'read', []]], false],
            'owner beside everything' => [[['content', 'read', ['Owner']], ['*', '*', []]], false],
        ];
    }

    /**
     * @dataProvider policies
     *
     * @param list<array{string, string, list<string>}> $policies
     */
    public function testUserInTheHash(
        array $policies,
        bool $expected
    ): void {
        $list = [];
        foreach ($policies as list($module, $function, $identifiers)) {
            $limitations = [];
            foreach ($identifiers as $identifier) {
                $limitation = $this->createMock(Limitation::class);
                $limitation->method('getIdentifier')->willReturn($identifier);
                $limitations[] = $limitation;
            }
            $list[] = new Policy(['module' => $module, 'function' => $function, 'limitations' => $limitations]);
        }

        $parameters = $this->parametersFor([new UserRoleAssignment(['role' => new RoleValue(['id' => 5, 'policies' => $list])])]);

        $this->assertSame($expected ? 14 : null, $parameters['userId'] ?? null);
        $this->assertSame($expected ? [12] : null, $parameters['userGroupLocationIds'] ?? null);
        $this->assertSame([5], $parameters['roleIdList']);
        $this->assertSame([], $parameters['roleLimitationList']);
    }

    public function testGroupsOfTheUserInTheHash(): void
    {
        $limitation = self::createStub(Limitation::class);
        $limitation->method('getIdentifier')->willReturn('Group');
        $policy = new Policy(['module' => 'content', 'function' => 'read', 'limitations' => [$limitation]]);
        $assignments = [new UserRoleAssignment(['role' => new RoleValue(['id' => 5, 'policies' => [$policy]])])];

        $parameters = $this->parametersFor($assignments, [45, 12]);

        $this->assertSame(14, $parameters['userId']);
        $this->assertSame([12, 45], $parameters['userGroupLocationIds']);
    }

    public function testRoleAssignedTwice(): void
    {
        $role = new RoleValue(['id' => 5, 'policies' => []]);
        $parameters = $this->parametersFor([
            new UserRoleAssignment(['role' => $role, 'limitation' => new SubtreeLimitation(['limitationValues' => ['/1/2/']])]),
            new UserRoleAssignment(['role' => $role, 'limitation' => new SubtreeLimitation(['limitationValues' => ['/1/5/']])]),
        ]);

        $this->assertSame(['5-Subtree' => ['/1/2/', '/1/5/']], $parameters['roleLimitationList']);
    }

    /**
     * @param list<UserRoleAssignment> $assignments
     * @param list<int> $groups locations of the groups
     *
     * @return array<string, mixed>
     */
    private function parametersFor(
        array $assignments,
        array $groups = [12]
    ): array {
        $user = $this->createStub(APIUser::class);
        $user->method('getUserId')->willReturn(14);
        $user->method('getVersionInfo')->willReturn(new VersionInfo(['contentInfo' => new ContentInfo(['id' => 14])]));
        $locations = [];
        foreach ($groups as $group) {
            $locations[] = new Location(['parentLocationId' => $group]);
        }
        $locationService = self::createStub(LocationService::class);
        $locationService->method('loadLocations')->willReturn($locations);
        $this->repository->method('getLocationService')->willReturn($locationService);
        $userService = $this->createStub(UserService::class);
        $userService->method('loadUser')->willReturn($user);
        $provider = new RoleIdentify($this->repository, $this->createStub(PermissionResolver::class), $userService);
        $this->roleServiceMock->expects($this->once())->method('getRoleAssignmentsForUser')->willReturn($assignments);
        $context = new UserContext();
        $provider->updateUserContext($context);

        return $context->getParameters();
    }

    /**
     * @param array<string, mixed> $properties
     */
    private function generateRoleAssignmentMock(array $properties = []): UserRoleAssignment
    {
        return $this
            ->getMockBuilder(UserRoleAssignment::class)
            ->setConstructorArgs([$properties])
            ->getMockForAbstractClass();
    }

    /**
     * @param array<string, mixed> $properties
     */
    private function generateRoleMock(array $properties = []): Role
    {
        return $this
            ->getMockBuilder(Role::class)
            ->setConstructorArgs([$properties])
            ->getMockForAbstractClass();
    }

    /**
     * @param array<string, mixed> $properties
     */
    private function generateLimitationMock(array $properties = []): RoleLimitation
    {
        $limitationMock = $this
            ->getMockBuilder(RoleLimitation::class)
            ->setConstructorArgs([$properties])
            ->getMockForAbstractClass();
        $limitationMock
            ->expects(self::any())
            ->method('getIdentifier')
            ->willReturn(\get_class($limitationMock));

        return $limitationMock;
    }
}
