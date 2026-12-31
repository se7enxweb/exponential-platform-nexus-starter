<?php

/**
 * Checks every translation file of this package: the file can be read, every text has a key that is used once,
 * and a translation has the same placeholders as its English text.
 *
 * Usage: php tests/check-translations.php [folder]
 *
 * @copyright Copyright (C) 1998 - 2026 7x. All rights reserved.
 * @license GNU General Public License v2.0 or any later version
 */
declare(strict_types=1);

// The languages of the translation service that hold markers instead of texts.
const MARKER_LANGUAGES = ['ach_UG'];

/**
 * Names of the placeholders in a text: %name%, {{ name }} and the arguments of the ICU message format, such as
 * {name} and {count, plural, one {...} other {...}}. The texts inside an argument are read as well.
 *
 * @return string[]
 */
function placeholders(string $text): array
{
    $names = [];
    if (preg_match_all('/%([A-Za-z_][\w.\-]*)%/', $text, $matches)) {
        foreach ($matches[1] as $name) {
            $names['%' . $name . '%'] = true;
        }
    }
    if (preg_match_all('/\{\{\s*([\w.]+)\s*\}\}/', $text, $matches)) {
        foreach ($matches[1] as $name) {
            $names['{{ ' . $name . ' }}'] = true;
        }
    }
    // {{ name }} is counted above, and {1} at the start of a plural form is a number and not a placeholder
    $rest = (string)preg_replace(['/\{\{.*?\}\}/s', '/(^|\|)\s*\{\s*-?\d+(\s*,\s*-?\d+)*\s*\}/'], ['', '$1'], $text);
    foreach (messageArguments($rest) as $name) {
        $names['{' . $name . '}'] = true;
    }
    $names = array_keys($names);
    sort($names);

    return $names;
}

/**
 * @return string[]
 */
function messageArguments(string $text): array
{
    $names = [];
    for ($i = 0, $length = strlen($text); $i < $length; ++$i) {
        if ($text[$i] !== '{') {
            continue;
        }
        $end = closingBrace($text, $i);
        if ($end === null) {
            break;
        }
        $inner = substr($text, $i + 1, $end - $i - 1);
        $i = $end;
        if (preg_match('/^\s*(\w+)\s*(?:,\s*(\w+)\s*(?:,(.*))?)?$/s', $inner, $matches) !== 1) {
            continue;
        }
        $names[] = $matches[1];
        if (!in_array($matches[2] ?? '', ['plural', 'select', 'selectordinal'], true)) {
            continue;
        }
        // The forms: a keyword and a text in braces. The text is a message of its own.
        $forms = $matches[3] ?? '';
        for ($j = 0, $formsLength = strlen($forms); $j < $formsLength; ++$j) {
            if ($forms[$j] !== '{' || ($formEnd = closingBrace($forms, $j)) === null) {
                continue;
            }
            $names = array_merge($names, messageArguments(substr($forms, $j + 1, $formEnd - $j - 1)));
            $j = $formEnd;
        }
    }

    return $names;
}

function closingBrace(string $text, int $start): ?int
{
    $depth = 0;
    for ($i = $start, $length = strlen($text); $i < $length; ++$i) {
        if ($text[$i] === '{') {
            ++$depth;
        } elseif ($text[$i] === '}' && --$depth === 0) {
            return $i;
        }
    }

    return null;
}

/**
 * @param string[] $errors
 *
 * @return array<string, array{source: string, target: ?string}>|null
 */
function readTexts(string $path, string $name, array &$errors): ?array
{
    $document = new DOMDocument();
    $previous = libxml_use_internal_errors(true);
    $loaded = $document->load($path, LIBXML_NONET);
    $error = libxml_get_last_error();
    libxml_clear_errors();
    libxml_use_internal_errors($previous);
    if (!$loaded || $document->documentElement === null) {
        $errors[] = sprintf('%s: cannot be read%s', $name, $error ? ', line ' . $error->line . ': ' . trim($error->message) : '');

        return null;
    }
    if ($document->documentElement->localName !== 'xliff') {
        $errors[] = $name . ': is not an XLIFF file';

        return null;
    }
    $texts = [];
    foreach ($document->getElementsByTagNameNS('*', 'trans-unit') as $unit) {
        $key = $unit->getAttribute('resname') ?: $unit->getAttribute('id');
        $source = $unit->getElementsByTagNameNS('*', 'source')->item(0);
        $target = $unit->getElementsByTagNameNS('*', 'target')->item(0);
        if ($key === '' || $source === null) {
            $errors[] = sprintf('%s: line %d has no key or no source', $name, $unit->getLineNo());
            continue;
        }
        if (isset($texts[$key])) {
            $errors[] = sprintf('%s: %s is there twice', $name, $key);
        }
        $texts[$key] = ['source' => $source->textContent, 'target' => $target === null ? null : $target->textContent];
    }

    return $texts;
}

$root = rtrim($argv[1] ?? dirname(__DIR__), '/');
$files = [];
$iterator = new RecursiveIteratorIterator(new RecursiveCallbackFilterIterator(
    new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS),
    static function (SplFileInfo $file): bool {
        return !in_array($file->getFilename(), ['.git', 'vendor', 'node_modules'], true);
    }
));
foreach ($iterator as $file) {
    if (in_array($file->getExtension(), ['xlf', 'xliff'], true)) {
        $files[] = substr($file->getPathname(), strlen($root) + 1);
    }
}
sort($files);

$errors = [];
$english = [];
$count = ['texts' => 0, 'compared' => 0];
foreach ($files as $name) {
    if (strpos($name, 'translations/') !== 0) {
        $english[$name] = readTexts($root . '/' . $name, $name, $errors);
        $count['texts'] += count($english[$name] ?? []);
    }
}
foreach ($files as $name) {
    if (strpos($name, 'translations/') !== 0) {
        continue;
    }
    $texts = readTexts($root . '/' . $name, $name, $errors);
    $count['texts'] += count($texts ?? []);
    [, $language, $file] = explode('/', $name, 3) + [2 => ''];
    if ($texts === null || in_array($language, MARKER_LANGUAGES, true)) {
        continue;
    }
    // translations/de_DE/admin-ui/forms.de.xlf is the translation of admin-ui/forms.xlf
    $englishTexts = $english[(string)preg_replace('/\.[\w\-]+(\.\w+)$/', '$1', $file)] ?? [];
    foreach ($texts as $key => $text) {
        if ($text['target'] === null || trim($text['target']) === '') {
            continue;
        }
        // Without a default message the source is only the key: then the English file has the text.
        $source = $text['source'] === (string)$key ? ($englishTexts[$key]['target'] ?? $text['source']) : $text['source'];
        $expected = placeholders($source);
        $actual = placeholders($text['target']);
        ++$count['compared'];
        if ($expected !== $actual) {
            $errors[] = sprintf(
                '%s: %s has the placeholders [%s], the English text has [%s]',
                $name,
                $key,
                implode(', ', $actual),
                implode(', ', $expected)
            );
        }
    }
}

foreach ($errors as $error) {
    echo 'FAIL ', $error, PHP_EOL;
}
printf(
    '%s: %d files, %d texts, %d translations compared, %d errors' . PHP_EOL,
    $errors === [] ? 'OK' : 'FAILED',
    count($files),
    $count['texts'],
    $count['compared'],
    count($errors)
);
exit($errors === [] && $files !== [] ? 0 : 1);
