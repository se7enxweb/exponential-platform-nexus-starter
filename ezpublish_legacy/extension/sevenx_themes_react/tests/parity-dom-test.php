<?php
// The normalized DOM diff of exp:react:parity, without the kernel: php tests/parity-dom-test.php
require __DIR__ . '/../classes/expreactparitydom.php';

$fail = 0;
function check( $label, $ok ) { global $fail; echo ( $ok ? 'ok   ' : 'FAIL ' ) . $label . "\n"; if ( !$ok ) $fail++; }

$a = '<html><head><title>T</title></head><body><div class="b a" id="x">Hello   <b>world</b></div>'
   . '<img src="https://site.test/var/site/storage/images/x/1-1-eng-US/pic_i480.jpg" alt=""><script>var x=1;</script></body></html>';
$b = '<html><head><title>T</title></head><body><div id="x" class="a b">Hello <b>world</b></div>'
   . '<img alt="" src="/content/image/eyJhIjo1fQ.sig/pic_i480.jpg"><script>var y=2;</script></body></html>';
$ta = expReactParityDom::tokens( $a );
$tb = expReactParityDom::tokens( $b );
check( 'attribute order, class order, whitespace and image address forms do not count', $ta === $tb );
$r = expReactParityDom::compare( $ta, $tb );
check( 'identical documents are 100 %', $r['similarity'] == 100.0 );
$c = expReactParityDom::tokens( str_replace( 'world', 'there', $a ) );
$r = expReactParityDom::compare( $ta, $c );
check( 'a changed text lowers the similarity', $r['similarity'] < 100.0 && $r['similarity'] > 80.0 );
check( 'head tokens are separate', expReactParityDom::tokens( $a, 'head' ) === array( '<title>', '#T', '</title>' ) );
check( 'packer names are normalized', expReactParityDom::normalizeUrl( '/var/site/cache/public/stylesheets/4871d74d10106a2ec08dd278e96e1cf0_1796398877_all.css' ) === '/var/PACKED/stylesheets_all.css' );
echo $fail ? "FAIL: $fail\n" : "PASS\n";
exit( $fail ? 1 : 0 );
