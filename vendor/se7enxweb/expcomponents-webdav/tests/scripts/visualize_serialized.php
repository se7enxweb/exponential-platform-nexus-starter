<?php

require_once dirname( __FILE__ ) . '/../../../Base/src/base.php';

spl_autoload_register( array( 'ezcBase', 'autoload' ) );

var_dump( unserialize( file_get_contents( $argv[1] ) ) );
echo "\n";
?>
