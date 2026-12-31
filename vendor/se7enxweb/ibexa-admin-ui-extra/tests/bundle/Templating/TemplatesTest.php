<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 */

declare(strict_types=1);

namespace Netgen\IbexaAdminUIExtra\Tests\Templating;

use Composer\InstalledVersions;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use ReflectionClass;
use Symfony\Component\Finder\Finder;
use Symfony\Component\HttpFoundation\Request;
use Throwable;
use Twig\Environment;
use Twig\Extension\ExtensionInterface;
use Twig\Loader\ArrayLoader;
use Twig\Source;

use function array_diff;
use function array_unique;
use function array_values;
use function class_exists;
use function dirname;
use function file_get_contents;
use function is_string;
use function method_exists;
use function preg_match;
use function preg_match_all;
use function preg_replace;
use function property_exists;
use function sprintf;
use function str_ends_with;
use function str_starts_with;

/**
 * Compares what the templates use with what the installed packages offer.
 */
final class TemplatesTest extends TestCase
{
    private const VIEWS = __DIR__ . '/../../../bundle/Resources/views';

    private static ?Environment $twig = null;

    #[DataProvider('provideTemplates')]
    public function testFunctionsFiltersAndTagsExist(string $path): void
    {
        $twig = self::$twig ??= $this->createTwig();
        $twig->parse($twig->tokenize(new Source((string) file_get_contents($path), $path)));

        // An unknown name would have thrown an exception
        $this->addToAssertionCount(1);
    }

    #[DataProvider('provideTemplates')]
    public function testBlocksExistInTheParent(string $path): void
    {
        $code = (string) file_get_contents($path);
        $parent = $this->getParent($code);

        if ($parent === null) {
            $this->expectNotToPerformAssertions();

            return;
        }

        $known = [];

        while ($parent !== null) {
            $parentPath = $this->findTemplate($parent);

            if ($parentPath === null) {
                self::markTestSkipped(sprintf('The package with %s is not installed.', $parent));
            }

            $parentCode = (string) file_get_contents($parentPath);
            $known = [...$known, ...$this->getMatches('/\{%-? *block (\w+)/', $parentCode)];
            $parent = $this->getParent($parentCode);
        }

        // Blocks inside an embed tag belong to the embedded template
        $ownCode = (string) preg_replace('/\{%-? *embed .*?\{%-? *endembed/s', '', $code);

        self::assertSame([], array_values(array_diff($this->getMatches('/\{%-? *block (\w+)/', $ownCode), $known)));
    }

    #[DataProvider('provideTemplates')]
    public function testComponentGroupsExist(string $path): void
    {
        $pattern = '/ibexa_twig_component_group\(\s*[\'"]([\w-]+)/';
        $known = [];

        foreach ($this->findViews() as $file) {
            $known = [...$known, ...$this->getMatches($pattern, $file->getContents())];
        }

        self::assertNotSame([], $known);
        self::assertSame([], array_values(array_diff($this->getMatches($pattern, (string) file_get_contents($path)), $known)));
    }

    #[DataProvider('provideTemplates')]
    public function testMembersOfTheRequestExist(string $path): void
    {
        $missing = [];

        foreach ($this->getMatches('/app\.request\.(\w+)/', (string) file_get_contents($path)) as $name) {
            if (!property_exists(Request::class, $name) && !method_exists(Request::class, $name) && !method_exists(Request::class, 'get' . $name)) {
                $missing[] = $name;
            }
        }

        self::assertSame([], $missing);
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideTemplates(): iterable
    {
        foreach ((new Finder())->files()->in(self::VIEWS)->name('*.twig')->sortByName() as $file) {
            yield $file->getRelativePathname() => [$file->getPathname()];
        }
    }

    /**
     * Knows the functions, filters, tests and tags of this package and of all installed Twig extensions. They are only
     * parsed and never called, so the extensions get stubs instead of their services.
     */
    private function createTwig(): Environment
    {
        $twig = new Environment(new ArrayLoader());
        $files = (new Finder())->files()->in([$this->getVendorDirectory(), dirname(self::VIEWS, 2)])->name('*Extension.php')->notPath('#(^|/)tests?/#i')
            ->contains('/extends AbstractExtension|implements .*ExtensionInterface/');

        foreach ($files as $file) {
            $extension = $this->createExtension($file->getContents());

            foreach (['getFunctions' => 'addFunction', 'getFilters' => 'addFilter', 'getTests' => 'addTest', 'getTokenParsers' => 'addTokenParser'] as $getter => $adder) {
                try {
                    foreach ($extension?->{$getter}() ?? [] as $item) {
                        $twig->{$adder}($item);
                    }
                } catch (Throwable) {
                    // This extension needs its services even to name what it offers
                }
            }
        }

        return $twig;
    }

    private function createExtension(string $code): ?ExtensionInterface
    {
        if (preg_match('/^namespace ([\w\\\\]+);/m', $code, $namespace) !== 1 || preg_match('/^(?:final |readonly )*class (\w+)/m', $code, $class) !== 1) {
            return null;
        }

        try {
            $class = new ReflectionClass($namespace[1] . '\\' . $class[1]);
            $extension = $this->createWithStubs($class);
        } catch (Throwable) {
            return null;
        }

        return $extension instanceof ExtensionInterface ? $extension : null;
    }

    /**
     * @param ReflectionClass<object> $class
     */
    private function createWithStubs(ReflectionClass $class): object
    {
        try {
            $arguments = [];

            foreach ($class->getConstructor()?->getParameters() ?? [] as $parameter) {
                if ($parameter->isOptional()) {
                    break;
                }

                $arguments[] = $this->createArgument((string) $parameter->getType());
            }

            return $class->newInstanceArgs($arguments);
        } catch (Throwable) {
            return $class->newInstanceWithoutConstructor();
        }
    }

    private function createArgument(string $type): mixed
    {
        return match (true) {
            str_starts_with($type, '?') => null,
            $type === 'array', $type === 'iterable' => [],
            $type === 'string' => '',
            $type === 'bool' => false,
            $type === 'int', $type === 'float' => 0,
            class_exists($type) && (new ReflectionClass($type))->isFinal() => (new ReflectionClass($type))->newInstanceWithoutConstructor(),
            default => $this->createStub($type),
        };
    }

    private function getParent(string $code): ?string
    {
        return preg_match('/\{% *extends [\'"]([^\'"]+)/', $code, $matches) === 1 ? $matches[1] : null;
    }

    /**
     * Finds a template such as "@admin/section/list.html.twig" in the installed packages.
     */
    private function findTemplate(string $name): ?string
    {
        $path = (string) preg_replace('/^@\w+\//', '', $name);

        foreach ($this->findViews() as $file) {
            if ($file->getRelativePathname() === $path || str_ends_with($file->getPathname(), '/themes/admin/' . $path)) {
                return $file->getPathname();
            }
        }

        return null;
    }

    private function findViews(): Finder
    {
        return (new Finder())->files()->in($this->getVendorDirectory() . '/*/*/src/bundle/Resources/views/themes/admin')->name('*.twig');
    }

    private function getVendorDirectory(): string
    {
        $path = InstalledVersions::getInstallPath('se7enxweb/admin-ui');
        self::assertTrue(is_string($path));

        return dirname($path, 2);
    }

    /**
     * @return list<string>
     */
    private function getMatches(string $pattern, string $code): array
    {
        preg_match_all($pattern, $code, $matches);

        return array_values(array_unique($matches[1]));
    }
}
