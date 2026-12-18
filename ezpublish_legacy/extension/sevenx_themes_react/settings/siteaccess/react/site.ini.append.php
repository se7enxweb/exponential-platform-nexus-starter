<?php /* #?ini charset="utf-8"?

# The "react" siteaccess: the media site's public siteaccess rendered with the design
# react_media. These are the settings extension/sevenx_themes_media gives its "site"
# siteaccess; the siteaccess's own files (settings/siteaccess/react/ of the installation, see
# doc/siteaccess/react/ of this extension) hold the design list, because they outrank an
# extension's.

# The site serves the Fit & Healthy subtree at its root, and shows the media theme's
# interface strings.
[SiteAccessSettings]
PathPrefix=fit-healthy

# sevenx_themes_media's interface strings, then sevenx_themes_react's: a translation loaded later wins, so the footer
# line naming React replaces media's own (sevenx_themes_media's settings list it again; a repeat keeps the first place).
[RegionalSettings]
TranslationExtensions[]=sevenx_themes_media
TranslationExtensions[]=sevenx_themes_react

*/ ?>
