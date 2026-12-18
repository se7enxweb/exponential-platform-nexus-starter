<?php /* #?ini charset="utf-8"?

# An App Store run (install, update, rollback of one app on every node) as a job of extension/expqueue, when
# it is active and appstore.ini [Install] Runner is auto or expqueue.
[JobType_appstore.run]
Handler=expAppStoreQueueHandler
MaxAttempts=1
Timeout=3600
Description=App Store: installs, updates or rolls back one app on every node of the site

*/ ?>
