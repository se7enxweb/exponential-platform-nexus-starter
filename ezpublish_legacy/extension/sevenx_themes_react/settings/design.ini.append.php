<?php /* #?ini charset="utf-8"?

# The design react_media: the media design (extension sevenx_themes_media) rendered by React.
# A siteaccess uses it with SiteDesign=react_media and media right after it in
# AdditionalSiteDesignList, so every template, stylesheet, image and font react_media does not
# have itself comes from media. That chain is also the fallback: when the Node.js SSR service
# is down, the same siteaccess renders with the PHP media design.
[ExtensionSettings]
DesignExtensions[]=sevenx_themes_react

*/ ?>
