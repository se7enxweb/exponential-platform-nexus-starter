<?php /* #?ini charset="utf-8"?

[NavigationPart]
Part[expappstorenavigationpart]=App Store

# The App Store tab, in every admin design: admin, admin3, admin4 and admin4l draw [TopAdminMenu] Tabs[] with
# the topmenu() operator, so one entry here is the tab everywhere. Icon: a Bootstrap icon of admin4.
[TopAdminMenu]
Tabs[]=appstore

[Topmenu_appstore]
Name=App Store
Tooltip=Find, install and update apps
Icon=box-seam
NavigationPartIdentifier=expappstorenavigationpart
# Right after the Setup tab (the kernel's [Topmenu_<tab>] After=; a kernel without it adds the tab at the end).
After=setup
URL[]
URL[default]=appstore/view/discover
URL[browse]=appstore/view/discover
Enabled[]
Enabled[default]=true
Enabled[browse]=false
Enabled[edit]=false
Shown[]
Shown[default]=true
Shown[edit]=true
Shown[navigation]=true
Shown[browse]=true
PolicyList[]=appstore/read

*/ ?>
