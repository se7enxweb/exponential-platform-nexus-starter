<?php
/**
 * DB-less test of expReactUpgradeStepSsrBundle::unpack() under the kernel's stream wrapper settings: the phar
 * wrapper is unregistered, as the kernel keeps it. Both ways are tried, the system tar and PharData, and the phar
 * wrapper must be unregistered again afterwards.
 *
 * Run: php tests/ssr-bundle-unpack-test.php   (prints PASS or FAIL, exit 1 on failure)
 */
if ( !interface_exists( 'expUpgradeStep' ) )
{
    interface expUpgradeStep { const PRESENT = 'present'; const MISSING = 'missing'; const NOT_APPLICABLE = 'not-applicable'; const UNKNOWN = 'unknown'; }
}
if ( !class_exists( 'expUpgradeBaseStep' ) )
{
    abstract class expUpgradeBaseStep implements expUpgradeStep
    {
        protected static function effect( $effect, $detail = '' ) { return array( 'effect' => $effect, 'detail' => (string)$detail ); }
    }
}
require __DIR__ . '/../classes/expreactupgradestepssrbundle.php';

class expReactUpgradeStepSsrBundlePharOnly extends expReactUpgradeStepSsrBundle
{
    protected static function systemTar() { return ''; }
}

$fail = 0;
function check( $ok, $what ) { global $fail; echo ( $ok ? 'ok   ' : 'FAIL ' ) . $what . "\n"; if ( !$ok ) $fail++; }

$base = sys_get_temp_dir() . '/react-bundle-test-' . bin2hex( random_bytes( 4 ) );
mkdir( "$base/src/dist", 0700, true );
file_put_contents( "$base/src/dist/server.js", "// server\n" );
mkdir( "$base/src/dist/client" );
file_put_contents( "$base/src/dist/client/a.js", "// client\n" );
// the archive, made as the release makes it: dist/ at the top
$tar = new PharData( "$base/b.tar" );
$tar->buildFromDirectory( "$base/src" );
$tar->compress( Phar::GZ );
unset( $tar );
$archive = "$base/b.tar.gz";

// the kernel's settings: no phar stream wrapper
if ( in_array( 'phar', stream_get_wrappers(), true ) )
    stream_wrapper_unregister( 'phar' );

expReactUpgradeStepSsrBundle::unpack( $archive, "$base/x1" );
check( is_file( "$base/x1/dist/server.js" ) && is_file( "$base/x1/dist/client/a.js" ), 'unpacks with the default way (system tar when there is one)' );
check( !in_array( 'phar', stream_get_wrappers(), true ), 'phar wrapper still unregistered after the default way' );

expReactUpgradeStepSsrBundlePharOnly::unpack( $archive, "$base/x2" );
check( is_file( "$base/x2/dist/server.js" ) && is_file( "$base/x2/dist/client/a.js" ), 'unpacks with PharData while the wrapper is unregistered' );
check( !in_array( 'phar', stream_get_wrappers(), true ), 'phar wrapper unregistered again after PharData' );

$threw = false;
try { expReactUpgradeStepSsrBundlePharOnly::unpack( "$base/missing.tar.gz", "$base/x3" ); }
catch ( RuntimeException $e ) { $threw = true; }
check( $threw, 'a missing archive is an error' );
check( !in_array( 'phar', stream_get_wrappers(), true ), 'phar wrapper unregistered again after an error' );

foreach ( new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $base, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST ) as $item )
    $item->isDir() ? rmdir( $item->getPathname() ) : unlink( $item->getPathname() );
rmdir( $base );
echo $fail ? "FAIL: $fail check(s)\n" : "PASS\n";
exit( $fail ? 1 : 0 );
