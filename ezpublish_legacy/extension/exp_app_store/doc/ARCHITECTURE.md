# Architecture

```
extension/exp_app_store/
├── bin/php/appstore.php              the command line and the node step of a run (apply)
├── classes/
│   ├── expappstore.php               settings (appstore.ini), mode, places, names and versions
│   ├── expappstorehttp.php           https GET of JSON, cached, stale answers, the offline snapshot
│   ├── expappstoresource.php         the source abstraction (the shape of an app)
│   ├── expappstorepackagistsource.php, expappstorecomposerrepositorysource.php
│   ├── expappstoregithub.php         release notes from GitHub releases
│   ├── expappstoresources.php        the sources of SourceList[] together
│   ├── expappstorecatalog.php        Discover, categories, downloads; apps marked with what is installed
│   ├── expappstorelibrary.php        what is installed (composer.lock, installed.json, extension dirs, .git)
│   ├── expappstoreupdates.php        installed against the newest releases
│   ├── expappstoreinstaller.php      what the admin asked for -> a run's specification
│   ├── expappstorerun.php            a run: stored, started (expqueue or here), executed node by node
│   ├── expappstorenodes.php          the nodes (expClusterHosts) and their steps (expClusterRemote, deploy)
│   ├── expappstoreapply.php          the step on one node: ezupdate or git_manager, extension on, autoloads
│   ├── expappstorequeuehandler.php   the expqueue job type appstore.run
│   ├── expappstorerefresh.php        the timer's refresh, the snapshot for static mode
│   └── classes.php                   loads the classes when the autoload array does not know them yet
├── modules/appstore/                 view (the pages), search (POST -> view parameters), action (POST), progress (JSON)
├── design/standard/templates/appstore/   page.tpl (the frame), pages/<page>.tpl, parts/
├── design/standard/stylesheets/modules/appstore.css   .a4-appstore-*, tokens only (design.ini BackendCSSFileList)
├── design/standard/javascript/appstore.js             shelves, confirmations, following a run
├── settings/                         appstore.ini, module, menu (the tab), design, site (cache item), expqueue
├── share/systemd/                    the refresh service and timer
└── tests/unit/                       sources, library, updates, run specifications, styling rules
```

The views declare no functions or classes, so they run many times in one PHP process (Velocity). Search forms post
and redirect to view parameters; no view reads the query string.
