<!-- 7x fork section -->
# se7enxweb/templated-uri-bundle

**7x fork of [ibexa/templated-uri-bundle](https://github.com/ibexa/templated-uri-bundle) for the Exponential Platform DXP 5.x line**, maintained by
[7x](https://se7enx.com).

- Composer package `se7enxweb/templated-uri-bundle`. It replaces `ibexa/templated-uri-bundle`, so every package that requires the upstream name installs
  this fork instead.
- It requires 7x packages (`se7enxweb/*`) only, never the upstream `ibexa/*` names.
- Symfony comes from [7x Synergy](https://github.com/se7enxweb/synergy) `~7.4.29`, the 7x continuation of Symfony.
- PHP >=8.3 <8.8.
- Versions continue upstream's numbering with a fourth position: upstream 4.0.1 is followed by 4.0.1.1,
  4.0.1.2 and so on, so a 7x release always sorts above the upstream release it replaces.

```bash
composer require se7enxweb/templated-uri-bundle:^4.0.1.1
```

Issues and pull requests: https://github.com/se7enxweb/templated-uri-bundle. The upstream README follows unchanged.

---
<!-- /7x fork section -->

Hautelook Templated URI Bundle
==============================

Fork of `hautelook/templated-uri-bundle`. Symfony Bundle for the [https://github.com/hautelook/TemplatedUriRouter](https://github.com/hautelook/TemplatedUriRouter)
library. 
`hautelook/TemplatedUriRouter` provides a [RFC-6570](https://tools.ietf.org/html/rfc6570) compatible 
Symfony router and URL Generator.

Branches:

- `3.3` : Stable branch for Ibexa DXP 4.6.x
- `4.0` : Stable branch for Ibexa DXP 5.0.x
- `main` : Obsolete stable branch for Ibexa DXP 6.0.x ( 6.0.0 will drop dependency to this bundle )

[![Build Status](https://secure.travis-ci.org/hautelook/TemplatedUriBundle.png?branch=master)](https://travis-ci.org/hautelook/TemplatedUriBundle)
[![SensioLabsInsight](https://insight.sensiolabs.com/projects/cf31d6be-a1b8-41b5-a718-9f35660c321b/mini.png)](https://insight.sensiolabs.com/projects/cf31d6be-a1b8-41b5-a718-9f35660c321b)

## Installation

Assuming you have installed [composer](https://getcomposer.org/), run the following command:

```bash
$ composer require ibexa/templated-uri-bundle
```

Now add the bundle to your Kernel:

```php
<?php
// app/AppKernel.php

public function registerBundles()
{
    $bundles = array(
        // ...
        new Hautelook\TemplatedUriBundle\HautelookTemplatedUriBundle(),
        // ...
    );
}
```

If you are using Symfony Flex, this bundle is added automatically to your `bundles.php` file.

## Usage

The bundle exposes a router service (`hautelook.router.template`) that will generate RFC-6570 compliant URLs.
Here is a sample on how you could use it:

```php
$templateLink = $container->get('hautelook.router.template')->generate('hautelook_demo_route',
    array(
        'page'   => '{page}',
        'sort'   => array('{sort}'),
        'filter' => array('{filter}'),
    )
);
```

This will produce a link similar to:

```
/demo?{&page}{&sort*}{&filter*}
```
