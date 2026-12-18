# expcomponents-mail

The component allows you construct and/or parse Mail messages conforming to  the mail standard. It has support for attachments, multipart messages and HTML  mail. It also interfaces with SMTP to send mail or IMAP, POP3 or mbox to  retrieve e-mail.

This is the Exponential Components fork of [zetacomponents/Mail](https://github.com/zetacomponents/Mail),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components Mail component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-mail` and replaces `zetacomponents/mail`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the upstream API are unchanged. The fork adds DKIM
  signing (`ezcMailDkimSigner`, `ezcMail::$dkimSigner`), VERP return paths in the SMTP
  transport (`ezcMailVerp`, options `verp` and `verpDelimiter`) and
  `ezcMail::setListUnsubscribe()`; all of them are off unless configured
  (`docs/tutorial.txt`).
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-mail
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

The IMAP, POP3 and SMTP transports are also tested against real servers
(`tests/transports`, own configuration):

```bash
MAIL_TEST_HOST=127.0.0.1 vendor/bin/phpunit -c phpunit.transports.xml.dist
```

Without `MAIL_TEST_HOST` those tests are skipped. The CI workflow runs them on
PHP 8.0 and 8.6 against Dovecot 2.4 (IMAP, IMAPS, POP3, POP3S, SMTP submission
with PLAIN, LOGIN, CRAM-MD5 and DIGEST-MD5) and Mailpit (SMTP without
authentication, with STARTTLS and over implicit TLS), with seeded mailboxes.
How the servers are set up and seeded, and the variables that point the tests
at other servers: `tests/transports/server/README.md`.

## PHP 8.6 compatibility

The component runs on PHP 8.6 without deprecations from its own code.

### What was checked

- The test suite ran on PHP 8.6 with `error_reporting=-1`, `display_errors=1` and
  PHPUnit's `convertDeprecationsToExceptions="true"`, so any deprecation, notice or
  warning raised by the component fails the test that triggered it. The same run on
  PHP 8.5 gave the same result.
- Every file in `src/` and `tests/` passed `php -l` on PHP 7.4 (the oldest version
  the CI covers), 8.0 and 8.6.
- `src/` was searched for the constructs PHP 8.5 deprecated and 8.6 keeps
  deprecated: the backtick operator, the non-canonical casts `(boolean)`,
  `(integer)`, `(double)` and `(binary)`, `__sleep()`/`__wakeup()`, `case` labels
  ending in a semicolon, and the no-op resource closers (`curl_close()`,
  `xml_parser_free()`, `finfo_close()`, `imagedestroy()`).
- The repository configures no static analysis (PHPStan or PHPCompatibility).

### What changed

Only a helper script needed a change: `tests/transports/data/parse-script.php`
registered its autoloader with `__autoload()`, which PHP 8.0 removed; it now uses
`spl_autoload_register()`. The one closer in `src/`, `finfo_close()` in
`ezcMailFileDisk`, has been called only before PHP 8.5 since an earlier release.

### PHP 8.6 changes relevant to this component

- `finfo_close()` is deprecated since PHP 8.5 (the object is freed when it goes out of
  scope); the component skips the call on 8.5 and later.
- Implicitly nullable parameters, dynamic properties and passing null to non-nullable
  internal parameters (deprecated in 8.4, 8.2 and 8.1) do not occur in the tested
  paths.

### Where problems could still come up

- Code paths the tests do not reach, including deprecated functions kept behind a
  PHP version check and properties set dynamically by calling code.
- The live transport tests (`tests/transports`) cover Dovecot and Mailpit. Other
  servers word their replies differently, order FETCH items differently or offer
  other extensions; the tests compare the parts of the replies the transports
  rely on, not the server's own wording. A few tests stay skipped even with the
  servers running:
  - `testTopGmail` and `testTopGmailHeadersOnly` (IMAP) need the upstream
    project's Gmail account and the message it held.
  - `testConnectionSSLv2` and `testConnectionSSLv3` (SMTP) need the `sslv2://`
    and `sslv3://` stream transports, which PHP built against OpenSSL 1.1 or
    later does not have.
  - The NTLM tests (SMTP) need the `mcrypt` extension, which PHP no longer
    ships, and the three live ones also a server that offers AUTH NTLM, which
    Dovecot 2.4 does not (they run with `MAIL_TEST_SMTP_NTLM=1`). Without
    `mcrypt` the transport leaves NTLM out, which `tests/local_smtp` covers.
  - `testDefaultPort` and `testServerSSLDefaultPort` (IMAP) run only when the
    server listens on the default ports 143 and 993, as in CI.
- The SMTP transport is also covered through the fake SMTP server in
  `tests/local_smtp`, including STARTTLS.
- Behaviour of the `iconv`, `mbstring`, `openssl` and `fileinfo` extensions (charset
  conversion, TLS negotiation, MIME detection) can differ between PHP builds and
  platforms.
- Two tests, `testAddAttachmentUnreadable` and `testMailHtmlWithImagesUnreadable`,
  are skipped when the suite runs as root, because root can read a file with mode
  0000; run the suite as an ordinary user to cover them.
- Third-party dependencies, including `se7enxweb/expcomponents-base`, are checked
  in their own repositories.

### Detecting problems

Run with all errors shown (`error_reporting=E_ALL`, `display_errors=1` or a log that
records deprecations), and run the component's tests on the PHP version in use:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

### Reporting issues

Report problems at https://github.com/se7enxweb/expcomponents-mail/issues with the PHP
version, the platform and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
