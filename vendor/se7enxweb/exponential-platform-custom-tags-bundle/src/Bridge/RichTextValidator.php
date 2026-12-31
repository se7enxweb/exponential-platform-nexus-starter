<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

declare(strict_types=1);

namespace Exponential\Platform\CustomTags\Bridge;

use DOMDocument;
use Exponential\Platform\CustomTags\Validation\DocumentValidator;
use Ibexa\Contracts\FieldTypeRichText\RichText\ValidatorInterface;

/**
 * Hooks the library's document validator into the rich text input validation of this generation.
 * Generation-specific (the interface moved between lines); the checks themselves live in DocumentValidator.
 */
final class RichTextValidator implements ValidatorInterface
{
    public function __construct(private readonly DocumentValidator $validator, private readonly bool $enabled = true)
    {
    }

    public function validateDocument(DOMDocument $xmlDocument): array
    {
        return $this->enabled ? $this->validator->validateDocument($xmlDocument) : [];
    }
}
