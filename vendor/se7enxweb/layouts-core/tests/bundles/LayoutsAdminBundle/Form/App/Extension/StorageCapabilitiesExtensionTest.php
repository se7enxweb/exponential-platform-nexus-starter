<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Tests\Form\App\Extension;

use Netgen\Bundle\LayoutsAdminBundle\Form\App\Extension\StorageCapabilitiesExtension;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\Collection\QueryType\QueryType;
use Netgen\Layouts\Layout\Form\CreateType as LayoutCreateType;
use Netgen\Layouts\Layout\Form\EditType as LayoutEditType;
use Netgen\Layouts\Persistence\Storage\StorageCapabilities;
use Netgen\Layouts\Persistence\Storage\StorageSelector;
use Netgen\Layouts\Tests\Persistence\Exponential\TestCaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\Forms;
use Symfony\Component\Yaml\Yaml;

use function array_keys;

#[CoversClass(StorageCapabilitiesExtension::class)]
final class StorageCapabilitiesExtensionTest extends TestCase
{
    use TestCaseTrait;

    protected function setUp(): void
    {
        $this->createExponentialDatabase();
    }

    protected function tearDown(): void
    {
        $this->closeExponentialDatabase();
    }

    public function testPlatformStorageDisablesNothing(): void
    {
        $builder = $this->buildForm(StorageSelector::STORAGE_PLATFORM, ['query' => $this->createQuery('ibexa_content_tags')]);

        foreach (['name', 'description', 'view_type', 'item_view_type', 'offset', 'limit', 'parameters'] as $field) {
            self::assertFalse($builder->get($field)->getDisabled(), $field);
        }
    }

    public function testFieldsWhichExponentialCannotStoreAreDisabled(): void
    {
        $builder = $this->buildForm(StorageSelector::STORAGE_EXPONENTIAL, []);

        self::assertTrue($builder->get('description')->getDisabled());

        foreach (['name', 'view_type', 'offset', 'limit'] as $field) {
            self::assertFalse($builder->get($field)->getDisabled(), $field);
        }

        self::assertFalse($builder->get('parameters')->get('title')->getDisabled());
    }

    public function testParametersOfQueriesWhichExponentialDoesNotRunAreDisabled(): void
    {
        $builder = $this->buildForm(StorageSelector::STORAGE_EXPONENTIAL, ['query' => $this->createQuery('ibexa_content_search')]);

        self::assertFalse($builder->get('parameters')->get('title')->getDisabled());

        $builder = $this->buildForm(StorageSelector::STORAGE_EXPONENTIAL, ['query' => $this->createQuery('ibexa_content_tags')]);

        self::assertTrue($builder->get('parameters')->get('title')->getDisabled());
    }

    public function testDisabledFieldKeepsItsValue(): void
    {
        $form = $this->buildForm(StorageSelector::STORAGE_EXPONENTIAL, [])->getForm();
        $form->submit(['name' => 'New name', 'description' => 'new']);

        self::assertSame('New name', $form->getData()['name']);
        self::assertSame('old', $form->getData()['description']);
    }

    public function testParametersWithASingleValueInExponentialAreDisabled(): void
    {
        $parameters = $this->buildForm(StorageSelector::STORAGE_EXPONENTIAL, ['query' => $this->createQuery('content_by_topic')])->get('parameters');

        self::assertTrue($parameters->get('query_type')->getDisabled());
        self::assertTrue($parameters->get('use_current_location')->get('_self')->getDisabled());
        self::assertFalse($parameters->get('use_current_location')->get('parent_location_id')->getDisabled());
        self::assertFalse($parameters->get('title')->getDisabled());
    }

    public function testOnlyLayoutTypesOfExponentialAreOffered(): void
    {
        self::assertSame(['layout_1', 'hero'], $this->getOfferedLayoutTypes(StorageSelector::STORAGE_EXPONENTIAL));
        self::assertSame(['layout_1', 'hero', 'project_type'], $this->getOfferedLayoutTypes(StorageSelector::STORAGE_PLATFORM));
    }

    /**
     * Symfony 3.4 supports a single form type for each extension.
     */
    public function testEveryFormTypeHasAService(): void
    {
        $services = Yaml::parseFile(
            __DIR__ . '/../../../../../../bundles/LayoutsAdminBundle/Resources/config/services/forms.yaml',
        )['services'];

        $extendedTypes = [];
        foreach ($services as $service) {
            if ($service['class'] === StorageCapabilitiesExtension::class) {
                $extension = new StorageCapabilitiesExtension(
                    new StorageCapabilities(new StorageSelector($this->gateway, StorageSelector::STORAGE_AUTO)),
                    $service['arguments'][1],
                );

                self::assertSame($extension->getExtendedType(), $service['tags'][0]['extended_type']);
                $extendedTypes[] = $extension->getExtendedType();
            }
        }

        self::assertSame(StorageCapabilitiesExtension::getExtendedTypes(), $extendedTypes);
    }

    /**
     * @return array<int, int|string>
     */
    private function getOfferedLayoutTypes(string $storage): array
    {
        $form = Forms::createFormFactory()->createBuilder()
            ->add('layoutType', ChoiceType::class, ['expanded' => true, 'choices' => ['layout_1', 'hero', 'project_type'], 'choice_name' => static fn (string $type): string => $type])
            ->getForm();

        $extension = new StorageCapabilitiesExtension(
            new StorageCapabilities(new StorageSelector($this->gateway, $storage), $this->gateway),
            LayoutCreateType::class,
        );

        $view = $form->createView();
        $extension->finishView($view, $form, []);

        return array_keys($view['layoutType']->children);
    }

    private function createQuery(string $type): Query
    {
        return Query::fromArray(['queryType' => QueryType::fromArray(['type' => $type])]);
    }

    /**
     * @param array<string, mixed> $options
     */
    private function buildForm(string $storage, array $options): FormBuilderInterface
    {
        $builder = Forms::createFormFactory()->createBuilder(FormType::class, ['name' => 'Name', 'description' => 'old']);
        foreach (['name', 'description', 'view_type', 'item_view_type', 'offset', 'limit'] as $field) {
            $builder->add($field, TextType::class);
        }

        $builder->add(
            $builder->create('parameters', FormType::class)
                ->add('title', TextType::class)
                ->add('query_type', TextType::class)
                ->add(
                    $builder->create('use_current_location', FormType::class)
                        ->add('_self', TextType::class)
                        ->add('parent_location_id', TextType::class),
                ),
        );

        $extension = new StorageCapabilitiesExtension(
            new StorageCapabilities(new StorageSelector($this->gateway, $storage)),
            LayoutEditType::class,
        );
        $extension->buildForm($builder, $options);

        return $builder;
    }
}
