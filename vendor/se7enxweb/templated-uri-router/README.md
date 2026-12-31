<!-- 7x fork section -->
# se7enxweb/templated-uri-router

**7x fork of [ibexa/templated-uri-router](https://github.com/ibexa/templated-uri-router) for the Exponential Platform DXP 5.x line**, maintained by
[7x](https://se7enx.com).

- Composer package `se7enxweb/templated-uri-router`. It replaces `ibexa/templated-uri-router`, so every package that requires the upstream name installs
  this fork instead.
- It requires 7x packages (`se7enxweb/*`) only, never the upstream `ibexa/*` names.
- Symfony comes from [7x Synergy](https://github.com/se7enxweb/synergy) `~7.4.29`, the 7x continuation of Symfony.
- PHP >=8.3 <8.8.
- Versions continue upstream's numbering with a fourth position: upstream 5.0.0 is followed by 5.0.0.1,
  5.0.0.2 and so on, so a 7x release always sorts above the upstream release it replaces.

```bash
composer require se7enxweb/templated-uri-router:^5.0.0.1
```

Issues and pull requests: https://github.com/se7enxweb/templated-uri-router. The upstream README follows unchanged.

---
<!-- /7x fork section -->

Hautelook Templated URI Router
==============================

Fork of `hautelook/templated-uri-router`. Symfony2 UrlGenerator that provides a [RFC-6570][RFC-6570] compatible router and URL Generator.
Currently it is extremely naive, and incomplete.
However, it does what we need it to do. Contributions are welcome.

Branches:

- `3.3` : Stable branch for Ibexa DXP 4.6.x
- `5.0` : Stable branch for Ibexa DXP 5.0.x
- `main` : Obsolete stable branch for Ibexa DXP 6.0.x ( 6.0.0 will drop dependency to this package )

[![Build Status](https://secure.travis-ci.org/hautelook/TemplatedUriRouter.png?branch=master)](https://travis-ci.org/hautelook/TemplatedUriRouter)

## Installation

Run the following command (assuming you have composer.phar or composer binary installed), or
require `ibexa/templated-uri-router` to your `composer.json` and run `composer install`:

```bash
$ composer require ibexa/templated-uri-router
```

## Usage

```yaml
# routing.yml
hautelook_demo_route:
    pattern: /demo
```

```php
use Hautelook\TemplatedUriRouter\Routing\Generator\Rfc6570Generator as TemplateGenerator;

$templateGenerator = new TemplateGenerator($routes, $context);
$templatedUri      = $templateGenerator->generate('hautelook_demo_route', array(
    'page'   => '{page}',
    'sort'   => array('{sort}'),
    'filter' => array('{filter}'),
));
```

This will produce a link similar to:

```
/demo{?page,sort*,filter*}
```

## Bundle

The symfony2 bundle lives at
[https://github.com/hautelook/TemplatedUriBundle](https://github.com/hautelook/TemplatedUriBundle).

[RFC-6570]: https://tools.ietf.org/html/rfc6570

