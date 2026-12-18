<?php /* #?ini charset="utf-8"?

# The API feature sets the SSR service of react_media reads (REST and GraphQL root fields), for this siteaccess only:
# - view: react_media asks view.resolve why an address has no content, to draw media's error page for it with its
#   status (the 404 of an address that matches nothing);
# - search: the search page (content/search) comes from search.page;
# - commerce: the basket (shop/cart) and the wish list come from commerce.basket.get and commerce.wishlist.get;
# - editorial: the edit form of a signed-in editor's own draft (editorial.drafts.form, enabledModules "content/edit");
#   its operations need a session or a key and the kernel's content/edit rules (own drafts only).
# A page whose set is missing is not drawn by the service: PHP serves it with the media design.
[ApiOperationSettings]
EnabledSetList[]=commerce
EnabledSetList[]=editorial
EnabledSetList[]=search
EnabledSetList[]=view

*/ ?>
