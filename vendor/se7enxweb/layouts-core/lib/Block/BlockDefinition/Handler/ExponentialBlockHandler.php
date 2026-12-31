<?php

declare(strict_types=1);

namespace Netgen\Layouts\Block\BlockDefinition\Handler;

use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Block\BlockDefinition\BlockDefinitionHandler;
use Netgen\Layouts\Block\DynamicParameters;
use Netgen\Layouts\Exception\Item\ItemException;
use Netgen\Layouts\Item\CmsItemInterface;
use Netgen\Layouts\Item\CmsItemLoaderInterface;
use Netgen\Layouts\Parameters\ParameterBuilderInterface;
use Netgen\Layouts\Parameters\ParameterType;

use function array_map;
use function explode;
use function in_array;
use function mb_strtolower;
use function mb_trim;
use function preg_match;
use function preg_split;
use function str_replace;
use function ucfirst;

use const PREG_SPLIT_NO_EMPTY;

/**
 * Handler of the simple blocks which come with Exponential Layouts and have no other counterpart. It has the
 * parameters which Exponential stores for them, so such a block can be shown without anything in the application.
 */
final class ExponentialBlockHandler extends BlockDefinitionHandler
{
    private const string TEXT_LINE = ParameterType\TextLineType::class;

    private const string TEXT = ParameterType\TextType::class;

    private const string INTEGER = ParameterType\IntegerType::class;

    private const array COMPONENT = [
        'title' => [self::TEXT_LINE, null, true],
        'level' => [self::TEXT_LINE, null, false],
        'content' => [self::TEXT, null, true],
        'image_url' => [self::TEXT_LINE, null, false],
        'image_node' => [self::TEXT_LINE, null, false],
        'image_alt' => [self::TEXT_LINE, null, true],
        'link_text' => [self::TEXT_LINE, null, true],
        'link_url' => [self::TEXT_LINE, null, false],
    ];

    /**
     * Type, default value and if the parameter can be translated, by block and name of the parameter.
     */
    private const array PARAMETERS = [
        'image' => [
            'image_url' => [self::TEXT_LINE, null, false],
            'image_node' => [self::TEXT_LINE, null, false],
            'alt' => [self::TEXT_LINE, null, true],
            'link' => [self::TEXT_LINE, null, false],
        ],
        'spacer' => ['height' => [self::INTEGER, 32, false]],
        'divider' => [
            'style' => [self::TEXT_LINE, 'solid', false],
            'margin' => [self::INTEGER, 16, false],
        ],
        'card' => [
            'title' => [self::TEXT_LINE, null, true],
            'image_url' => [self::TEXT_LINE, null, false],
            'image_node' => [self::TEXT_LINE, null, false],
            'content' => [self::TEXT, null, true],
            'link_url' => [self::TEXT_LINE, null, false],
            'link_label' => [self::TEXT_LINE, 'Read more', true],
        ],
        'alert' => [
            'message' => [self::TEXT, null, true],
            'type' => [self::TEXT_LINE, 'info', false],
        ],
        'badge' => [
            'label' => [self::TEXT_LINE, null, true],
            'style' => [self::TEXT_LINE, 'primary', false],
            'link' => [self::TEXT_LINE, null, false],
        ],
        'progress' => [
            'value' => [self::INTEGER, 0, false],
            'label' => [self::TEXT_LINE, null, true],
        ],
        'accordion' => [
            'items' => [self::TEXT, null, true],
            'open_first' => [ParameterType\BooleanType::class, true, false],
        ],
        'tabs' => ['items' => [self::TEXT, null, true]],
        'quote' => [
            'quote' => [self::TEXT, null, true],
            'author' => [self::TEXT_LINE, null, true],
            'source' => [self::TEXT_LINE, null, true],
            'align' => [self::TEXT_LINE, 'left', false],
        ],
        'single' => ['node_id' => [self::INTEGER, null, false]],
        'hero' => self::COMPONENT,
        'about' => self::COMPONENT,
        'lead' => self::COMPONENT,
        'features' => self::COMPONENT + ['items' => [self::TEXT, null, true]],
    ];

    private const array LINK_SCHEMES = ['http', 'https', 'mailto', 'tel'];

    public function __construct(
        private CmsItemLoaderInterface $itemLoader,
        private string $blockIdentifier,
    ) {}

    public function buildParameters(ParameterBuilderInterface $builder): void
    {
        foreach (self::PARAMETERS[$this->blockIdentifier] as $name => [$type, $defaultValue, $isTranslatable]) {
            $builder->add(
                $name,
                $type,
                [
                    'default_value' => $defaultValue,
                    'translatable' => $isTranslatable,
                    'label' => ucfirst(str_replace('_', ' ', $name)),
                ],
            );
        }
    }

    public function getDynamicParameters(DynamicParameters $params, Block $block): void
    {
        $value = static fn (string $name): string => $block->hasParameter($name) ? mb_trim((string) $block->getParameter($name)->value) : '';

        $params['link'] = fn (): string => $this->getAddress($value($block->hasParameter('link_url') ? 'link_url' : 'link'));
        $params['image'] = fn (): string => $this->getAddress($value('image_url'));
        $params['item'] = fn (): ?CmsItemInterface => $this->getItem((int) $value($block->hasParameter('node_id') ? 'node_id' : 'image_node'));
        $params['entries'] = fn (): array => $this->getEntries($value('items'));
    }

    /**
     * Returns the address, or an empty string if it is not one that is safe in a link.
     */
    private function getAddress(string $address): string
    {
        if ($address === '' || preg_match('/[\x00-\x20]/', $address) === 1) {
            return '';
        }

        if (preg_match('~^([^/?#]*?):~', $address, $matches) === 1) {
            return in_array(mb_strtolower($matches[1]), self::LINK_SCHEMES, true) ? $address : '';
        }

        // Exponential stores addresses of its own site without the first slash
        return in_array($address[0], ['/', '#', '?'], true) ? $address : '/' . $address;
    }

    private function getItem(int $locationId): ?CmsItemInterface
    {
        if ($locationId <= 0) {
            return null;
        }

        try {
            return $this->itemLoader->load($locationId, 'ibexa_location');
        } catch (ItemException) {
            return null;
        }
    }

    /**
     * The entries are stored as lines, with the title and the text separated by "|".
     *
     * @return array<int, array{title: string, text: string}>
     */
    private function getEntries(string $value): array
    {
        if ($value === '') {
            return [];
        }

        $entries = [];
        foreach ((array) preg_split('/\R/', $value, -1, PREG_SPLIT_NO_EMPTY) as $line) {
            [$title, $text] = array_map('mb_trim', explode('|', (string) $line, 2)) + ['', ''];
            if ($title !== '' || $text !== '') {
                $entries[] = ['title' => $title, 'text' => $text];
            }
        }

        return $entries;
    }
}
