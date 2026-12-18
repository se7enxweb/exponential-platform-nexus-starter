<?php
if ( ! @include __DIR__ . '/../vendor/autoload.php' )
{
    die(<<<'EOT'
You must set up the project dependencies, run the following commands:
wget http://getcomposer.org/composer.phar
php composer.phar install --dev

You can then run tests by calling:

phpunit
EOT
       );
}

// The database the tests run against: an in-memory SQLite database unless
// ZETA_TESTSUITE_DSN is set in the environment (e.g. mysql://user:pass@host/db,
// pgsql://user:pass@host/db).
if ( !defined( 'ZETA_TESTSUITE_DSN' ) )
{
    define( 'ZETA_TESTSUITE_DSN', getenv( 'ZETA_TESTSUITE_DSN' ) ?: 'sqlite://:memory:' );
}

$handler = ezcDbFactory::create( ZETA_TESTSUITE_DSN );
ezcDbInstance::set( $handler );
