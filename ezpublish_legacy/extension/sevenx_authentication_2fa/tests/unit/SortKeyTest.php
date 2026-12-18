<?php
/**
 * The sort key of a 2FA field is '1' (second step on) or '' (off), never the stored value: up to 1.0.22 the whole
 * stored value (secret, recovery hashes, app passwords) was copied into ezcontentobject_attribute.sort_key_string.
 */

use PHPUnit\Framework\TestCase;

class SortKeyTest extends TestCase
{
    const SECRET = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';

    protected function tearDown(): void
    {
        sevenxAuthentication2faCrypto::setKey( '' );
    }

    public function testNothingStoredOrUnreadableIsOff()
    {
        $this->assertSame( '', sevenxAuthentication2fa::sortKeyFor( null ) );
        $this->assertSame( '', sevenxAuthentication2fa::sortKeyFor( '' ) );
        $this->assertSame( '', sevenxAuthentication2fa::sortKeyFor( 'not json' ) );
        $this->assertSame( '', sevenxAuthentication2fa::sortKeyFor( '{"secret":"x"}' ) );
        $this->assertSame( '', sevenxAuthentication2fa::sortKeyFor( ( new sevenxAuthentication2fa() )->toJson() ) );
    }

    public function testSortKeyFollowsWhetherTheSecondStepIsOn()
    {
        foreach ( array( '', 'a test key that is long enough' ) as $key )
        {
            sevenxAuthentication2faCrypto::setKey( $key );
            $cases = array(
                array( new sevenxAuthentication2fa( 'totp', self::SECRET, true ), '1' ),
                array( new sevenxAuthentication2fa( 'totp', self::SECRET, false ), '' ),   // enrolling
                array( new sevenxAuthentication2fa( 'totp', '', true ), '' ),
                array( new sevenxAuthentication2fa( 'email', '', false ), '1' ),
                array( new sevenxAuthentication2fa( 'disabled', '', false ), '' ),
            );
            foreach ( $cases as $i => $case )
            {
                $this->assertSame( $case[0]->isActive() ? '1' : '', $case[1], "case $i agrees with isActive()" );
                $this->assertSame( $case[1], sevenxAuthentication2fa::sortKeyFor( $case[0]->toJson() ), "case $i, key '$key'" );
            }
        }
    }

    public function testSortKeyDoesNotNeedTheSecretKey()
    {
        sevenxAuthentication2faCrypto::setKey( 'a test key that is long enough' );
        $json = ( new sevenxAuthentication2fa( 'totp', self::SECRET, true ) )->toJson();
        sevenxAuthentication2faCrypto::setKey( '' );
        $this->assertSame( '1', sevenxAuthentication2fa::sortKeyFor( $json ) );
    }

    public function testSortKeyNeverCarriesTheStoredValue()
    {
        $value = new sevenxAuthentication2fa( 'totp', self::SECRET, true );
        $value->setRecovery( array( 'salt' => 'salt-value', 'hashes' => array( 'hash-one', 'hash-two' ) ) );
        $key = sevenxAuthentication2fa::sortKeyFor( $value->toJson() );
        $this->assertContains( $key, array( '', '1' ) );
        $this->assertStringNotContainsString( self::SECRET, $key );
        $this->assertStringNotContainsString( 'hash-one', $key );
    }

    public function testTheDatatypeUsesTheSortKeyRule()
    {
        $source = file_get_contents( dirname( __DIR__, 2 ) . '/datatypes/sevenxauthentication2fa/sevenxauthentication2fatype.php' );
        $this->assertMatchesRegularExpression( '/function sortKey\(.*?\{\s*return sevenxAuthentication2fa::sortKeyFor\(/s', $source );
        $this->assertDoesNotMatchRegularExpression( '/function sortKey\([^)]*\)\s*\{\s*return \$contentObjectAttribute->attribute\(\s*\'data_text\'/', $source );
    }
}
