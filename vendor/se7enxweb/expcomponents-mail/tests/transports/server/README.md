# Live mail servers for the transport tests

The tests in `tests/transports` talk to real IMAP, POP3 and SMTP servers. They
are not part of the default suite (`phpunit.xml.dist` excludes the directory)
and have their own configuration:

```bash
vendor/bin/phpunit -c phpunit.transports.xml.dist
```

Every test that needs a server is skipped unless `MAIL_TEST_HOST` is set. The
tests that need no server (file, mbox, variable and storage sets on local
files) always run.

## What the CI workflow starts

The job "Live mail servers" of `.github/workflows/tests.yml` runs on PHP 8.0
and 8.6 with:

- **Dovecot 2.4.5** (`dovecot/dovecot:2.4.5`) configured by `dovecot.conf`:
  IMAP on 143, IMAPS on 993, POP3 on 110, POP3S on 995 and SMTP submission
  with authentication on 587 (PLAIN, LOGIN, CRAM-MD5, DIGEST-MD5). APOP is
  off and the greeting is `eZ.no`, as on the server the tests were written
  for. The accounts are in `users`. Submission relays to Mailpit.
- **Mailpit** on 25: SMTP without authentication, STARTTLS offered.
- **Mailpit** on 465: SMTP without authentication over implicit TLS.
- A throwaway self-signed certificate for 127.0.0.1, trusted by passing
  `-d openssl.cafile=<certificate>` to PHP.
- `sendmail-sink.sh` as `sendmail_path`, so the `mail()` tests deliver into a
  file instead of to the addresses in the messages.

`seed.sh` fills the mailboxes after the server starts:

| Account | Password | INBOX |
|---|---|---|
| `ezcomponents@mail.ez.no` | `ezcomponents` | `mailbox/1.eml` to `mailbox/4.eml`, UIDs 23 to 26, UIDVALIDITY 1183711514, all `\Seen`, none `\Recent` |
| `as` | `wee123` | `mailbox/ssl-1.eml` (240 bytes) |
| `ezcomponents` | `ezcomponents` | empty; used for CRAM-MD5 and DIGEST-MD5 over SMTP |

The four messages stand in for the mailbox of the server the tests were
originally written against, which is not available. They are built from the
pine fixtures in `tests/parser/data/pine` and have what the tests check: the
sizes 1539, 64072, 1696 and 1725 bytes (as the server counts them, with CRLF
line ends), the subjects, the order by date and by subject, which ones are
`multipart/mixed`, and an attachment of 45177 bytes in message 2. The
`X-Test-Mailbox` and `X-Test-Padding` headers bring each message to its size.

## Running them locally

Start a Dovecot with `dovecot.conf` (adapting the paths, users and ports),
seed it with `seed.sh doveadm -c <your dovecot.conf>`, provide the SMTP
servers, then:

```bash
MAIL_TEST_HOST=127.0.0.1 MAIL_TEST_MTA=1 \
php -d openssl.cafile=/path/to/tls.crt \
    -d sendmail_path=$PWD/tests/transports/server/sendmail-sink.sh \
    vendor/bin/phpunit -c phpunit.transports.xml.dist
```

`seed.sh` refuses a mailbox that is not empty: start the server on empty mail
storage for every run, because tests copy, flag and expunge messages and the
UIDs must be the expected ones.

## Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `MAIL_TEST_HOST` | (unset: skip) | Host of all live servers |
| `MAIL_TEST_IMAP_PORT` | 143 | IMAP |
| `MAIL_TEST_IMAPS_PORT` | 993 | IMAP over TLS |
| `MAIL_TEST_POP3_PORT` | 110 | POP3 |
| `MAIL_TEST_POP3S_PORT` | 995 | POP3 over TLS |
| `MAIL_TEST_SMTP_PORT` | 587 | SMTP with authentication |
| `MAIL_TEST_SMTP_STARTTLS_PORT` | 25 | SMTP without authentication, STARTTLS offered |
| `MAIL_TEST_SMTPS_PORT` | 465 | SMTP without authentication, implicit TLS |
| `MAIL_TEST_USER`, `MAIL_TEST_PASSWORD` | `ezcomponents@mail.ez.no`, `ezcomponents` | Account with the seeded INBOX |
| `MAIL_TEST_SSL_USER`, `MAIL_TEST_SSL_PASSWORD` | `as`, `wee123` | Account of the TLS tests |
| `MAIL_TEST_SMTP_CRYPT_USER`, `MAIL_TEST_SMTP_CRYPT_PASSWORD` | `ezcomponents`, `ezcomponents` | Account of the CRAM-MD5 and DIGEST-MD5 tests |
| `MAIL_TEST_SMTP_NTLM` | (unset: skip) | `1` runs the live NTLM tests; needs a server that offers AUTH NTLM and the `mcrypt` extension |
| `MAIL_TEST_MTA` | (unset: skip) | `1` runs the `mail()` tests; set it only when `sendmail_path` leads to a sink |
| `MAIL_TEST_SENDMAIL_FILE` | (discard) | File `sendmail-sink.sh` appends the messages to |

## Tests that stay skipped

The tests that remain skipped with the servers running, and why, are listed in
the README of the package, section "PHP 8.6 compatibility".
