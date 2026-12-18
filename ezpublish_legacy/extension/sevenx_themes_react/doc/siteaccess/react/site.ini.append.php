<?php /* #?ini charset="utf-8"?

# The installation's own settings/siteaccess/react/site.ini.append.php (excerpt): start from a copy
# of the media site's siteaccess (settings/siteaccess/site/) and change only the design list.
# react_media comes first; media stays right after it in the chain, for its stylesheets,
# javascript, images and fonts, for every template react_media does not have, and as the
# fallback when the Node.js SSR service is down.
[DesignSettings]
SiteDesign=react_media
AdditionalSiteDesignList[]
AdditionalSiteDesignList[]=media
AdditionalSiteDesignList[]=ezwebin
AdditionalSiteDesignList[]=standard
AdditionalSiteDesignList[]=base

*/ ?>
