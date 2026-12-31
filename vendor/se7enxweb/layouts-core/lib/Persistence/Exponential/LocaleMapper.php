<?php

declare(strict_types=1);

namespace Netgen\Layouts\Persistence\Exponential;

use function array_flip;
use function preg_match;

/**
 * Converts the language codes of Exponential (e.g. "eng-GB") to locales used by the platform (e.g. "en_GB").
 *
 * @internal
 */
final class LocaleMapper
{
    /**
     * Languages whose three-letter code in Exponential differs in more than its last letter from the locale.
     */
    private const array LANGUAGES = [
        'alb' => 'sq', 'ara' => 'ar', 'baq' => 'eu', 'bos' => 'bs', 'bul' => 'bg', 'cat' => 'ca', 'chi' => 'zh',
        'cro' => 'hr', 'cze' => 'cs', 'dan' => 'da', 'dut' => 'nl', 'ell' => 'el', 'eng' => 'en', 'epo' => 'eo',
        'est' => 'et', 'fin' => 'fi', 'fre' => 'fr', 'ger' => 'de', 'glg' => 'gl', 'heb' => 'he', 'hin' => 'hi',
        'hun' => 'hu', 'ind' => 'id', 'ita' => 'it', 'jpn' => 'ja', 'kor' => 'ko', 'lav' => 'lv', 'lit' => 'lt',
        'mak' => 'mk', 'nno' => 'nn', 'nor' => 'nb', 'pol' => 'pl', 'por' => 'pt', 'rum' => 'ro', 'rus' => 'ru',
        'ser' => 'sr', 'slk' => 'sk', 'slo' => 'sl', 'spa' => 'es', 'swe' => 'sv', 'tha' => 'th', 'tur' => 'tr',
        'ukr' => 'uk', 'vie' => 'vi',
    ];

    private ?string $siteLocale = null;

    /**
     * @param array<string, string> $conversionMap Locales by language code, as configured in the application
     */
    public function __construct(
        private Gateway $gateway,
        private string $defaultLocale,
        private array $conversionMap = [],
    ) {}

    /**
     * Returns the locale of provided language code. An empty code means the first language of the site.
     */
    public function getLocale(string $languageCode): string
    {
        if ($languageCode === '') {
            return $this->siteLocale ??= $this->convert((string) $this->gateway->loadDefaultLanguageCode());
        }

        return $this->convert($languageCode);
    }

    /**
     * Returns the code of the language of the site which has the provided locale, or null if there is none.
     */
    public function getLanguageCode(string $locale): ?string
    {
        foreach ($this->gateway->loadLanguageCodes() as $languageCode) {
            if ($this->convert($languageCode) === $locale) {
                return $languageCode;
            }
        }

        return null;
    }

    public function reset(): void
    {
        $this->siteLocale = null;
    }

    private function convert(string $languageCode): string
    {
        if ($languageCode === '') {
            return $this->defaultLocale;
        }

        if (isset($this->conversionMap[$languageCode])) {
            return $this->conversionMap[$languageCode];
        }

        if (isset(array_flip($this->conversionMap)[$languageCode])) {
            return $languageCode;
        }

        if (
            preg_match('/^([a-z]{3})-([A-Z]{2})/', $languageCode, $matches) === 1
            && isset(self::LANGUAGES[$matches[1]])
        ) {
            return self::LANGUAGES[$matches[1]] . '_' . $matches[2];
        }

        return $languageCode;
    }
}
