<?php

/**
 * Sends a contact form as a visitor does and works with it in the administration.
 *
 *   php tests/Pages/check_pages.php <base URL> <base URL of the mail catcher>
 *
 * Needs the demo of the Nexus starter with empty collections. ADMIN_PASSWORD has the password of the demo's "admin".
 * Prints a line for each step, goes on after a failure and exits with 1 if there was one.
 */

declare(strict_types=1);

const FORM_CONTENT = 235;
const FORM_LOCATION = 224;

[, $base, $mailBase] = $argv;
$failures = 0;

function check(string $step, bool $passed, string $detail = ''): bool
{
    global $failures;
    $failures += $passed ? 0 : 1;
    echo $passed ? 'PASS ' : 'FAIL ', $step, $detail === '' ? '' : ' (' . $detail . ')', "\n";

    return $passed;
}

/**
 * @param array<string, mixed>|null $data sent with POST
 *
 * @return array{int, string}
 */
function request(string $client, string $url, ?array $data = null): array
{
    static $clients = [];
    $clients[$client] ??= curl_init();
    $curl = $clients[$client];
    curl_setopt_array($curl, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_COOKIEFILE => '',
        // As a browser does; the forms are checked with it
        CURLOPT_HTTPHEADER => ['Origin: ' . implode('/', array_slice(explode('/', $url), 0, 3))],
        CURLOPT_TIMEOUT => 300,
        CURLOPT_HTTPGET => $data === null,
    ]);
    if ($data !== null) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, http_build_query($data));
    }
    $body = curl_exec($curl);

    return [curl_getinfo($curl, CURLINFO_RESPONSE_CODE), (string) $body];
}

function find(string $html, string $query): DOMNodeList
{
    $document = new DOMDocument();
    @$document->loadHTML('<?xml encoding="UTF-8">' . ($html === '' ? '<p></p>' : $html));

    return (new DOMXPath($document))->query($query);
}

/**
 * The values a browser sends for an untouched form.
 *
 * @return array{string, array<string, string>} address and values
 */
function readForm(string $html, string $condition): array
{
    $form = find($html, '//form[' . $condition . ']')->item(0);
    if (!$form instanceof DOMElement) {
        return ['', []];
    }
    $values = [];
    foreach ((new DOMXPath($form->ownerDocument))->query('.//input[@name]|.//textarea[@name]|.//select[@name]', $form) as $field) {
        if (in_array($field->getAttribute('type'), ['checkbox', 'radio', 'submit'], true)) {
            continue;
        }
        if ($field->nodeName === 'select') {
            $option = $field->getElementsByTagName('option')->item(0);
            $values[$field->getAttribute('name')] = $option?->getAttribute('value') ?? '';
        } else {
            $values[$field->getAttribute('name')] = $field->nodeName === 'textarea' ? $field->textContent : $field->getAttribute('value');
        }
    }

    return [$form->getAttribute('action'), $values];
}

/**
 * @param array<string, string> $values names as in the form
 *
 * @return array<string, mixed>
 */
function nest(array $values): array
{
    parse_str(http_build_query($values), $nested);

    return $nested;
}

function countMails(string $mailBase): int
{
    return (int) (json_decode(request('mail', $mailBase . '/api/v1/messages')[1], true)['total'] ?? -1);
}

function sendForm(string $base, string $name, string $message): array
{
    [$status, $html] = request('visitor', $base . '/view/content/' . FORM_CONTENT . '/full/1/' . FORM_LOCATION);
    [$action, $values] = readForm($html, 'contains(@class, "js-form-embed")');
    if (!check('The page shows the form', $status === 200 && $action !== '', 'HTTP ' . $status)) {
        return [0, ''];
    }
    $entries = [
        'sender_first_name' => $name,
        'sender_last_name' => 'Example',
        'sender_email' => 'visitor@example.com',
        'sender_message' => $message,
        'gdpr_consent' => '1',
    ];
    foreach ($entries as $field => $entry) {
        $input = find($html, '//form[contains(@class, "js-form-embed")]//*[contains(@name, "[' . $field . ']") and not(@type="hidden")]')->item(0);
        if (!check('The form has the field ' . $field, $input instanceof DOMElement)) {
            continue;
        }
        $values[$input->getAttribute('name')] = $entry;
    }

    return request('visitor', $base . $action, nest($values));
}

// The visitor
$mails = countMails($mailBase);
foreach (['Ada' => 'First message', 'Grace' => 'Second; "quoted" message'] as $name => $message) {
    [$status, $answer] = sendForm($base, $name, $message);
    check('The form is accepted', $status === 200 && str_contains($answer, 'full-form-response'), 'HTTP ' . $status);
}
$sent = countMails($mailBase) - $mails;
check('A mail is sent for each form', $sent === 2, $sent . ' mails');

// The administration
$admin = $base . '/adminui';
$collected = $admin . '/netgen/informationcollection';
[, $html] = request('admin', $admin . '/login');
[$action, $values] = readForm($html, './/input[@name="_password"]');
$values['_username'] = 'admin';
$values['_password'] = (string) getenv('ADMIN_PASSWORD');
[$status] = request('admin', $base . $action, nest($values));
check('Sign in', $status === 200, 'HTTP ' . $status);

$listCollections = static function () use ($collected): array {
    [$status, $html] = request('admin', $collected . '/collection-list/' . FORM_CONTENT);
    $ids = [];
    foreach (find($html, '//input[@name="CollectionId[]"]') as $input) {
        $ids[] = $input->getAttribute('value');
    }

    return [$status, $ids];
};

[$status, $html] = request('admin', $collected . '/overview');
check(
    'The overview lists the form',
    $status === 200 && find($html, '//input[@name="ContentId[]" and @value="' . FORM_CONTENT . '"]')->length === 1,
    'HTTP ' . $status,
);
[$status, $html] = request('admin', $collected . '/tree/0/0');
check('The tree lists the form', $status === 200 && str_contains($html, 'collection-list'), 'HTTP ' . $status);
[$status, $ids] = $listCollections();
check('The list has both collections', $status === 200 && count($ids) === 2, 'HTTP ' . $status . ', ' . count($ids) . ' collections');

// The path above the pages: a link to the overview, the form, the collection
$readPath = static function (string $page) use ($collected): array {
    [$status, $html] = request('admin', $collected . $page);
    $path = '//p[@class="path"]';

    return [$status, find($html, $path . '/a[contains(@href, "/overview")]')->length, find($html, $path . '/a[contains(@href, "/collection-list/' . FORM_CONTENT . '")]')->length, trim((string) find($html, $path . '/span[@class="path"]')->item(0)?->textContent)];
};
$title = trim((string) find(request('admin', $collected . '/collection-list/' . FORM_CONTENT)[1], '//h1/a')->item(0)?->textContent);

[$first, $second] = $ids + ['0', '0'];
$path = $readPath('/collection-list/' . FORM_CONTENT);
check('The path of the list names the form', $title !== '' && $path === [200, 1, 0, $title], json_encode($path));
$path = $readPath('/view/' . $first);
check('The path of a collection links the form', $path === [200, 1, 1, $first], json_encode($path));
$path = $readPath('/overview?contentId=' . FORM_CONTENT);
check('The path of the overview has no link', $path[0] === 200 && $path[1] === 0 && $path[2] === 0, json_encode($path));

[$status, $html] = request('admin', $collected . '/view/' . $first);
check('A collection shows what was sent', $status === 200 && str_contains($html, 'Ada') && str_contains($html, 'First message'), 'HTTP ' . $status);
[$status, $html] = request('admin', $collected . '/collection-list-search/' . FORM_CONTENT . '?searchText=SECOND');
check('The search finds one', $status === 200 && find($html, '//input[@name="CollectionId[]"]')->length === 1, 'HTTP ' . $status);

[$status, $html] = request('admin', $collected . '/export/menu/' . FORM_CONTENT);
[$action, $values] = readForm($html, './/*[contains(@name, "[dateFrom]")]');
check('The menu of the export', $status === 200 && $values !== [], 'HTTP ' . $status);
$formats = [];
foreach (find($html, '//select[contains(@name, "[exportType]")]/option') as $option) {
    $formats[] = $option->getAttribute('value');
}
$prefix = strtok((string) array_key_first($values), '[');
foreach (array_filter($formats) as $format) {
    $values[$prefix . '[dateFrom]'] = gmdate('Y-m-d', time() - 86400);
    $values[$prefix . '[dateTo]'] = gmdate('Y-m-d', time() + 86400);
    $values[$prefix . '[exportType]'] = $format;
    $values[$prefix . '[export]'] = '';
    [$status, $export] = request('admin', $collected . '/export/menu/' . FORM_CONTENT, nest($values));
    $complete = str_starts_with($format, 'phpexcel') ? strlen($export) > 1000 : str_contains($export, 'Ada') && str_contains($export, 'Grace');
    check('Export ' . $format, $status === 200 && $complete, 'HTTP ' . $status . ', ' . strlen($export) . ' bytes');
}
check('There are formats to export', count(array_filter($formats)) > 0);

$handle = static fn (string $target, array $data): int => request('admin', $collected . '/handle/' . $target, $data)[0];
$fieldId = find(request('admin', $collected . '/view/' . $first)[1], '//input[@name="FieldId[]"]')->item(0)?->getAttribute('value') ?? '0';

$status = $handle('collection', ['ContentId' => FORM_CONTENT, 'CollectionId' => $first, 'FieldId' => [$fieldId], 'DeleteFieldAction' => '']);
[, $html] = request('admin', $collected . '/view/' . $first);
check('A field is removed', $status === 200 && find($html, '//input[@name="FieldId[]" and @value="' . $fieldId . '"]')->length === 0 && str_contains($html, 'First message'), 'HTTP ' . $status);

$status = $handle('collection', ['ContentId' => FORM_CONTENT, 'CollectionId' => $first, 'AnonymizeCollectionAction' => '']);
[, $html] = request('admin', $collected . '/view/' . $first);
check('A collection is made anonymous', $status === 200 && find($html, '//input[@name="FieldId[]"]')->length > 0 && !str_contains($html, 'visitor@example.com'), 'HTTP ' . $status);

$status = $handle('collection-list', ['ContentId' => FORM_CONTENT, 'CollectionId' => [$first], 'DeleteCollectionAction' => '']);
check('One collection is removed', $status === 200 && $listCollections()[1] === [$second], 'HTTP ' . $status);

$status = $handle('contents', ['ContentId' => [FORM_CONTENT], 'DeleteCollectionByContentAction' => '']);
check('All collections of the form are removed', $status === 200 && $listCollections() === [200, []], 'HTTP ' . $status);

echo $failures === 0 ? "\nAll steps passed\n" : "\n" . $failures . " steps failed\n";
exit($failures === 0 ? 0 : 1);
