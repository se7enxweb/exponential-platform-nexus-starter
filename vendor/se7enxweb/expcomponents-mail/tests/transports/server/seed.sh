#!/usr/bin/env bash
#
# Seeds the mailboxes the live transport tests (tests/transports) expect, on a
# freshly started Dovecot configured with tests/transports/server/dovecot.conf.
#
# Usage: seed.sh <command that runs doveadm>...
#   seed.sh docker exec -i dovecot doveadm        (the CI container)
#   seed.sh doveadm -c /path/to/dovecot.conf      (a local Dovecot)
#
# The INBOX of the test account holds the four messages in mailbox/1.eml to
# mailbox/4.eml, all \Seen and none \Recent, with the UIDs 23 to 26 and
# UIDVALIDITY 1183711514 (0x468e011a), so that IMAP UIDs and POP3 UIDLs are
# the ones the tests assert. The messages are rebuilt from the pine fixtures
# of tests/parser/data with the sizes, subjects and dates the original test
# server had. The account of the SSL tests holds mailbox/ssl-1.eml (240
# bytes).
#
# Run it once per server start; it refuses to seed a mailbox that is not
# empty, because the UIDs could then no longer be the expected ones.

set -euo pipefail

if [ $# -eq 0 ]; then
    echo "Usage: $0 <command that runs doveadm>..." >&2
    exit 2
fi

DOVEADM=( "$@" )
DIR=$(cd "$(dirname "$0")" && pwd)

USER_MAIN=${MAIL_TEST_USER:-ezcomponents@mail.ez.no}
USER_SSL=${MAIL_TEST_SSL_USER:-as}

seed()
{
    local user=$1 uidvalidity=$2 nextuid=$3
    shift 3

    # Opens (and so creates) the INBOX; refuse anything but an empty one.
    local count
    count=$( "${DOVEADM[@]}" -f flow mailbox status -u "$user" messages INBOX | sed -n 's/.*messages=\([0-9]*\).*/\1/p' )
    if [ "$count" != "0" ]; then
        echo "FAIL: INBOX of $user holds $count messages; start the server with empty mail storage" >&2
        exit 1
    fi

    "${DOVEADM[@]}" mailbox update -u "$user" --uid-validity "$uidvalidity" --min-next-uid "$nextuid" INBOX

    local file
    for file in "$@"; do
        "${DOVEADM[@]}" save -u "$user" -m INBOX < "$DIR/mailbox/$file"
    done
    # Exactly \Seen, no other flag or keyword.
    "${DOVEADM[@]}" flags replace -u "$user" '\Seen' mailbox INBOX all
    # No message is \Recent for the sessions of the tests.
    "${DOVEADM[@]}" mailbox update -u "$user" --min-next-uid $(( nextuid + $# )) --min-first-recent-uid $(( nextuid + $# )) INBOX

    echo "Seeded $user:"
    "${DOVEADM[@]}" -f tab fetch -u "$user" 'seq uid flags size.virtual' mailbox INBOX all
}

seed "$USER_MAIN" 1183711514 23 1.eml 2.eml 3.eml 4.eml
seed "$USER_SSL" 1183711514 1 ssl-1.eml

echo "PASS: test mailboxes seeded"
