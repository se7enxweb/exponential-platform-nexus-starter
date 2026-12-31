<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig\Components;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\ExposeInTemplate;

#[AsTwigComponent('ibexa:alert')]
final class Alert extends AbstractComponent
{
    private const array ICONS = [
        'success' => 'check-circle',
        'warning' => 'alert-warning',
        'error' => 'alert-error',
        'info' => 'info-rounded',
    ];

    public string $type;

    public string $variant;

    public string|\Stringable|null $title;

    public ?string $icon;

    #[ExposeInTemplate('icon_path')]
    public ?string $iconPath;

    #[ExposeInTemplate('is_dismissible')]
    public bool $isDismissible;

    public ?string $role;

    #[ExposeInTemplate('icon_name')]
    public function getIconName(): string
    {
        return $this->icon ?? self::ICONS[$this->type];
    }

    #[ExposeInTemplate('resolved_role')]
    public function getResolvedRole(): string
    {
        return $this->role ?? (in_array($this->type, ['error', 'warning'], true) ? 'alert' : 'status');
    }

    protected function defineProperties(OptionsResolver $resolver): void
    {
        $resolver->define('type')->required()->allowedTypes('string')->allowedValues(...array_keys(self::ICONS));
        $resolver->define('variant')->default('floating')->allowedTypes('string')->allowedValues('floating', 'local', 'toast');
        $resolver->define('title')->default(null)->allowedTypes('null', 'string', \Stringable::class);
        $resolver->define('icon')->default(null)->allowedTypes('null', 'string');
        $resolver->define('iconPath')->default(null)->allowedTypes('null', 'string');
        $resolver->define('isDismissible')->default(false)->allowedTypes('bool');
        $resolver->define('role')->default(null)->allowedValues(null, 'alert', 'status');
    }
}
