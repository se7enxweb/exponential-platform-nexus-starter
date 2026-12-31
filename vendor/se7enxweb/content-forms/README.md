<!-- 7x fork section -->
# se7enxweb/content-forms

**7x fork of [ibexa/content-forms](https://github.com/ibexa/content-forms) for the Exponential Platform DXP 5.x line**, maintained by
[7x](https://se7enx.com).

- Composer package `se7enxweb/content-forms`. It replaces `ibexa/content-forms`, so every package that requires the upstream name installs
  this fork instead.
- It requires 7x packages (`se7enxweb/*`) only, never the upstream `ibexa/*` names.
- Symfony comes from [7x Synergy](https://github.com/se7enxweb/synergy) `~7.4.29`, the 7x continuation of Symfony.
- PHP >=8.3 <8.8.
- Versions continue upstream's numbering with a fourth position: upstream 5.0.11 is followed by 5.0.11.1,
  5.0.11.2 and so on, so a 7x release always sorts above the upstream release it replaces.

```bash
composer require se7enxweb/content-forms:^5.0.11.1
```

Issues and pull requests: https://github.com/se7enxweb/content-forms. The upstream README follows unchanged.

---
<!-- /7x fork section -->

# Ibexa Content Forms

This package is part of [Ibexa DXP](https://ibexa.co).

To use this package, [install Ibexa DXP](https://doc.ibexa.co/en/latest/install/).

This package provides form-based integration for the Symfony Forms into Content and User objects in Kernel.

- [Repository documentation](https://doc.ibexa.co/en/latest/guide/repository/)
- [Value objects](https://doc.ibexa.co/en/latest/api/public_php_api/#value-objects)

## COPYRIGHT
Copyright (C) 1999-2025 Ibexa AS (formerly eZ Systems AS). All rights reserved.

## LICENSE
This source code is available separately under the following licenses:

A - Ibexa Business Use License Agreement (Ibexa BUL),
version 2.4 or later versions (as license terms may be updated from time to time)
Ibexa BUL is granted by having a valid Ibexa DXP (formerly eZ Platform Enterprise) subscription,
as described at: https://www.ibexa.co/product
For the full Ibexa BUL license text, please see:
https://www.ibexa.co/software-information/licenses-and-agreements (latest version applies)

AND

B - GNU General Public License, version 2
Grants an copyleft open source license with ABSOLUTELY NO WARRANTY. For the full GPL license text, please see:
https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
