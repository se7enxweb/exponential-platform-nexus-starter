<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
declare(strict_types=1);

namespace Ibexa\DesignSystemTwig\Twig;

use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

/**
 * Gives project templates the names of the templates of this package, whatever design is active.
 */
final class TemplateNameExtension extends AbstractExtension
{
    private const string DIRECTORY = '@IbexaDesignSystemTwig/themes/standard/design_system/';

    public function getFunctions(): array
    {
        return [
            new TwigFunction('ids_get', $this->getTemplateName(...)),
        ];
    }

    public function getTemplateName(string $name): string
    {
        $subdirectory = str_starts_with($name, 'macros/') ? '' : 'components/';

        return self::DIRECTORY . $subdirectory . $name . '.html.twig';
    }
}
