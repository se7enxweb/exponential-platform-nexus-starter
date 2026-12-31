<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Form\App\Extension;

use Netgen\Bundle\LayoutsAdminBundle\Form\Admin\Type\CopyRuleType;
use Netgen\Layouts\API\Values\Collection\Query;
use Netgen\Layouts\Collection\Form\QueryEditType;
use Netgen\Layouts\Layout\Form\CopyType as LayoutCopyType;
use Netgen\Layouts\Layout\Form\CreateType as LayoutCreateType;
use Netgen\Layouts\Layout\Form\EditType as LayoutEditType;
use Netgen\Layouts\Persistence\Storage\StorageCapabilities;
use Symfony\Component\Form\AbstractTypeExtension;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;

use function array_keys;

/**
 * Disables the fields which the storage of the layouts cannot store. Disabled fields keep their value.
 *
 * Symfony 3.4 supports a single form type for each extension, so there is one service for each of the types.
 */
final class StorageCapabilitiesExtension extends AbstractTypeExtension
{
    /**
     * Fields by the change which they make.
     */
    private const array FIELDS = [
        'description' => 'nglayouts:layout:edit_description',
        'layout_description' => 'nglayouts:layout:edit_description',
    ];

    public function __construct(
        private StorageCapabilities $storageCapabilities,
        private string $extendedType,
    ) {}

    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        foreach (self::FIELDS as $field => $change) {
            if ($builder->has($field) && !$this->storageCapabilities->supports($change)) {
                $this->disable($builder->get($field));
            }
        }

        $query = $options['query'] ?? null;
        if ($query instanceof Query && $builder->has('parameters')) {
            $queryType = $query->queryType->type;

            $this->storageCapabilities->supportsQueryType($queryType) ?
                $this->disableQueryParameters($builder->get('parameters'), $queryType) :
                $this->disable($builder->get('parameters'));
        }
    }

    /**
     * Layout types which Exponential does not know are not offered.
     */
    public function finishView(FormView $view, FormInterface $form, array $options): void
    {
        if (!isset($view['layoutType'])) {
            return;
        }

        foreach (array_keys($view['layoutType']->children) as $layoutType) {
            if (!$this->storageCapabilities->supportsLayoutType((string) $layoutType)) {
                unset($view['layoutType'][$layoutType]);
            }
        }
    }

    public function getExtendedType(): string
    {
        return $this->extendedType;
    }

    public static function getExtendedTypes(): iterable
    {
        return [
            LayoutEditType::class,
            LayoutCreateType::class,
            LayoutCopyType::class,
            QueryEditType::class,
            CopyRuleType::class,
        ];
    }

    private function disableQueryParameters(FormBuilderInterface $builder, string $queryType): void
    {
        foreach ($builder->all() as $child) {
            $isSupported = $this->storageCapabilities->supportsQueryParameter($queryType, $child->getName());

            if ($child->has('_self')) {
                // The parameters in a compound parameter have their own values
                if (!$isSupported) {
                    $this->disable($child->get('_self'));
                }

                $this->disableQueryParameters($child, $queryType);
            } elseif (!$isSupported) {
                $this->disable($child);
            }
        }
    }

    private function disable(FormBuilderInterface $builder): void
    {
        $builder->setDisabled(true);

        foreach ($builder->all() as $child) {
            $this->disable($child);
        }
    }
}
