<?php /* #?ini charset="utf-8"?

# The Exponential App Store (extension/exp_app_store). doc/CONFIGURATION.md explains every setting.

[AppStore]
# dynamic: the pages read the sources below (Packagist.org by default) and what this site has installed.
# static: the same pages from the offline snapshot in share/snapshot/ (no network; for demonstrations and tests).
# The address part (mode)/static or (mode)/dynamic overrides this for one request.
Mode=dynamic
# The screens appstore/view/<page> accepts.
Pages[]
Pages[]=discover
Pages[]=library
Pages[]=downloads
Pages[]=sources
Pages[]=updates
Pages[]=categories
Pages[]=history
Pages[]=history-detail
Pages[]=app-detail
Pages[]=develop
Pages[]=information
# the confirmation page of a removal (not in the navigation)
Pages[]=remove
# Apps per page of a search or a category.
PerPage=24
# Apps on one page of Downloads, the ranking (at least PerPage)
DownloadsPerPage=48

[Cache]
# Where the answers of the sources are kept. Empty: <cache directory>/appstore (var/<site>/cache/appstore),
# which "Clear all" and bin/php/ezcache.php --clear-id=appstore empty. A relative path is below the installation
# root; an absolute one is used as it is.
Directory=
# Seconds an answer is used before it is asked again, per kind. A page never waits for a refresh when an
# older answer exists and the source does not answer: the older answer is shown, marked stale.
TTL[]
TTL[search]=3600
TTL[vendor]=21600
TTL[package]=21600
TTL[releases]=21600
TTL[market]=3600
# Seconds a source may take to answer one request.
Timeout=12
# What a page request may fetch itself: missing (only an answer that was never fetched, such as a new search or an
# app no page showed before; an expired answer is shown as it is and the timer renews it), never, or always.
RequestFetch=missing

[Sources]
# The sources the App Store reads, in this order. Each has a [Source_<id>] block. Type=packagist is built in;
# a new type is a class extending expAppStoreSource, named in [SourceTypes].
SourceList[]
SourceList[]=packagist
# apps for phones, desktops and the browser (share/client-apps.json): listed with their downloads, never installed
SourceList[]=apps

[SourceTypes]
Types[]
Types[packagist]=expAppStorePackagistSource
Types[composer]=expAppStoreComposerRepositorySource
Types[apps]=expAppStoreClientAppsSource

[Source_apps]
Type=apps
Name=Exponential apps
# a file of this extension, or an https address of the same JSON (doc/SOURCES.md, "Apps")
Feed=share/client-apps.json

[Source_packagist]
Type=packagist
Name=Packagist.org
URL=https://packagist.org
# The metadata of every version (Composer v2).
RepoURL=https://repo.packagist.org
# The vendors whose packages make the store's catalogue, first one first. Search covers all of Packagist.
Vendors[]
Vendors[]=se7enxweb
# The package types the catalogue lists (empty: every type). Only exponential-extension (owner, 2026-12-03): the same one
# type on every surface; a package of the original type ezpublish-legacy-extension is re-released with the new type first.
Types[]
Types[]=exponential-extension

# A private Composer repository (Satis, Private Packagist, packages.exponential.earth later): packages.json and
# the p2/ files. Not listed in SourceList[] until it is set up.
#[Source_private]
#Type=composer
#Name=Our packages
#URL=https://packages.example.com
# The name of a secret in the kernel's secret store (Setup > Secrets) holding the HTTP token; never the token.
#TokenSecret=appstore_private_token

[GitHub]
# Release notes come from the GitHub releases of a package whose repository is on github.com.
API=https://api.github.com
# The name of a secret (Setup > Secrets) holding a GitHub token, for the higher rate limit and private
# repositories. Empty: unauthenticated (60 requests an hour, answers cached).
TokenSecret=

[Featured]
# Apps shown first on Discover (the rest is ordered by downloads).
Apps[]
Apps[]=se7enxweb/exp_request_shield
Apps[]=se7enxweb/ezupdate
Apps[]=se7enxweb/git_manager
Apps[]=se7enxweb/expqueue
Apps[]=se7enxweb/eztags
Apps[]=se7enxweb/xrowmetadata

[Categories]
# The store's categories (official status list, section 13, owner 2026-12-03): twelve categories with two or three
# subcategories each. An app on Packages[] is placed there by name (a subcategory id, or a category id); any other
# app belongs to the category one of whose Keywords[] is in its name, description or Packagist keywords, else to
# the category of its package type (TypeCategory[]). Generated from the list with
# osl_write_appstore_ini_approved_list_and_category_taxonomy.py; a category without apps is not shown.
List[]
List[content]=Content and editing
List[layouts]=Layout and design
List[media]=Media and files
List[search]=Search and SEO
List[commerce]=Commerce and payments
List[community]=Communication and community
List[forms]=Forms and surveys
List[data]=Import, export and integration
List[security]=Users, security and privacy
List[performance]=Performance and caching
List[developer]=Administration and developer tools
List[languages]=Languages and multisite
List[extensions]=Other extensions
List[libraries]=Libraries
List[projects]=Projects and kernels
List[apps]=Apps for phones, desktops and the web
# Subcategory id=Label, and the category each one belongs to (the tabs of a category page: (sub)/<id>)
SubcategoryList[]
SubcategoryList[datatypes-and-fields]=Datatypes and fields
SubcategoryList[editors-and-online-editing]=Editors and online editing
SubcategoryList[workflow-and-publishing]=Workflow and publishing
SubcategoryList[page-elements]=Page elements
SubcategoryList[themes-and-design-bases]=Themes and design bases
SubcategoryList[files-and-storage]=Files and storage
SubcategoryList[images]=Images
SubcategoryList[video-and-audio]=Video and audio
SubcategoryList[seo-and-sitemaps]=SEO and sitemaps
SubcategoryList[search]=Search
SubcategoryList[payment-gateways]=Payment gateways
SubcategoryList[shop]=Shop
SubcategoryList[comments-and-forums]=Comments and forums
SubcategoryList[newsletters-and-notifications]=Newsletters and notifications
SubcategoryList[forms]=Forms
SubcategoryList[surveys-and-polls]=Surveys and polls
SubcategoryList[import-and-export]=Import and export
SubcategoryList[web-services-and-apis]=Web services and APIs
SubcategoryList[login-and-accounts]=Login and accounts
SubcategoryList[privacy-and-protection]=Privacy and protection
SubcategoryList[caching]=Caching
SubcategoryList[monitoring]=Monitoring
SubcategoryList[admin-tools]=Admin tools
SubcategoryList[developer-and-cli]=Developer and CLI
SubcategoryList[languages-and-translation]=Languages and translation
SubcategoryList[multisite]=Multisite
SubcategoryList[mobile-and-desktop-apps]=Mobile, desktop and web apps
SubcategoryOf[]
SubcategoryOf[datatypes-and-fields]=content
SubcategoryOf[editors-and-online-editing]=content
SubcategoryOf[workflow-and-publishing]=content
SubcategoryOf[page-elements]=layouts
SubcategoryOf[themes-and-design-bases]=layouts
SubcategoryOf[files-and-storage]=media
SubcategoryOf[images]=media
SubcategoryOf[video-and-audio]=media
SubcategoryOf[seo-and-sitemaps]=search
SubcategoryOf[search]=search
SubcategoryOf[payment-gateways]=commerce
SubcategoryOf[shop]=commerce
SubcategoryOf[comments-and-forums]=community
SubcategoryOf[newsletters-and-notifications]=community
SubcategoryOf[forms]=forms
SubcategoryOf[surveys-and-polls]=forms
SubcategoryOf[import-and-export]=data
SubcategoryOf[web-services-and-apis]=data
SubcategoryOf[login-and-accounts]=security
SubcategoryOf[privacy-and-protection]=security
SubcategoryOf[caching]=performance
SubcategoryOf[monitoring]=performance
SubcategoryOf[admin-tools]=developer
SubcategoryOf[developer-and-cli]=developer
SubcategoryOf[languages-and-translation]=languages
SubcategoryOf[multisite]=languages
SubcategoryOf[mobile-and-desktop-apps]=apps
# vendor/name (lower case)=subcategory id: where each app of ApprovedPackages[] is listed
Packages[]
Packages[se7enxweb/exponential-app]=mobile-and-desktop-apps
Packages[se7enxweb/exp_app_connect]=web-services-and-apis
Packages[se7enxweb/accolorpicker]=datatypes-and-fields
Packages[se7enxweb/changelog]=datatypes-and-fields
Packages[se7enxweb/ezuniquedatatypes]=datatypes-and-fields
Packages[se7enxweb/jcremoteid]=datatypes-and-fields
Packages[se7enxweb/mugovalidatedstring]=datatypes-and-fields
Packages[se7enxweb/nxc_string]=datatypes-and-fields
Packages[se7enxweb/nxc_world_map]=datatypes-and-fields
Packages[se7enxweb/objectrelationbrowse]=datatypes-and-fields
Packages[se7enxweb/oworfilter]=datatypes-and-fields
Packages[se7enxweb/owselectioncategory]=datatypes-and-fields
Packages[se7enxweb/regexpline]=datatypes-and-fields
Packages[se7enxweb/sqlicolorpicker]=datatypes-and-fields
Packages[se7enxweb/xrownoderelation]=datatypes-and-fields
Packages[se7enxweb/xrowqualifiedrelationlist]=datatypes-and-fields
Packages[se7enxweb/ezoe_smilies]=editors-and-online-editing
Packages[se7enxweb/jvembedtag]=editors-and-online-editing
Packages[se7enxweb/mugo_codemirror]=editors-and-online-editing
Packages[se7enxweb/mugo_oe_tools]=editors-and-online-editing
Packages[se7enxweb/nxc_hotkeys]=editors-and-online-editing
Packages[se7enxweb/occountchar]=editors-and-online-editing
Packages[se7enxweb/oweditorial]=editors-and-online-editing
Packages[se7enxweb/xrowworkflow]=editors-and-online-editing
Packages[se7enxweb/createmultiplelocationruleevent]=workflow-and-publishing
Packages[se7enxweb/ezapprove2]=workflow-and-publishing
Packages[se7enxweb/ezapprovetanta]=workflow-and-publishing
Packages[se7enxweb/ezssp]=workflow-and-publishing
Packages[se7enxweb/merge]=workflow-and-publishing
Packages[se7enxweb/netgen-hideuntildate]=workflow-and-publishing
Packages[se7enxweb/occhangeobjectdate]=workflow-and-publishing
Packages[se7enxweb/ocevents]=workflow-and-publishing
Packages[se7enxweb/xrowgroupworkflow]=workflow-and-publishing
Packages[se7enxweb/blendcalendar]=page-elements
Packages[se7enxweb/calendar2]=page-elements
Packages[se7enxweb/eaberrorpages]=page-elements
Packages[se7enxweb/ezevent]=page-elements
Packages[se7enxweb/ezpublish-event]=page-elements
Packages[se7enxweb/mugo_calendar]=page-elements
Packages[se7enxweb/mugo_view_extras]=page-elements
Packages[se7enxweb/owcalendar]=page-elements
Packages[se7enxweb/cjw-bootstrap5]=themes-and-design-bases
Packages[se7enxweb/ngsymfonytools]=themes-and-design-bases
Packages[se7enxweb/simpleselection]=themes-and-design-bases
Packages[se7enxweb/bfsurveyfile]=files-and-storage
Packages[se7enxweb/ocdropbox]=files-and-storage
Packages[se7enxweb/ocmultibinary]=files-and-storage
Packages[se7enxweb/smilebinaryfilecollectordatatype]=files-and-storage
Packages[se7enxweb/smilecollectattributes]=files-and-storage
Packages[se7enxweb/bcimagealias]=images
Packages[se7enxweb/bcsmoothgallery]=images
Packages[se7enxweb/ezlightbox]=images
Packages[se7enxweb/mugo_wkhtmltopdf]=images
Packages[se7enxweb/ngresponsiveimages]=images
Packages[se7enxweb/nxc_pdfgallery]=images
Packages[se7enxweb/stamppdf]=images
Packages[se7enxweb/styleflasher-paradoxpdf]=images
Packages[se7enxweb/ocmediaplayer]=video-and-audio
Packages[se7enxweb/bcurlaliaswithdash]=seo-and-sitemaps
Packages[se7enxweb/hwseo]=seo-and-sitemaps
Packages[se7enxweb/keyteq-sitemap-extension]=seo-and-sitemaps
Packages[se7enxweb/mugoobjectrelations]=seo-and-sitemaps
Packages[se7enxweb/ngopengraph]=seo-and-sitemaps
Packages[se7enxweb/nxc_news_sitemap]=seo-and-sitemaps
Packages[se7enxweb/nxc_sitemap]=seo-and-sitemaps
Packages[se7enxweb/ocredirect]=seo-and-sitemaps
Packages[se7enxweb/owlanguageredirect]=seo-and-sitemaps
Packages[se7enxweb/owrobotstxt]=seo-and-sitemaps
Packages[se7enxweb/children_indexer]=search
Packages[se7enxweb/ezfind]=search
Packages[se7enxweb/ngindexer]=search
Packages[se7enxweb/ngsuggest]=search
Packages[se7enxweb/nxc_ajax_search_example]=search
Packages[se7enxweb/ocbinarynullparser]=search
Packages[se7enxweb/owfiltersearch]=search
Packages[se7enxweb/ezcurlgateway]=payment-gateways
Packages[se7enxweb/nxc_saferpay]=payment-gateways
Packages[se7enxweb/nxc_saferpay_gw]=payment-gateways
Packages[se7enxweb/bcproductinventory]=shop
Packages[se7enxweb/bcsimplesubscription]=shop
Packages[se7enxweb/bcwebshop]=shop
Packages[se7enxweb/owshop]=shop
Packages[se7enxweb/payperdownload]=shop
Packages[se7enxweb/xrowsecuredfiles]=shop
Packages[se7enxweb/ezcomments]=comments-and-forums
Packages[se7enxweb/ezdisqus]=comments-and-forums
Packages[se7enxweb/ezpm]=comments-and-forums
Packages[se7enxweb/ezteamroom]=comments-and-forums
Packages[se7enxweb/ngcomments]=comments-and-forums
Packages[se7enxweb/xrowforum]=comments-and-forums
Packages[se7enxweb/autonotifications]=newsletters-and-notifications
Packages[se7enxweb/autorss]=newsletters-and-notifications
Packages[se7enxweb/bccleanuprss]=newsletters-and-notifications
Packages[se7enxweb/bccontentdiffnotifications]=newsletters-and-notifications
Packages[se7enxweb/bcrssfeeds]=newsletters-and-notifications
Packages[se7enxweb/createsubtreenotificationruleevent]=newsletters-and-notifications
Packages[se7enxweb/cryptemail]=newsletters-and-notifications
Packages[se7enxweb/ezplanet]=newsletters-and-notifications
Packages[se7enxweb/ezrss2]=newsletters-and-notifications
Packages[se7enxweb/eztagfeed]=newsletters-and-notifications
Packages[se7enxweb/mugorss]=newsletters-and-notifications
Packages[se7enxweb/novennotification]=newsletters-and-notifications
Packages[se7enxweb/ocrss]=newsletters-and-notifications
Packages[se7enxweb/xrowmailchange]=newsletters-and-notifications
Packages[se7enxweb/ezgithub]=forms
Packages[se7enxweb/nginfocollector]=forms
Packages[se7enxweb/owform]=forms
Packages[se7enxweb/smilematrixcollectordatatype]=forms
Packages[se7enxweb/smileobjectrelationlistdatatype]=forms
Packages[se7enxweb/xrowformgenerator]=forms
Packages[se7enxweb/ezsurvey]=surveys-and-polls
Packages[se7enxweb/mugosurvey_addons]=surveys-and-polls
Packages[se7enxweb/xrowquestionnaire]=surveys-and-polls
Packages[se7enxweb/data_import]=import-and-export
Packages[se7enxweb/eabickmull]=import-and-export
Packages[se7enxweb/exp_static_html_imports]=import-and-export
Packages[se7enxweb/ezcontentstaging]=import-and-export
Packages[se7enxweb/ezxmlexport-ls]=import-and-export
Packages[se7enxweb/ezxmlinstaller-ls]=import-and-export
Packages[se7enxweb/nxc_import]=import-and-export
Packages[se7enxweb/ocexportas]=import-and-export
Packages[se7enxweb/owexportcontent]=import-and-export
Packages[se7enxweb/owmigration]=import-and-export
Packages[se7enxweb/expmcp]=web-services-and-apis
Packages[se7enxweb/ezphttprequest]=web-services-and-apis
Packages[se7enxweb/ggwebservices]=web-services-and-apis
Packages[se7enxweb/nxc_restoretrash]=web-services-and-apis
Packages[se7enxweb/ocembed]=web-services-and-apis
Packages[se7enxweb/ocwebhookserver]=web-services-and-apis
Packages[se7enxweb/responsys]=web-services-and-apis
Packages[se7enxweb/adminaid]=login-and-accounts
Packages[se7enxweb/bcgmapslocation]=login-and-accounts
Packages[se7enxweb/bcuserpasswordcheck]=login-and-accounts
Packages[se7enxweb/ezswarm]=login-and-accounts
Packages[se7enxweb/eztagmaps]=login-and-accounts
Packages[se7enxweb/jvlogout]=login-and-accounts
Packages[se7enxweb/occhangeloginname]=login-and-accounts
Packages[se7enxweb/occrosslogin]=login-and-accounts
Packages[se7enxweb/ocsimpleldaploginhandler]=login-and-accounts
Packages[se7enxweb/bugmebar]=privacy-and-protection
Packages[se7enxweb/ezgpg]=privacy-and-protection
Packages[se7enxweb/occookielaw]=privacy-and-protection
Packages[se7enxweb/ocgdprtools]=privacy-and-protection
Packages[se7enxweb/bcgeneratestaticcache]=caching
Packages[se7enxweb/bcstaticshipping]=caching
Packages[se7enxweb/ezsi]=caching
Packages[se7enxweb/mugo_esi]=caching
Packages[se7enxweb/mugo_varnish]=caching
Packages[se7enxweb/nxc_esi]=caching
Packages[se7enxweb/nxc_varnish]=caching
Packages[se7enxweb/sevenx_valkey]=caching
Packages[se7enxweb/sevenx_valkey_cache]=caching
Packages[se7enxweb/ezpublish-newrelic]=monitoring
Packages[se7enxweb/xrowmostviewed]=monitoring
Packages[se7enxweb/xrowpiwik]=monitoring
Packages[se7enxweb/batchtool]=admin-tools
Packages[se7enxweb/bcsubtreeremovebyrange]=admin-tools
Packages[se7enxweb/ca_glossary]=admin-tools
Packages[se7enxweb/eabwhois]=admin-tools
Packages[se7enxweb/ezdbintegrity]=admin-tools
Packages[se7enxweb/eztidy]=admin-tools
Packages[se7enxweb/ggsysinfo]=admin-tools
Packages[se7enxweb/hwsettingsmanager]=admin-tools
Packages[se7enxweb/mugocontentclassmanager]=admin-tools
Packages[se7enxweb/mugodiskspace]=admin-tools
Packages[se7enxweb/nl_cronjobs]=admin-tools
Packages[se7enxweb/noveniniupdate]=admin-tools
Packages[se7enxweb/nxc_content_class_diff]=admin-tools
Packages[se7enxweb/nxc_datalist]=admin-tools
Packages[se7enxweb/nxcmetatags]=admin-tools
Packages[se7enxweb/ocrolestools]=admin-tools
Packages[se7enxweb/ocsocialbuttons]=admin-tools
Packages[se7enxweb/owdatabasecheckup]=admin-tools
Packages[se7enxweb/ticketsystem]=admin-tools
Packages[se7enxweb/xrowadmin]=admin-tools
Packages[se7enxweb/xrowakamai]=admin-tools
Packages[se7enxweb/xrowpodcast]=admin-tools
Packages[se7enxweb/xrowsalesforce]=admin-tools
Packages[se7enxweb/addcollabrule]=developer-and-cli
Packages[se7enxweb/bcmemberofrole]=developer-and-cli
Packages[se7enxweb/ezdevtools]=developer-and-cli
Packages[se7enxweb/ezgeshi]=developer-and-cli
Packages[se7enxweb/eztagdescription]=developer-and-cli
Packages[se7enxweb/nxc_extendedfilter]=developer-and-cli
Packages[se7enxweb/nxc_tools]=developer-and-cli
Packages[se7enxweb/occronjobs]=developer-and-cli
Packages[se7enxweb/ocoperatorscollection]=developer-and-cli
Packages[se7enxweb/owattributebackoffice]=developer-and-cli
Packages[se7enxweb/owsortoperator]=developer-and-cli
Packages[se7enxweb/str_replace]=developer-and-cli
Packages[se7enxweb/bcswitchadminlanguage]=languages-and-translation
Packages[se7enxweb/ezgoogletranslate]=languages-and-translation
Packages[se7enxweb/mugo_i18n]=languages-and-translation
Packages[se7enxweb/nglanguageswitcher]=languages-and-translation
Packages[se7enxweb/nxc_translations]=languages-and-translation
Packages[se7enxweb/owtranslate]=languages-and-translation
Packages[se7enxweb/hwgroupsa]=multisite
Packages[se7enxweb/itobjectsync]=multisite
Packages[se7enxweb/owmultisite]=multisite
Packages[se7enxweb/sitelink]=multisite
Keywords[]
Keywords[content]=content;editor;xml;ezoe;richtext;autosave;tags;eztags;selection;datatype;binaryfile;birthday;class;owner;powercontent;workflow;publish
Keywords[layouts]=layout;theme;design;template;block;zone;flow;ezflow;ezwebin;demo;menu;bootstrap;calendar
Keywords[media]=image;media;video;audio;gallery;upload;multiupload;ezie;pdf;file;dropbox
Keywords[search]=search;seo;sitemap;metadata;solr;find;indexer;opengraph;robots;redirect
Keywords[commerce]=shop;paypal;payment;commerce;cart;order;coupon;checkout;saferpay;stripe;gateway
Keywords[community]=comment;forum;newsletter;mail;notification;rss;feed;syndication;message;disqus
Keywords[forms]=form;survey;poll;questionnaire;collector;infocollector
Keywords[data]=import;export;csv;extract;sqli;migration;odf;data;api;rest;graphql;webhook;soap;json
Keywords[security]=security;shield;captcha;recaptcha;hcaptcha;2fa;authentication;login;password;ldap;sso;oauth;gdpr;cookie;privacy;user
Keywords[performance]=cache;varnish;esi;valkey;redis;static;performance;statistics;analytics;newrelic;piwik;matomo
Keywords[developer]=developer;debug;code;console;components;admin;cron;cronjob;queue;backup;git;update;deploy;cluster;installer;server;cli;operator
Keywords[languages]=language;translation;translate;i18n;multisite;siteaccess;locale
TypeCategory[]
TypeCategory[exponential-extension]=extensions
TypeCategory[ezpublish-legacy-extension]=extensions
TypeCategory[library]=libraries
TypeCategory[metapackage]=libraries
TypeCategory[project]=projects
TypeCategory[ezpublish-legacy]=projects

[Curated]
# Hand-written entries of the site (an extension directory of content objects, such as exponential.earth's
# /extensions): found by their package name, shown on the app's page above the sources' data and on Discover by
# their directory category (the parent folder). Read with the visibility ignored, so the directory can be hidden
# once the store shows it. An entry without a package name is listed as "not yet packaged". doc/CONFIGURATION.md.
Enabled=disabled
# The root of the entries: a node id, or the remote id of its object (the remote id wins when both are set)
RootNodeID=
RootRemoteID=
ClassIdentifier=project
# The entries are kept in <var>/appstore/curated.json until something below the root changes, its settings change,
# or this many seconds pass (the refresh builds them again)
CacheTTL=3600
# The attribute of each role in that class
Attributes[]
Attributes[package]=composer
Attributes[brief]=brief
Attributes[intro]=intro
Attributes[version]=version
Attributes[status]=status
Attributes[compatible]=compatible_with
Attributes[url]=external_url
Attributes[image]=screenshot
Attributes[icon]=icon
Attributes[screenshots]=screenshots

[Install]
# How an app is installed, updated and rolled back (doc/INSTALLING_APPS.md):
#   composer: composer require of the exact version, with a snapshot of composer.json and composer.lock taken
#             before (ezupdate), so a rollback restores both and runs composer install;
#   git:      a clone of the package's repository at the release tag in extension/<name> (git_manager), so a
#             rollback checks out the commit that was there before.
# disabled: the store is browsed, nothing is installed from the administration; every install button and run shows
# DisabledNote instead (for a site whose nodes an install cannot reach yet). Default: enabled.
Enabled=enabled
DisabledNote=
DefaultMethod=composer
Methods[]
Methods[]=composer
Methods[]=git
# Local changes in a git working copy or a package installed from source: refuse (stop the run) or stash
# (git stash, kept in that repository, listed in the run's log).
LocalChanges=refuse
# Every node of the site (settings/cluster.ini [ClusterSettings] HostList[]) runs the same step, one after the
# other; a site without cluster.ini runs it here only. A failure on one node rolls back the nodes done before.
AllNodes=enabled
# After the step on each node: autoloads, caches; then exp:cluster:deploy (or exp:velocity deploy here), which
# reloads PHP-FPM and restarts Velocity where a node runs it.
Deploy=enabled
# More options of that deploy, e.g. --packer.
# Run as the site user, the deploy cannot reload PHP-FPM or restart Velocity: each node then touches this file (relative
# to the root) when it exists, for a reload service an administrator installs there (doc/INSTALLING_APPS.md).
ReloadTrigger=var/appstore/reload.trigger
DeployOptions[]
# fpm or velocity: how this installation is served, for a site without cluster.ini hosts (one local node).
LocalEngine=fpm
# auto: the command line runs it directly, the admin within the request when every node is this machine, else as a
# job of expqueue (run as the site user, which reaches the other nodes with its own ssh key); expqueue; sync: the run
# happens within the
# request (long runs may need a higher max_execution_time).
Runner=auto
# Never removed from the App Store (package names or extension directories): the store, its tools, the kernel.
KeepInstalled[]
KeepInstalled[]=se7enxweb/exp_app_store
KeepInstalled[]=exp_app_store
KeepInstalled[]=se7enxweb/ezupdate
KeepInstalled[]=ezupdate
KeepInstalled[]=se7enxweb/git_manager
KeepInstalled[]=git_manager
KeepInstalled[]=se7enxweb/expqueue
KeepInstalled[]=expqueue
KeepInstalled[]=se7enxweb/exponential
KeepInstalled[]=composer/installers
KeepInstalled[]=se7enxweb/exponential-legacy-installer
# A tree sync that mirrors this installation from another node (a dev tree pulled with --delete) must neither run during
# a run nor undo it afterwards. Relative to the root, empty to switch off:
# SyncHold: holds the run id while a run goes on (every node; emptied when it ends, also after a failure);
# SyncWriteback: the paths a run changed, appended per node, for the sync to push upstream before its next pull.
SyncHold=var/appstore/sync.hold
SyncWriteback=var/appstore/sync-writeback.list
# Finished runs (history, logs) kept.
KeepRuns=200
# The name of a secret (Setup > Secrets) holding an SSH key or token for private git repositories, per host:
# KeySecret[github.com]=appstore_github_deploy_key
KeySecret[]

[Market]
# Buying apps from the admin (policy appstore/buy): the App Markets (exp_app_market) whose apps the app pages offer
# with a Buy button. The checkout runs on the store; back here, the license key is claimed from that store only and
# kept in the secret store (Setup > Secrets) as appstore_license_<vendor>_<name>, then the app installs itself with
# Composer, the key handed to Composer for that run only. Stores[<id>]=<https address of the store site>.
Enabled=enabled
Stores[]
Stores[sevenx]=https://appstore.se7enx.com
Stores[exponential]=https://appstore.exponential.earth

[DisplayRules]
# Which apps the App Store shows (doc/DISPLAY_RULES.md). Every list of apps this site does not have (Discover,
# Categories, Downloads, Search, an app's page, Featured, the curated entries) passes through these rules, whatever
# source an app comes from (Packagist, a registry, a private repository): no other package can show. Library and
# Updates list what this site already has; they are never filtered and show each app's status. The admin App Store
# shows the rules, what each one hides, and why one package is shown or hidden (Information, Display rules).
#
# The rules, in this order (the first that hides an app is the reason given):
#   1. ExcludePackages[]              these names never show
#   2. installed by default           DefaultInstalledPackages[] and, with HideKernelRequirements, what this
#                                     installation requires through KernelPackages[] (ExclusionMode below)
#   3. ExcludePatterns[]              glob or regular expression on vendor/name
#   4. ExcludeTypes[]                 Composer types that never show
#   5. type gate                      exponential-extension only (AllowLegacyType adds ezpublish-legacy-extension)
#   6. status gate                    the official status is in AllowedStatuses[]; Deprecated never shows here
#   7. allow list                     with RequireApproval=enabled, only ApprovedPackages[]
# enabled (the default) or disabled: disabled shows every app of the sources, as before this setting existed.
Enabled=enabled
# enabled (the default): only the packages on ApprovedPackages[] are shown, on every surface that runs this
# extension: appstore.se7enx.com, appstore.exponential.earth and each site's admin App Store.
RequireApproval=enabled
# The owner-approved allow list (vendor/name, lower case): the App Store list of the official status list, approved by
# the owner on 2026-12-03, with ezcurlgateway and exp_static_html_imports added by the owner the same day. Every entry
# is an exponential-extension, Officially Supported or Approved, and not installed by default in Exponential 6.0.15.
# The paid app se7enxweb/expmcp is on it: no public source lists it, so its entry comes from the stores' answer
# ([Market] Stores). A package that is not on Packagist yet shows once its first release is there. Only the owner
# approves a change of this list; new packages come through a listing request (exp_app_market market/listing), a
# review, then the owner's approval. A site or siteaccess override of ApprovedPackages[] replaces it.
ApprovedPackages[]
ApprovedPackages[]=se7enxweb/sevenx_valkey_cache
ApprovedPackages[]=se7enxweb/sevenx_valkey
ApprovedPackages[]=se7enxweb/ticketsystem
ApprovedPackages[]=se7enxweb/ezpm
ApprovedPackages[]=se7enxweb/ezfind
ApprovedPackages[]=se7enxweb/cjw-bootstrap5
ApprovedPackages[]=se7enxweb/expmcp
ApprovedPackages[]=se7enxweb/exponential-app
ApprovedPackages[]=se7enxweb/exp_app_connect
ApprovedPackages[]=se7enxweb/adminaid
ApprovedPackages[]=se7enxweb/bcurlaliaswithdash
ApprovedPackages[]=se7enxweb/ezsi
ApprovedPackages[]=se7enxweb/ezcomments
ApprovedPackages[]=se7enxweb/autonotifications
ApprovedPackages[]=se7enxweb/autorss
ApprovedPackages[]=se7enxweb/bcgeneratestaticcache
ApprovedPackages[]=se7enxweb/bcimagealias
ApprovedPackages[]=se7enxweb/bcwebshop
ApprovedPackages[]=se7enxweb/ezcontentstaging
ApprovedPackages[]=se7enxweb/ezevent
ApprovedPackages[]=se7enxweb/ezgpg
ApprovedPackages[]=se7enxweb/ezlightbox
ApprovedPackages[]=se7enxweb/ezssp
ApprovedPackages[]=se7enxweb/ezsurvey
ApprovedPackages[]=se7enxweb/ezteamroom
ApprovedPackages[]=se7enxweb/ezxmlexport-ls
ApprovedPackages[]=se7enxweb/ezxmlinstaller-ls
ApprovedPackages[]=se7enxweb/ggsysinfo
ApprovedPackages[]=se7enxweb/ggwebservices
ApprovedPackages[]=se7enxweb/jvembedtag
ApprovedPackages[]=se7enxweb/mugo_codemirror
ApprovedPackages[]=se7enxweb/mugo_varnish
ApprovedPackages[]=se7enxweb/mugocontentclassmanager
ApprovedPackages[]=se7enxweb/nl_cronjobs
ApprovedPackages[]=se7enxweb/noveniniupdate
ApprovedPackages[]=se7enxweb/novennotification
ApprovedPackages[]=se7enxweb/nxc_saferpay
ApprovedPackages[]=se7enxweb/occronjobs
ApprovedPackages[]=se7enxweb/owmigration
ApprovedPackages[]=se7enxweb/owtranslate
ApprovedPackages[]=se7enxweb/regexpline
ApprovedPackages[]=se7enxweb/xrowadmin
ApprovedPackages[]=se7enxweb/xrowforum
ApprovedPackages[]=se7enxweb/xrowpiwik
ApprovedPackages[]=se7enxweb/str_replace
ApprovedPackages[]=se7enxweb/createmultiplelocationruleevent
ApprovedPackages[]=se7enxweb/ocdropbox
ApprovedPackages[]=se7enxweb/owmultisite
ApprovedPackages[]=se7enxweb/ezgoogletranslate
ApprovedPackages[]=se7enxweb/bcgmapslocation
ApprovedPackages[]=se7enxweb/ezphttprequest
ApprovedPackages[]=se7enxweb/ngsymfonytools
ApprovedPackages[]=se7enxweb/accolorpicker
ApprovedPackages[]=se7enxweb/addcollabrule
ApprovedPackages[]=se7enxweb/batchtool
ApprovedPackages[]=se7enxweb/bccleanuprss
ApprovedPackages[]=se7enxweb/bcmemberofrole
ApprovedPackages[]=se7enxweb/bcrssfeeds
ApprovedPackages[]=se7enxweb/bcsimplesubscription
ApprovedPackages[]=se7enxweb/bcsmoothgallery
ApprovedPackages[]=se7enxweb/bcsubtreeremovebyrange
ApprovedPackages[]=se7enxweb/bcswitchadminlanguage
ApprovedPackages[]=se7enxweb/bcuserpasswordcheck
ApprovedPackages[]=se7enxweb/bfsurveyfile
ApprovedPackages[]=se7enxweb/calendar2
ApprovedPackages[]=se7enxweb/changelog
ApprovedPackages[]=se7enxweb/children_indexer
ApprovedPackages[]=se7enxweb/createsubtreenotificationruleevent
ApprovedPackages[]=se7enxweb/cryptemail
ApprovedPackages[]=se7enxweb/data_import
ApprovedPackages[]=se7enxweb/eaberrorpages
ApprovedPackages[]=se7enxweb/eabickmull
ApprovedPackages[]=se7enxweb/ezapprove2
ApprovedPackages[]=se7enxweb/ezdbintegrity
ApprovedPackages[]=se7enxweb/ezdevtools
ApprovedPackages[]=se7enxweb/ezdisqus
ApprovedPackages[]=se7enxweb/ezgeshi
ApprovedPackages[]=se7enxweb/ezplanet
ApprovedPackages[]=se7enxweb/ezpublish-event
ApprovedPackages[]=se7enxweb/ezpublish-newrelic
ApprovedPackages[]=se7enxweb/ezrss2
ApprovedPackages[]=se7enxweb/ezswarm
ApprovedPackages[]=se7enxweb/eztagdescription
ApprovedPackages[]=se7enxweb/eztagfeed
ApprovedPackages[]=se7enxweb/eztidy
ApprovedPackages[]=se7enxweb/ezuniquedatatypes
ApprovedPackages[]=se7enxweb/hwgroupsa
ApprovedPackages[]=se7enxweb/itobjectsync
ApprovedPackages[]=se7enxweb/jcremoteid
ApprovedPackages[]=se7enxweb/jvlogout
ApprovedPackages[]=se7enxweb/merge
ApprovedPackages[]=se7enxweb/mugo_esi
ApprovedPackages[]=se7enxweb/mugo_i18n
ApprovedPackages[]=se7enxweb/mugo_oe_tools
ApprovedPackages[]=se7enxweb/mugo_view_extras
ApprovedPackages[]=se7enxweb/mugo_wkhtmltopdf
ApprovedPackages[]=se7enxweb/mugodiskspace
ApprovedPackages[]=se7enxweb/mugoobjectrelations
ApprovedPackages[]=se7enxweb/mugorss
ApprovedPackages[]=se7enxweb/mugosurvey_addons
ApprovedPackages[]=se7enxweb/mugovalidatedstring
ApprovedPackages[]=se7enxweb/netgen-hideuntildate
ApprovedPackages[]=se7enxweb/ngcomments
ApprovedPackages[]=se7enxweb/ngindexer
ApprovedPackages[]=se7enxweb/nginfocollector
ApprovedPackages[]=se7enxweb/nglanguageswitcher
ApprovedPackages[]=se7enxweb/ngopengraph
ApprovedPackages[]=se7enxweb/ngresponsiveimages
ApprovedPackages[]=se7enxweb/ngsuggest
ApprovedPackages[]=se7enxweb/nxc_content_class_diff
ApprovedPackages[]=se7enxweb/nxc_datalist
ApprovedPackages[]=se7enxweb/nxc_esi
ApprovedPackages[]=se7enxweb/nxc_extendedfilter
ApprovedPackages[]=se7enxweb/nxc_hotkeys
ApprovedPackages[]=se7enxweb/nxc_import
ApprovedPackages[]=se7enxweb/nxc_pdfgallery
ApprovedPackages[]=se7enxweb/nxc_saferpay_gw
ApprovedPackages[]=se7enxweb/nxc_string
ApprovedPackages[]=se7enxweb/nxc_tools
ApprovedPackages[]=se7enxweb/nxc_translations
ApprovedPackages[]=se7enxweb/nxc_varnish
ApprovedPackages[]=se7enxweb/nxc_world_map
ApprovedPackages[]=se7enxweb/objectrelationbrowse
ApprovedPackages[]=se7enxweb/ocbinarynullparser
ApprovedPackages[]=se7enxweb/occhangeloginname
ApprovedPackages[]=se7enxweb/occhangeobjectdate
ApprovedPackages[]=se7enxweb/occookielaw
ApprovedPackages[]=se7enxweb/occountchar
ApprovedPackages[]=se7enxweb/occrosslogin
ApprovedPackages[]=se7enxweb/ocembed
ApprovedPackages[]=se7enxweb/ocevents
ApprovedPackages[]=se7enxweb/ocexportas
ApprovedPackages[]=se7enxweb/ocgdprtools
ApprovedPackages[]=se7enxweb/ocmediaplayer
ApprovedPackages[]=se7enxweb/ocmultibinary
ApprovedPackages[]=se7enxweb/ocoperatorscollection
ApprovedPackages[]=se7enxweb/ocredirect
ApprovedPackages[]=se7enxweb/ocrolestools
ApprovedPackages[]=se7enxweb/ocrss
ApprovedPackages[]=se7enxweb/ocsimpleldaploginhandler
ApprovedPackages[]=se7enxweb/ocwebhookserver
ApprovedPackages[]=se7enxweb/owcalendar
ApprovedPackages[]=se7enxweb/owdatabasecheckup
ApprovedPackages[]=se7enxweb/owform
ApprovedPackages[]=se7enxweb/owlanguageredirect
ApprovedPackages[]=se7enxweb/oworfilter
ApprovedPackages[]=se7enxweb/owrobotstxt
ApprovedPackages[]=se7enxweb/owsortoperator
ApprovedPackages[]=se7enxweb/payperdownload
ApprovedPackages[]=se7enxweb/smilebinaryfilecollectordatatype
ApprovedPackages[]=se7enxweb/smilecollectattributes
ApprovedPackages[]=se7enxweb/smilematrixcollectordatatype
ApprovedPackages[]=se7enxweb/smileobjectrelationlistdatatype
ApprovedPackages[]=se7enxweb/sqlicolorpicker
ApprovedPackages[]=se7enxweb/styleflasher-paradoxpdf
ApprovedPackages[]=se7enxweb/xrowformgenerator
ApprovedPackages[]=se7enxweb/xrowmostviewed
ApprovedPackages[]=se7enxweb/xrownoderelation
ApprovedPackages[]=se7enxweb/xrowquestionnaire
ApprovedPackages[]=se7enxweb/xrowworkflow
ApprovedPackages[]=se7enxweb/bccontentdiffnotifications
ApprovedPackages[]=se7enxweb/bcproductinventory
ApprovedPackages[]=se7enxweb/bcstaticshipping
ApprovedPackages[]=se7enxweb/blendcalendar
ApprovedPackages[]=se7enxweb/bugmebar
ApprovedPackages[]=se7enxweb/ca_glossary
ApprovedPackages[]=se7enxweb/eabwhois
ApprovedPackages[]=se7enxweb/ezapprovetanta
ApprovedPackages[]=se7enxweb/ezgithub
ApprovedPackages[]=se7enxweb/ezoe_smilies
ApprovedPackages[]=se7enxweb/eztagmaps
ApprovedPackages[]=se7enxweb/hwseo
ApprovedPackages[]=se7enxweb/hwsettingsmanager
ApprovedPackages[]=se7enxweb/keyteq-sitemap-extension
ApprovedPackages[]=se7enxweb/mugo_calendar
ApprovedPackages[]=se7enxweb/nxcmetatags
ApprovedPackages[]=se7enxweb/nxc_ajax_search_example
ApprovedPackages[]=se7enxweb/nxc_news_sitemap
ApprovedPackages[]=se7enxweb/nxc_restoretrash
ApprovedPackages[]=se7enxweb/nxc_sitemap
ApprovedPackages[]=se7enxweb/ocsocialbuttons
ApprovedPackages[]=se7enxweb/owattributebackoffice
ApprovedPackages[]=se7enxweb/oweditorial
ApprovedPackages[]=se7enxweb/owexportcontent
ApprovedPackages[]=se7enxweb/owfiltersearch
ApprovedPackages[]=se7enxweb/owselectioncategory
ApprovedPackages[]=se7enxweb/owshop
ApprovedPackages[]=se7enxweb/responsys
ApprovedPackages[]=se7enxweb/simpleselection
ApprovedPackages[]=se7enxweb/sitelink
ApprovedPackages[]=se7enxweb/stamppdf
ApprovedPackages[]=se7enxweb/xrowakamai
ApprovedPackages[]=se7enxweb/xrowgroupworkflow
ApprovedPackages[]=se7enxweb/xrowmailchange
ApprovedPackages[]=se7enxweb/xrowpodcast
ApprovedPackages[]=se7enxweb/xrowqualifiedrelationlist
ApprovedPackages[]=se7enxweb/xrowsalesforce
ApprovedPackages[]=se7enxweb/xrowsecuredfiles
ApprovedPackages[]=se7enxweb/exp_static_html_imports
ApprovedPackages[]=se7enxweb/ezcurlgateway
# enabled: the original extension type ezpublish-legacy-extension passes the type gate too. Default disabled: only
# exponential-extension.
AllowLegacyType=disabled
# enabled (default): apps for phones, desktops and the browser (type exponential-client-app, source type apps) pass the
# type gate; they are listed with their downloads and never installed into the site
AllowClientApps=enabled
# The official statuses (owner, 2026-12-03): Supported, Approved, Official Community Project (composer.json "community",
# ezinfo.php 'Community Project') and Deprecated. The status gate lets through supported and approved. A Community
# Project is published on Packagist and the registries but never shown in the stores; deprecated is shown nowhere, not
# even in Library and Updates. An installed Community Project stays in the site's Library and Updates.
AllowedStatuses[]
AllowedStatuses[]=supported
AllowedStatuses[]=approved
# enabled: Official Community Projects pass the status gate too (for later, case by case). Default disabled.
ShowCommunity=disabled
# The store's own status list, over what a package states: PackageStatus[<vendor/name>]=supported|approved|deprecated,
# and ReplacedBy[<vendor/name>]=<what replaces a deprecated one>. A package states its own status in composer.json
# extra.exponential.status (and extra.exponential.replaced-by), ezinfo.php 'Official status' ('Replaced by') and
# extension.xml <status>.
PackageStatus[]
PackageStatus[se7enxweb/exp_app_store]=supported
PackageStatus[se7enxweb/exp_app_market]=supported
# the status of every package of ApprovedPackages[] (official status list, 2026-12-03), over what an older release states
PackageStatus[se7enxweb/sevenx_valkey_cache]=supported
PackageStatus[se7enxweb/sevenx_valkey]=supported
PackageStatus[se7enxweb/ticketsystem]=supported
PackageStatus[se7enxweb/ezpm]=supported
PackageStatus[se7enxweb/ezfind]=supported
PackageStatus[se7enxweb/cjw-bootstrap5]=supported
PackageStatus[se7enxweb/expmcp]=supported
PackageStatus[se7enxweb/adminaid]=approved
PackageStatus[se7enxweb/bcurlaliaswithdash]=approved
PackageStatus[se7enxweb/ezsi]=approved
PackageStatus[se7enxweb/ezcomments]=approved
PackageStatus[se7enxweb/autonotifications]=approved
PackageStatus[se7enxweb/autorss]=approved
PackageStatus[se7enxweb/bcgeneratestaticcache]=approved
PackageStatus[se7enxweb/bcimagealias]=approved
PackageStatus[se7enxweb/bcwebshop]=approved
PackageStatus[se7enxweb/ezcontentstaging]=approved
PackageStatus[se7enxweb/ezevent]=approved
PackageStatus[se7enxweb/ezgpg]=approved
PackageStatus[se7enxweb/ezlightbox]=approved
PackageStatus[se7enxweb/ezssp]=approved
PackageStatus[se7enxweb/ezsurvey]=approved
PackageStatus[se7enxweb/ezteamroom]=approved
PackageStatus[se7enxweb/ezxmlexport-ls]=approved
PackageStatus[se7enxweb/ezxmlinstaller-ls]=approved
PackageStatus[se7enxweb/ggsysinfo]=approved
PackageStatus[se7enxweb/ggwebservices]=approved
PackageStatus[se7enxweb/jvembedtag]=approved
PackageStatus[se7enxweb/mugo_codemirror]=approved
PackageStatus[se7enxweb/mugo_varnish]=approved
PackageStatus[se7enxweb/mugocontentclassmanager]=approved
PackageStatus[se7enxweb/nl_cronjobs]=approved
PackageStatus[se7enxweb/noveniniupdate]=approved
PackageStatus[se7enxweb/novennotification]=approved
PackageStatus[se7enxweb/nxc_saferpay]=approved
PackageStatus[se7enxweb/occronjobs]=approved
PackageStatus[se7enxweb/owmigration]=approved
PackageStatus[se7enxweb/owtranslate]=approved
PackageStatus[se7enxweb/regexpline]=approved
PackageStatus[se7enxweb/xrowadmin]=approved
PackageStatus[se7enxweb/xrowforum]=approved
PackageStatus[se7enxweb/xrowpiwik]=approved
PackageStatus[se7enxweb/str_replace]=approved
PackageStatus[se7enxweb/createmultiplelocationruleevent]=approved
PackageStatus[se7enxweb/ocdropbox]=approved
PackageStatus[se7enxweb/owmultisite]=approved
PackageStatus[se7enxweb/ezgoogletranslate]=approved
PackageStatus[se7enxweb/bcgmapslocation]=approved
PackageStatus[se7enxweb/ezphttprequest]=approved
PackageStatus[se7enxweb/ngsymfonytools]=approved
PackageStatus[se7enxweb/accolorpicker]=approved
PackageStatus[se7enxweb/addcollabrule]=approved
PackageStatus[se7enxweb/batchtool]=approved
PackageStatus[se7enxweb/bccleanuprss]=approved
PackageStatus[se7enxweb/bcmemberofrole]=approved
PackageStatus[se7enxweb/bcrssfeeds]=approved
PackageStatus[se7enxweb/bcsimplesubscription]=approved
PackageStatus[se7enxweb/bcsmoothgallery]=approved
PackageStatus[se7enxweb/bcsubtreeremovebyrange]=approved
PackageStatus[se7enxweb/bcswitchadminlanguage]=approved
PackageStatus[se7enxweb/bcuserpasswordcheck]=approved
PackageStatus[se7enxweb/bfsurveyfile]=approved
PackageStatus[se7enxweb/calendar2]=approved
PackageStatus[se7enxweb/changelog]=approved
PackageStatus[se7enxweb/children_indexer]=approved
PackageStatus[se7enxweb/createsubtreenotificationruleevent]=approved
PackageStatus[se7enxweb/cryptemail]=approved
PackageStatus[se7enxweb/data_import]=approved
PackageStatus[se7enxweb/eaberrorpages]=approved
PackageStatus[se7enxweb/eabickmull]=approved
PackageStatus[se7enxweb/ezapprove2]=approved
PackageStatus[se7enxweb/ezdbintegrity]=approved
PackageStatus[se7enxweb/ezdevtools]=approved
PackageStatus[se7enxweb/ezdisqus]=approved
PackageStatus[se7enxweb/ezgeshi]=approved
PackageStatus[se7enxweb/ezplanet]=approved
PackageStatus[se7enxweb/ezpublish-event]=approved
PackageStatus[se7enxweb/ezpublish-newrelic]=approved
PackageStatus[se7enxweb/ezrss2]=approved
PackageStatus[se7enxweb/ezswarm]=approved
PackageStatus[se7enxweb/eztagdescription]=approved
PackageStatus[se7enxweb/eztagfeed]=approved
PackageStatus[se7enxweb/eztidy]=approved
PackageStatus[se7enxweb/ezuniquedatatypes]=approved
PackageStatus[se7enxweb/hwgroupsa]=approved
PackageStatus[se7enxweb/itobjectsync]=approved
PackageStatus[se7enxweb/jcremoteid]=approved
PackageStatus[se7enxweb/jvlogout]=approved
PackageStatus[se7enxweb/merge]=approved
PackageStatus[se7enxweb/mugo_esi]=approved
PackageStatus[se7enxweb/mugo_i18n]=approved
PackageStatus[se7enxweb/mugo_oe_tools]=approved
PackageStatus[se7enxweb/mugo_view_extras]=approved
PackageStatus[se7enxweb/mugo_wkhtmltopdf]=approved
PackageStatus[se7enxweb/mugodiskspace]=approved
PackageStatus[se7enxweb/mugoobjectrelations]=approved
PackageStatus[se7enxweb/mugorss]=approved
PackageStatus[se7enxweb/mugosurvey_addons]=approved
PackageStatus[se7enxweb/mugovalidatedstring]=approved
PackageStatus[se7enxweb/netgen-hideuntildate]=approved
PackageStatus[se7enxweb/ngcomments]=approved
PackageStatus[se7enxweb/ngindexer]=approved
PackageStatus[se7enxweb/nginfocollector]=approved
PackageStatus[se7enxweb/nglanguageswitcher]=approved
PackageStatus[se7enxweb/ngopengraph]=approved
PackageStatus[se7enxweb/ngresponsiveimages]=approved
PackageStatus[se7enxweb/ngsuggest]=approved
PackageStatus[se7enxweb/nxc_content_class_diff]=approved
PackageStatus[se7enxweb/nxc_datalist]=approved
PackageStatus[se7enxweb/nxc_esi]=approved
PackageStatus[se7enxweb/nxc_extendedfilter]=approved
PackageStatus[se7enxweb/nxc_hotkeys]=approved
PackageStatus[se7enxweb/nxc_import]=approved
PackageStatus[se7enxweb/nxc_pdfgallery]=approved
PackageStatus[se7enxweb/nxc_saferpay_gw]=approved
PackageStatus[se7enxweb/nxc_string]=approved
PackageStatus[se7enxweb/nxc_tools]=approved
PackageStatus[se7enxweb/nxc_translations]=approved
PackageStatus[se7enxweb/nxc_varnish]=approved
PackageStatus[se7enxweb/nxc_world_map]=approved
PackageStatus[se7enxweb/objectrelationbrowse]=approved
PackageStatus[se7enxweb/ocbinarynullparser]=approved
PackageStatus[se7enxweb/occhangeloginname]=approved
PackageStatus[se7enxweb/occhangeobjectdate]=approved
PackageStatus[se7enxweb/occookielaw]=approved
PackageStatus[se7enxweb/occountchar]=approved
PackageStatus[se7enxweb/occrosslogin]=approved
PackageStatus[se7enxweb/ocembed]=approved
PackageStatus[se7enxweb/ocevents]=approved
PackageStatus[se7enxweb/ocexportas]=approved
PackageStatus[se7enxweb/ocgdprtools]=approved
PackageStatus[se7enxweb/ocmediaplayer]=approved
PackageStatus[se7enxweb/ocmultibinary]=approved
PackageStatus[se7enxweb/ocoperatorscollection]=approved
PackageStatus[se7enxweb/ocredirect]=approved
PackageStatus[se7enxweb/ocrolestools]=approved
PackageStatus[se7enxweb/ocrss]=approved
PackageStatus[se7enxweb/ocsimpleldaploginhandler]=approved
PackageStatus[se7enxweb/ocwebhookserver]=approved
PackageStatus[se7enxweb/owcalendar]=approved
PackageStatus[se7enxweb/owdatabasecheckup]=approved
PackageStatus[se7enxweb/owform]=approved
PackageStatus[se7enxweb/owlanguageredirect]=approved
PackageStatus[se7enxweb/oworfilter]=approved
PackageStatus[se7enxweb/owrobotstxt]=approved
PackageStatus[se7enxweb/owsortoperator]=approved
PackageStatus[se7enxweb/payperdownload]=approved
PackageStatus[se7enxweb/smilebinaryfilecollectordatatype]=approved
PackageStatus[se7enxweb/smilecollectattributes]=approved
PackageStatus[se7enxweb/smilematrixcollectordatatype]=approved
PackageStatus[se7enxweb/smileobjectrelationlistdatatype]=approved
PackageStatus[se7enxweb/sqlicolorpicker]=approved
PackageStatus[se7enxweb/styleflasher-paradoxpdf]=approved
PackageStatus[se7enxweb/xrowformgenerator]=approved
PackageStatus[se7enxweb/xrowmostviewed]=approved
PackageStatus[se7enxweb/xrownoderelation]=approved
PackageStatus[se7enxweb/xrowquestionnaire]=approved
PackageStatus[se7enxweb/xrowworkflow]=approved
PackageStatus[se7enxweb/bccontentdiffnotifications]=approved
PackageStatus[se7enxweb/bcproductinventory]=approved
PackageStatus[se7enxweb/bcstaticshipping]=approved
PackageStatus[se7enxweb/blendcalendar]=approved
PackageStatus[se7enxweb/bugmebar]=approved
PackageStatus[se7enxweb/ca_glossary]=approved
PackageStatus[se7enxweb/eabwhois]=approved
PackageStatus[se7enxweb/ezapprovetanta]=approved
PackageStatus[se7enxweb/ezgithub]=approved
PackageStatus[se7enxweb/ezoe_smilies]=approved
PackageStatus[se7enxweb/eztagmaps]=approved
PackageStatus[se7enxweb/hwseo]=approved
PackageStatus[se7enxweb/hwsettingsmanager]=approved
PackageStatus[se7enxweb/keyteq-sitemap-extension]=approved
PackageStatus[se7enxweb/mugo_calendar]=approved
PackageStatus[se7enxweb/nxcmetatags]=approved
PackageStatus[se7enxweb/nxc_ajax_search_example]=approved
PackageStatus[se7enxweb/nxc_news_sitemap]=approved
PackageStatus[se7enxweb/nxc_restoretrash]=approved
PackageStatus[se7enxweb/nxc_sitemap]=approved
PackageStatus[se7enxweb/ocsocialbuttons]=approved
PackageStatus[se7enxweb/owattributebackoffice]=approved
PackageStatus[se7enxweb/oweditorial]=approved
PackageStatus[se7enxweb/owexportcontent]=approved
PackageStatus[se7enxweb/owfiltersearch]=approved
PackageStatus[se7enxweb/owselectioncategory]=approved
PackageStatus[se7enxweb/owshop]=approved
PackageStatus[se7enxweb/responsys]=approved
PackageStatus[se7enxweb/simpleselection]=approved
PackageStatus[se7enxweb/sitelink]=approved
PackageStatus[se7enxweb/stamppdf]=approved
PackageStatus[se7enxweb/xrowakamai]=approved
PackageStatus[se7enxweb/xrowgroupworkflow]=approved
PackageStatus[se7enxweb/xrowmailchange]=approved
PackageStatus[se7enxweb/xrowpodcast]=approved
PackageStatus[se7enxweb/xrowqualifiedrelationlist]=approved
PackageStatus[se7enxweb/xrowsalesforce]=approved
PackageStatus[se7enxweb/xrowsecuredfiles]=approved
PackageStatus[se7enxweb/exp_static_html_imports]=supported
PackageStatus[se7enxweb/ezcurlgateway]=approved
ReplacedBy[]
# The status of a package on ApprovedPackages[] that states none: approved (the default), supported, or empty (an
# approved package must then state its status itself).
ApprovedImpliesStatus=approved
# How the default-installed packages are applied:
#   separate (the default): a rule of its own, before the allow list: a package installed by default is hidden even
#                           when ApprovedPackages[] names it, and also with RequireApproval=disabled.
#   combined:               only through the allow list: ApprovedPackages[] minus the default-installed packages.
#                           With RequireApproval=disabled it then hides nothing.
# A component package (ComponentPatterns[]) installed by default is hidden in both modes.
ExclusionMode=separate
# The packages every installation of this release line (Exponential 6.0.15) has: the kernel's own se7enxweb requirements
# (composer.json of se7enxweb/exponential). Maintained per release line; the php-floor packages of each PHP floor are
# listed in doc/DISPLAY_RULES.md and caught by HideKernelRequirements.
DefaultInstalledPackages[]
DefaultInstalledPackages[]=se7enxweb/bcgooglesitemaps
DefaultInstalledPackages[]=se7enxweb/bcwebsitestatistics
DefaultInstalledPackages[]=se7enxweb/birthday
DefaultInstalledPackages[]=se7enxweb/enhancedezbinaryfile
DefaultInstalledPackages[]=se7enxweb/enhancedselection2
DefaultInstalledPackages[]=se7enxweb/exp_app_store
DefaultInstalledPackages[]=se7enxweb/exp_request_shield
DefaultInstalledPackages[]=se7enxweb/expcomponents-archive
DefaultInstalledPackages[]=se7enxweb/expcomponents-authentication
DefaultInstalledPackages[]=se7enxweb/expcomponents-base
DefaultInstalledPackages[]=se7enxweb/expcomponents-cache
DefaultInstalledPackages[]=se7enxweb/expcomponents-configuration
DefaultInstalledPackages[]=se7enxweb/expcomponents-console-tools
DefaultInstalledPackages[]=se7enxweb/expcomponents-database
DefaultInstalledPackages[]=se7enxweb/expcomponents-debug
DefaultInstalledPackages[]=se7enxweb/expcomponents-event-log
DefaultInstalledPackages[]=se7enxweb/expcomponents-feed
DefaultInstalledPackages[]=se7enxweb/expcomponents-image-conversion
DefaultInstalledPackages[]=se7enxweb/expcomponents-mail
DefaultInstalledPackages[]=se7enxweb/expcomponents-mvc-tools
DefaultInstalledPackages[]=se7enxweb/expcomponents-persistent-object
DefaultInstalledPackages[]=se7enxweb/expcomponents-signal-slot
DefaultInstalledPackages[]=se7enxweb/expcomponents-system-information
DefaultInstalledPackages[]=se7enxweb/expcomponents-webdav
DefaultInstalledPackages[]=se7enxweb/exponential-legacy-installer
DefaultInstalledPackages[]=se7enxweb/expui
DefaultInstalledPackages[]=se7enxweb/ezautosave
DefaultInstalledPackages[]=se7enxweb/ezdemo
DefaultInstalledPackages[]=se7enxweb/ezflow
DefaultInstalledPackages[]=se7enxweb/ezgmaplocation
DefaultInstalledPackages[]=se7enxweb/ezie
DefaultInstalledPackages[]=se7enxweb/ezmbpaex
DefaultInstalledPackages[]=se7enxweb/ezmultiupload
DefaultInstalledPackages[]=se7enxweb/ezoracle
DefaultInstalledPackages[]=se7enxweb/ezpaypal
DefaultInstalledPackages[]=se7enxweb/ezprestapi
DefaultInstalledPackages[]=se7enxweb/ezstarrating
DefaultInstalledPackages[]=se7enxweb/ezupdate
DefaultInstalledPackages[]=se7enxweb/ezurlmultisite
DefaultInstalledPackages[]=se7enxweb/ezwebin
DefaultInstalledPackages[]=se7enxweb/hcaptcha
DefaultInstalledPackages[]=se7enxweb/ngclasslist
DefaultInstalledPackages[]=se7enxweb/owsimpleoperator
DefaultInstalledPackages[]=se7enxweb/powercontent
DefaultInstalledPackages[]=se7enxweb/recaptcha
DefaultInstalledPackages[]=se7enxweb/sevenx_smarty
DefaultInstalledPackages[]=se7enxweb/sevenx_themes_simple
DefaultInstalledPackages[]=se7enxweb/swark
DefaultInstalledPackages[]=se7enxweb/tron
DefaultInstalledPackages[]=se7enxweb/xrowmetadata
# and every package of the php-floor lines (1.0 for PHP 7.4 to 1.3 for PHP 8.4 and later, newest releases 2026-12-03): a
# 6.0.15 installation has the ones of its PHP floor, so none of them is offered anywhere
DefaultInstalledPackages[]=se7enxweb/bccie
DefaultInstalledPackages[]=se7enxweb/cjw_newsletter
DefaultInstalledPackages[]=se7enxweb/cjw_themes_jumper
DefaultInstalledPackages[]=se7enxweb/cjw_tmv
DefaultInstalledPackages[]=se7enxweb/exp_adminui
DefaultInstalledPackages[]=se7enxweb/exp_code
DefaultInstalledPackages[]=se7enxweb/exp_enhanced_link
DefaultInstalledPackages[]=se7enxweb/exp_oe_tiptap
DefaultInstalledPackages[]=se7enxweb/expai
DefaultInstalledPackages[]=se7enxweb/expchangeclass
DefaultInstalledPackages[]=se7enxweb/explayouts
DefaultInstalledPackages[]=se7enxweb/explayouts-api
DefaultInstalledPackages[]=se7enxweb/explayouts-content-browser
DefaultInstalledPackages[]=se7enxweb/explayouts-content-browser-core
DefaultInstalledPackages[]=se7enxweb/explayouts-content-browser-ui
DefaultInstalledPackages[]=se7enxweb/explayouts-core
DefaultInstalledPackages[]=se7enxweb/explayouts-relation-list-query
DefaultInstalledPackages[]=se7enxweb/explayouts-site-api
DefaultInstalledPackages[]=se7enxweb/explayouts-standard
DefaultInstalledPackages[]=se7enxweb/explayouts-tags-query
DefaultInstalledPackages[]=se7enxweb/explayouts-ui
DefaultInstalledPackages[]=se7enxweb/explayouts-ui-api
DefaultInstalledPackages[]=se7enxweb/exponential-editor-assets
DefaultInstalledPackages[]=se7enxweb/expquery-translator
DefaultInstalledPackages[]=se7enxweb/expqueue
DefaultInstalledPackages[]=se7enxweb/expsite-api
DefaultInstalledPackages[]=se7enxweb/expsite-app
DefaultInstalledPackages[]=se7enxweb/expsite-core
DefaultInstalledPackages[]=se7enxweb/expsite-data-media
DefaultInstalledPackages[]=se7enxweb/expsite-installer
DefaultInstalledPackages[]=se7enxweb/expwt
DefaultInstalledPackages[]=se7enxweb/ezodf
DefaultInstalledPackages[]=se7enxweb/ezownerchange
DefaultInstalledPackages[]=se7enxweb/eztags
DefaultInstalledPackages[]=se7enxweb/git_manager
DefaultInstalledPackages[]=se7enxweb/sevenx-themes-media
DefaultInstalledPackages[]=se7enxweb/sevenx_authentication_2fa
DefaultInstalledPackages[]=se7enxweb/sevenx_dse
DefaultInstalledPackages[]=se7enxweb/sqliimport
DefaultInstalledPackages[]=se7enxweb/syndication
DefaultInstalledPackages[]=se7enxweb/twig
DefaultInstalledPackages[]=se7enxweb/xrowextract
# enabled (the default): also hide whatever this installation has as a Composer requirement of one of the
# KernelPackages[] (read from its composer.json and composer.lock), and those packages themselves.
HideKernelRequirements=enabled
KernelPackages[]
KernelPackages[]=se7enxweb/exponential
KernelPackages[]=se7enxweb/exponential-php-floor
# Component libraries (Zeta Components and their Exponential forks). One installed by default is always hidden; one
# that is not may show only when it passes the type, status and approval gates.
ComponentPatterns[]
ComponentPatterns[]=zetacomponents/*
ComponentPatterns[]=se7enxweb/ezc*
ComponentPatterns[]=se7enxweb/expcomponents*
# eZ Platform, Ibexa and Exponential Platform bundles (Symfony bundles for exponential-platform, legacy, nexus, plain):
# not offered in the App Store at this time (owner, 2026-12-03). The rule "platform-bundle" hides every package of a
# PlatformBundleTypes[] type or whose vendor/name matches PlatformBundlePatterns[] (glob or regular expression).
# enabled: let them through to the type, status and approval gates (later).
ShowPlatformBundles=disabled
PlatformBundleTypes[]
PlatformBundleTypes[]=symfony-bundle
PlatformBundleTypes[]=ezplatform-bundle
PlatformBundleTypes[]=ibexa-bundle
PlatformBundlePatterns[]
PlatformBundlePatterns[]=se7enxweb/exponential-platform*
PlatformBundlePatterns[]=~^[a-z0-9_.-]+/.*-bundle$~
PlatformBundlePatterns[]=ezsystems/*
PlatformBundlePatterns[]=ibexa/*
PlatformBundlePatterns[]=~^[a-z0-9_.-]+/ez.*-bundle$~
PlatformBundlePatterns[]=~^[a-z0-9_.-]+/ezplatform~
PlatformBundlePatterns[]=~^[a-z0-9_.-]+/ibexa~
PlatformBundlePatterns[]=netgen/*-bundle

# Mass exclusions. ExcludePatterns[]: a glob (* ? [..]) or a regular expression between two equal delimiters
# (/../, #..#, ~..~), matched on vendor/name. ExcludeTypes[]: Composer types. ExcludePackages[]: exact names.
# Examples:
#   ExcludePatterns[]=zetacomponents/*
#   ExcludePatterns[]=#^se7enxweb/(ezc|expcomponents)#
#   ExcludeTypes[]=metapackage
#   ExcludePackages[]=se7enxweb/ezdemo
ExcludePatterns[]
ExcludeTypes[]
ExcludePackages[]

*/ ?>
