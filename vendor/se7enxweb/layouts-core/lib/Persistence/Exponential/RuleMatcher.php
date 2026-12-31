<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use DateTimeImmutable;
use DateTimeZone;
use Exception;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;

use function array_filter;
use function array_map;
use function array_values;
use function checkdate;
use function count;
use function in_array;
use function is_array;
use function is_numeric;
use function is_scalar;
use function json_decode;
use function json_encode;
use function mb_ltrim;
use function mb_trim;
use function preg_match;
use function sprintf;
use function str_contains;
use function str_starts_with;

use const JSON_THROW_ON_ERROR;
use const JSON_UNESCAPED_SLASHES;
use const JSON_UNESCAPED_UNICODE;

/**
 * Matches the targets of Exponential Layouts rules and converts the values of targets and conditions to the format
 * used by the platform.
 *
 * @internal
 */
final class RuleMatcher
{
    /**
     * Returns if the target matches the value which the platform found for the request.
     */
    public function matches(string $type, string $value, mixed $requestValue): bool
    {
        switch ($type) {
            case 'node':
                return is_numeric($value) && is_numeric($requestValue) && (int) $value === (int) $requestValue;

            case 'subtree':
                return is_numeric($value) && in_array((int) $value, array_map('intval', (array) $requestValue), true);
        }

        if ($value === '' || !is_scalar($requestValue)) {
            return false;
        }

        $path = '/' . mb_ltrim((string) $requestValue, '/');

        switch ($type) {
            case 'path':
                return $path === $this->normalizePath($value);

            case 'path_prefix':
            case 'path_info_prefix':
                return str_starts_with($path, $this->normalizePath($value));

            case 'path_regex':
                return $this->matchesExpression($value, mb_ltrim($path, '/'));
        }

        return false;
    }

    public function normalizeTargetValue(string $type, string $value): int|string
    {
        if (in_array($type, ['node', 'subtree'], true) && is_numeric($value)) {
            return (int) $value;
        }

        return in_array($type, ['path', 'path_prefix', 'path_info_prefix'], true) ? $this->normalizePath($value) : $value;
    }

    public function normalizeConditionValue(string $type, string $value): mixed
    {
        $decodedValue = json_decode($value, true);

        switch ($type) {
            case 'siteaccess':
            case 'class':
            case 'content_type':
            case 'ibexa_content_type':
                return is_array($decodedValue) ? array_map('strval', array_values($decodedValue)) : [$value];

            case 'query_parameter':
            case 'route_parameter':
                $parameter = is_array($decodedValue) ? $decodedValue : ['parameter_name' => $value];

                return [
                    'parameter_name' => mb_trim((string) ($parameter['parameter_name'] ?? '')),
                    'parameter_values' => array_map(
                        static fn ($parameterValue): string => mb_trim((string) $parameterValue),
                        array_values((array) ($parameter['parameter_values'] ?? [])),
                    ),
                ];

            case 'time':
                return is_array($decodedValue) ?
                    [
                        'from' => $this->normalizeTime($decodedValue['from'] ?? null),
                        'to' => $this->normalizeTime($decodedValue['to'] ?? null),
                    ] :
                    null;
        }

        return $decodedValue ?? $value;
    }

    /**
     * Returns the value in the format of Exponential.
     *
     * @throws \Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException If Exponential would read another value
     */
    public function denormalizeTargetValue(string $type, mixed $value): string
    {
        $text = is_scalar($value) ? mb_trim((string) $value) : '';
        if ($text === '') {
            throw ReadOnlyStorageException::notSaved('the target of the mapping has no value');
        }

        switch ($type) {
            case 'node':
            case 'subtree':
                if (!is_numeric($text) || (int) $text <= 0) {
                    throw ReadOnlyStorageException::notSaved(sprintf('"%s" is not the ID of a location', $text));
                }

                return (string) (int) $text;

            case 'path':
            case 'path_prefix':
            case 'path_info_prefix':
                $path = '/' . mb_ltrim($text, '/');
                if ($path === '/home') {
                    throw ReadOnlyStorageException::cannotStore('"home" is the name of the front page in the mappings of Exponential');
                }

                if ($type === 'path_info_prefix') {
                    return $path;
                }

                if ($path === '/' && $type === 'path_prefix') {
                    throw ReadOnlyStorageException::notSaved('this mapping does not apply to any page with the value "/"');
                }

                return $path === '/' ? 'home' : mb_ltrim($path, '/');

            case 'path_regex':
                if (!$this->isExpression($text)) {
                    throw ReadOnlyStorageException::notSaved(sprintf('"%s" is not a valid regular expression', $text));
                }

                return $text;
        }

        throw ReadOnlyStorageException::cannotStore(sprintf('targets of the "%s" type can be changed only in Exponential', $type));
    }

    /**
     * Returns the value in the format of Exponential.
     *
     * @throws \Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException If Exponential would read another value
     */
    public function denormalizeConditionValue(string $type, mixed $value): string
    {
        switch ($type) {
            case 'siteaccess':
            case 'class':
            case 'content_type':
            case 'ibexa_content_type':
                $values = array_values(array_map('strval', array_filter((array) $value, 'is_scalar')));
                if (count($values) === 0) {
                    throw ReadOnlyStorageException::notSaved('the condition of the mapping has no value');
                }

                return $this->encode($values);

            case 'query_parameter':
            case 'route_parameter':
                $parameter = is_array($value) ? $value : [];
                $name = mb_trim((string) ($parameter['parameter_name'] ?? ''));
                if ($name === '') {
                    throw ReadOnlyStorageException::notSaved('the condition of the mapping has no parameter name');
                }

                return $this->encode(
                    [
                        'parameter_name' => $name,
                        'parameter_values' => array_map(
                            static fn ($parameterValue): string => mb_trim((string) $parameterValue),
                            array_values((array) ($parameter['parameter_values'] ?? [])),
                        ),
                    ],
                );

            case 'time':
                $times = [
                    'from' => $this->denormalizeTime(is_array($value) ? $value['from'] ?? null : null),
                    'to' => $this->denormalizeTime(is_array($value) ? $value['to'] ?? null : null),
                ];

                if ($times === ['from' => null, 'to' => null]) {
                    throw ReadOnlyStorageException::notSaved('the condition of the mapping has no time');
                }

                return $this->encode($times);
        }

        throw ReadOnlyStorageException::cannotStore(sprintf('conditions of the "%s" type can be changed only in Exponential', $type));
    }

    /**
     * Exponential reads the time as a text, which can have the time zone in it.
     */
    private function denormalizeTime(mixed $time): ?string
    {
        if (!is_array($time) || mb_trim((string) ($time['datetime'] ?? '')) === '') {
            return null;
        }

        $text = mb_trim((string) $time['datetime']);
        $timeZone = mb_trim((string) ($time['timezone'] ?? ''));

        try {
            $dateTime = $timeZone !== '' ? new DateTimeImmutable($text, new DateTimeZone($timeZone)) : new DateTimeImmutable($text);
        } catch (Exception) {
            throw ReadOnlyStorageException::notSaved(sprintf('"%s" is not a time', $text));
        }

        return $dateTime->format('Y-m-d H:i:s') . ' ' . $dateTime->getTimezone()->getName();
    }

    /**
     * @param array<int|string, mixed> $value
     */
    private function encode(array $value): string
    {
        return json_encode($value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    private function normalizePath(string $path): string
    {
        $path = mb_ltrim($path, '/');

        return $path === 'home' ? '/' : '/' . $path;
    }

    /**
     * Expressions are stored without delimiters. An invalid one matches nothing.
     */
    private function matchesExpression(string $expression, string $path): bool
    {
        return $this->evaluateExpression($expression, $path) === 1;
    }

    private function isExpression(string $expression): bool
    {
        return $this->evaluateExpression($expression, '') !== false;
    }

    /**
     * @return int|false
     */
    private function evaluateExpression(string $expression, string $path)
    {
        foreach (['#', '~', '%', '@', '!', ';', '`'] as $delimiter) {
            if (!str_contains($expression, $delimiter)) {
                return @preg_match($delimiter . $expression . $delimiter, $path);
            }
        }

        return false;
    }

    /**
     * Converts the time stored as a text or as an array of its parts, in the time zone of the site.
     *
     * @return array{datetime: string, timezone: string}|null
     */
    private function normalizeTime(mixed $time): ?array
    {
        if (is_array($time)) {
            [$year, $month, $day] = [(int) ($time['year'] ?? 0), (int) ($time['month'] ?? 0), (int) ($time['day'] ?? 0)];
            if (!checkdate($month, $day, $year)) {
                return null;
            }

            $time = sprintf(
                '%04d-%02d-%02d %02d:%02d:%02d',
                $year,
                $month,
                $day,
                (int) ($time['hour'] ?? 0),
                (int) ($time['minute'] ?? 0),
                (int) ($time['second'] ?? 0),
            );
        }

        if (!is_scalar($time) || mb_trim((string) $time) === '') {
            return null;
        }

        try {
            $dateTime = new DateTimeImmutable((string) $time);
        } catch (Exception) {
            return null;
        }

        return [
            'datetime' => $dateTime->format('Y-m-d H:i:s'),
            'timezone' => $dateTime->getTimezone()->getName(),
        ];
    }
}
