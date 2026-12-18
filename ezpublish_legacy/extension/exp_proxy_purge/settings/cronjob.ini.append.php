<?php /* #?ini charset="utf-8"?

[CronjobSettings]
ExtensionDirectories[]=exp_proxy_purge

# Sends the queued purges: large batches, failed sends and drivers that run a local command.
# Run it every minute or two: php runcronjobs.php exp_proxy_purge
[CronjobPart-exp_proxy_purge]
Scripts[]
Scripts[]=exp_proxy_purge.php

*/ ?>
