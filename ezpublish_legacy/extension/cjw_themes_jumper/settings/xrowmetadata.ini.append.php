<?php /* #?ini charset="utf-8"?
# @copyright Copyright CJW Network - Coolscreen.de, JAC Systeme GmbH, Webmanufaktur and Exponential Foundation. All rights reserved.

[ShareSettings]
# The values pagelayout/head/opengraph.tpl printed before share_head.tpl
# (they were read from cjw_jumper.ini [OpenGraph]; that section no longer decides).
TitleSources[]
TitleSources[]=metadata.title
TitleSources[]=name
TitleSources[]=site.name

DescriptionSources[]
DescriptionSources[]=metadata.description
DescriptionSources[]=teaser_intro
DescriptionSources[]=teaser_text
DescriptionSources[]=short_description
DescriptionSources[]=full_intro
DescriptionSources[]=intro
DescriptionSources[]=description
DescriptionSources[]=site.description

# The page's own image fields, then the first related multimedia item's image.
ImageSources[]
ImageSources[]=metadata.image
ImageSources[]=image
ImageSources[]=teaser_image
ImageSources[]=poster
ImageSources[]=additional_image
ImageSources[]=related_multimedia

# 1200 x 675, the size the large preview card shows.
ImageAlias=cjw_i1200_16-9

# Design image path: design/starter/images/opengraph/starter_default.png
DefaultImage=images/opengraph/starter_default.png
DefaultImageWidth=1200
DefaultImageHeight=630
DefaultImageType=image/png

ArticleClasses[]
ArticleClasses[]=ng_article
ArticleClasses[]=ng_news
ArticleClasses[]=ng_blog_post
ArticleClasses[]=ng_recipe
ArticleClasses[]=tmv_event

*/ ?>
