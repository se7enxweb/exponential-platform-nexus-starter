<?php
/**
 *
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 *
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 * @filesource
 * @package Authentication
 * @version //autogen//
 * @subpackage Tests
 */

include_once( 'tests/test.php' );

/**
 * @package Authentication
 * @version //autogen//
 * @subpackage Tests
 */
class ezcAuthenticationLdapTest extends ezcAuthenticationTest
{
    /**
     * The LDAP server comes from the environment:
     *
     * - AUTHENTICATION_LDAP_HOST: host name of the server; the tests are
     *   skipped when it is not set.
     * - AUTHENTICATION_LDAP_PORT: port of the server, default 389.
     * - AUTHENTICATION_LDAP_BASE: base DN, default dc=ezctest,dc=ez,dc=no.
     *
     * The server must hold the entries of data/fixtures.ldif (written for the
     * default base DN), cn=admin under the base DN with the password wee123
     * as an entry a search finds (data/admin.ldif),
     * allow anonymous search, and offer StartTLS. Nothing may answer plain
     * LDAP on port 636 of the host. The CI workflow sets this up; see
     * .github/workflows/tests.yml.
     */
    public static $host = 'localhost';
    public static $format = 'uid=%id%';
    public static $base = 'dc=ezctest,dc=ez,dc=no';
    public static $port = 389;
    public static $portSSL = 636;
    public static $formatAdmin = 'cn=%id%';

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcAuthenticationLdapTest" );
    }

    public static function setUpBeforeClass() : void
    {
        if ( getenv( 'AUTHENTICATION_LDAP_HOST' ) )
        {
            self::$host = getenv( 'AUTHENTICATION_LDAP_HOST' );
        }
        if ( getenv( 'AUTHENTICATION_LDAP_PORT' ) )
        {
            self::$port = (int) getenv( 'AUTHENTICATION_LDAP_PORT' );
        }
        if ( getenv( 'AUTHENTICATION_LDAP_BASE' ) )
        {
            self::$base = getenv( 'AUTHENTICATION_LDAP_BASE' );
        }
    }

    public function setUp() : void
    {
        if ( !ezcBaseFeatures::hasExtensionSupport( 'ldap' ) )
        {
            $this->markTestSkipped( "PHP must be compiled with --with-ldap." );
        }
        if ( !getenv( 'AUTHENTICATION_LDAP_HOST' ) )
        {
            $this->markTestSkipped( 'No LDAP server: set AUTHENTICATION_LDAP_HOST (and AUTHENTICATION_LDAP_PORT, AUTHENTICATION_LDAP_BASE if needed) to a server with the entries of tests/filters/ldap/data/fixtures.ldif.' );
        }
        try
        {
            $credentials = new ezcAuthenticationPasswordCredentials( 'zhang.san', 'asdfgh' );
            $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
            $authentication = new ezcAuthentication( $credentials );
            $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
            $authentication->run();
        }
        catch ( ezcAuthenticationLdapException $e )
        {
            // A server was configured, so not reaching it is an error, not a reason to skip.
            $this->fail( "Cannot connect to the LDAP server set in AUTHENTICATION_LDAP_HOST: " . $e->getMessage() );
        }
    }

    /**
     * Skips a test that relies on the default LDAP port.
     */
    private function requireDefaultPort()
    {
        if ( self::$port !== 389 )
        {
            $this->markTestSkipped( 'The LDAP server is not on the default port 389.' );
        }
    }

    public function testLdapTLS()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port, ezcAuthenticationLdapFilter::PROTOCOL_TLS );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapTLSOptions()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $options = new ezcAuthenticationLdapOptions();
        $options->protocol = ezcAuthenticationLdapFilter::PROTOCOL_TLS;
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap, $options ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapWrongServer()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'john', 'foobar' );
        $ldap = new ezcAuthenticationLdapInfo( 'unknown_host', self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        try
        {
            $result = $authentication->run();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcAuthenticationLdapException $e )
        {
            $this->assertCannotContact( "Could not connect to host 'ldap://unknown_host:" . self::$port . "'", $e->getMessage() );
        }
    }

    public function testLdapWrongPort()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'john', 'foobar' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$portSSL );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        try
        {
            $result = $authentication->run();
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcAuthenticationLdapException $e )
        {
            $this->assertCannotContact( "Could not connect to host 'ldap://" . self::$host . ':' . self::$portSSL . "'", $e->getMessage() );
        }
    }

    /**
     * Asserts that $message is $prefix followed by libldap's "server down" error.
     *
     * OpenLDAP 2.4 and later report it as -1 (LDAP_SERVER_DOWN), older
     * client libraries as 81 (0x51).
     */
    private function assertCannotContact( $prefix, $message )
    {
        $this->assertMatchesRegularExpression( '/^' . preg_quote( $prefix, '/' ) . ": Can't contact LDAP server \\(code: (-1|81)\\)$/", $message );
    }

    public function testLdapPasswordNull()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'admin', null );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$formatAdmin, self::$base );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapDefaultPort()
    {
        $this->requireDefaultPort();
        $credentials = new ezcAuthenticationPasswordCredentials( 'admin', 'wee123' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$formatAdmin, self::$base );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapUsernameWithStrangeCharacters()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'Ruşinică Piţigoi', '12345' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapUsernameFail()
    {
        $this->requireDefaultPort();
        $credentials = new ezcAuthenticationPasswordCredentials( 'john', 'foobar' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapAdminCryptCorrect()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'admin', 'wee123' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$formatAdmin, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapAdminCryptFail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'admin', 'wee12' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$formatAdmin, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapCryptCorrect()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'john.doe', 'foobar' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapCryptFail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'john.doe', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapSha1Correct()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapSha1Fail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapMd5Correct()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'zhang.san', 'asdfgh' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapMd5Fail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'zhang.san', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapPlainCorrect()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'hans.mustermann', 'abcdef' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( true, $authentication->run() );
    }

    public function testLdapPlainFail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'hans.mustermann', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $authentication->addFilter( new ezcAuthenticationLdapFilter( $ldap ) );
        $this->assertEquals( false, $authentication->run() );
    }

    public function testLdapMockConnectFail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'hans.mustermann', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $filter = $this->getMockBuilder( 'ezcAuthenticationLdapFilter' )
                       ->setConstructorArgs( array( $ldap ) )
                       ->onlyMethods( array( 'ldapConnect' ) )
                       ->getMock();
        $filter->expects( $this->any() )
               ->method( 'ldapConnect' )
               ->will( $this->returnValue( false ) );

        try
        {
            $result = $filter->run( $credentials );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcAuthenticationLdapException $e )
        {
            $this->assertEquals( "Could not connect to host 'ldap://" . self::$host . ':' . self::$port . "'.", $e->getMessage() );
        }
    }

    public function testLdapMockStartTlsFail()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'hans.mustermann', 'wrong password' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port, ezcAuthenticationLdapFilter::PROTOCOL_TLS );
        $filter = $this->getMockBuilder( 'ezcAuthenticationLdapFilter' )
                       ->setConstructorArgs( array( $ldap ) )
                       ->onlyMethods( array( 'ldapStartTls' ) )
                       ->getMock();
        $filter->expects( $this->any() )
               ->method( 'ldapStartTls' )
               ->will( $this->returnValue( false ) );

        try
        {
            $result = $filter->run( $credentials );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcAuthenticationLdapException $e )
        {
            $this->assertEquals( "Could not connect to host 'ldap://" . self::$host . ':' . self::$port . "'.", $e->getMessage() );
        }
    }

    public function testLdapFetchExtraData()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->registerFetchData( array( 'uid' ) );
        $authentication->addFilter( $filter );
        $this->assertEquals( true, $authentication->run() );

        $expected = array( 'uid' => array( 'jan.modaal' ) );
        $this->assertEquals( $expected, $filter->fetchData() );
    }

    /**
     * Test for issue #12992 (case-sensitivity problems for LDAP registerFetchData()).
     */
    public function testLdapFetchExtraDataSubdirectory()
    {
        $base = self::$base;
        self::$base = 'ou=Users,' . $base;
        $credentials = new ezcAuthenticationPasswordCredentials( 'johnny.doe', '12345' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->registerFetchData( array( 'uid', 'displayName' ) );
        $authentication->addFilter( $filter );
        $this->assertEquals( true, $authentication->run() );

        $expected = array( 'uid' => array( 'johnny.doe' ), 'displayName' => array ( 'Johnny Doe' ) );
        $this->assertEquals( $expected, $filter->fetchData() );
        self::$base = $base;
    }

    /**
     * Modified test for issue #12992 (case-sensitivity problems for LDAP registerFetchData()).
     *
     * Modified 'objectclass' into 'objectClass'.
     */
    public function testLdapFetchExtraDataObjectClass()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->registerFetchData( array( 'uid', 'objectClass' ) );
        $authentication->addFilter( $filter );
        $this->assertEquals( true, $authentication->run() );

        $expected = array( 'uid' => array( 'jan.modaal' ),
                           'objectClass' => array( 'account', 'simpleSecurityObject', 'top' )
                         );
        $this->assertEquals( $expected, $filter->fetchData() );
    }

    /**
     * Test for issue #15240 (Final LDAP bind uses wrong DN (patch)).
     */
    public function testLdapSublevel()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'johnny.doe', '12345' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->registerFetchData( array( 'uid', 'displayName' ) );
        $authentication->addFilter( $filter );
        $this->assertEquals( true, $authentication->run() );

        $expected = array( 'uid' => array( 'johnny.doe' ), 'displayName' => array ( 'Johnny Doe' ) );
        $this->assertEquals( $expected, $filter->fetchData() );
    }

    /**
     * Test for issue #15244 (DN can not be retrieved from the LDAP filter (patch)).
     */
    public function testLdapFetchExtraDataDN()
    {
        $credentials = new ezcAuthenticationPasswordCredentials( 'jan.modaal', 'qwerty' );
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $authentication = new ezcAuthentication( $credentials );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->registerFetchData( array( 'uid', 'dn' ) );
        $authentication->addFilter( $filter );
        $this->assertEquals( true, $authentication->run() );

        $expected = array(
            'uid' => array( 'jan.modaal' ),
            'dn' => 'uid=jan.modaal,' . self::$base
        );
        $this->assertEquals( $expected, $filter->fetchData() );
    }

    public function testLdapInfo()
    {
        $ldap = ezcAuthenticationLdapInfo::__set_state( array( 'host' => self::$host, 'format' => self::$format, 'base' => self::$base, 'port' => self::$port, 'protocol' => ezcAuthenticationLdapFilter::PROTOCOL_TLS ) );
        $this->assertEquals( self::$host, $ldap->host );
        $this->assertEquals( self::$format, $ldap->format );
        $this->assertEquals( self::$base, $ldap->base );
        $this->assertEquals( self::$port, $ldap->port );
    }

    public function testLdapOptions()
    {
        $options = new ezcAuthenticationLdapOptions();

        $this->invalidPropertyTest( $options, 'protocol', 'wrong value', '1, 2' );
        $this->missingPropertyTest( $options, 'no_such_option' );
    }

    public function testLdapOptionsGetSet()
    {
        $options = new ezcAuthenticationLdapOptions();

        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $filter = new ezcAuthenticationLdapFilter( $ldap );
        $filter->setOptions( $options );
        $this->assertEquals( $options, $filter->getOptions() );
    }

    public function testLdapProperties()
    {
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $filter = new ezcAuthenticationLdapFilter( $ldap );

        $this->invalidPropertyTest( $filter, 'ldap', 'wrong value', 'ezcAuthenticationLdapInfo' );
        $this->missingPropertyTest( $filter, 'no_such_property' );
    }

    public function testLdapPropertiesIsSet()
    {
        $ldap = new ezcAuthenticationLdapInfo( self::$host, self::$format, self::$base, self::$port );
        $filter = new ezcAuthenticationLdapFilter( $ldap );

        $this->issetPropertyTest( $filter, 'ldap', true );
        $this->issetPropertyTest( $filter, 'no_such_property', false );
    }

    public function testLdapExceptions()
    {
        $e = new ezcAuthenticationLdapException( "Could not connect to host 'localhost'." );
        $this->assertEquals( "Could not connect to host 'localhost'.", $e->getMessage() );
    }
}
?>
