#!/usr/bin/env sh
#
# sendmail_path for the mail() tests of tests/transports/transport_mta_test.php:
# appends each message PHP hands over to $MAIL_TEST_SENDMAIL_FILE (or
# discards it) instead of delivering it. The command line arguments (-t, -i,
# -f <address>) are ignored.
#
#   php -d sendmail_path=tests/transports/server/sendmail-sink.sh ...

if [ -n "${MAIL_TEST_SENDMAIL_FILE:-}" ]; then
    { cat; printf '\n'; } >> "$MAIL_TEST_SENDMAIL_FILE"
else
    cat > /dev/null
fi
