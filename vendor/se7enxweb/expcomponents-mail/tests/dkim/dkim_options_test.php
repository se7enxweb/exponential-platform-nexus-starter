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
 * @version //autogen//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimOptionsTest extends ezcTestCase
{
    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( 'ezcMailDkimOptionsTest' );
    }

    public function testDefaults()
    {
        $o = new ezcMailDkimOptions();
        $this->assertSame( '', $o->domain );
        $this->assertSame( '', $o->selector );
        $this->assertSame( '', $o->privateKeyFile );
        $this->assertSame( '', $o->passphrase );
        $this->assertSame( '', $o->identity );
        $this->assertTrue( $o->timestamp );
        $this->assertSame( 0, $o->expiration );
        $this->assertContains( 'From', $o->headers );
        $this->assertContains( 'List-Unsubscribe-Post', $o->headers );
        $this->assertNotContains( 'Bcc', $o->headers );
    }

    public function testValidValues()
    {
        $o = new ezcMailDkimOptions( array(
            'domain' => 'example.com', 'selector' => 's1', 'privateKeyFile' => '/k.pem',
            'passphrase' => 'x', 'headers' => array( 'From', 'Subject' ),
            'identity' => 'news@mail.example.com', 'timestamp' => false, 'expiration' => 3600,
        ) );
        $this->assertSame( 'example.com', $o->domain );
        $this->assertSame( array( 'From', 'Subject' ), $o->headers );
        $this->assertSame( 'news@mail.example.com', $o->identity );
        $this->assertFalse( $o->timestamp );
        $this->assertSame( 3600, $o->expiration );
        $this->assertTrue( isset( $o->domain ) );
    }

    public static function invalidProvider()
    {
        return array(
            'domain int' => array( 'domain', 5 ),
            'domain empty' => array( 'domain', '' ),
            'domain with space' => array( 'domain', 'a b.com' ),
            'domain with at' => array( 'domain', 'a@b.com' ),
            'selector array' => array( 'selector', array() ),
            'selector semicolon' => array( 'selector', 'a;b' ),
            'key file empty' => array( 'privateKeyFile', '' ),
            'key file int' => array( 'privateKeyFile', 1 ),
            'passphrase int' => array( 'passphrase', 12 ),
            'headers string' => array( 'headers', 'From' ),
            'headers non-string entry' => array( 'headers', array( 'From', 3 ) ),
            'headers with colon' => array( 'headers', array( 'From:' ) ),
            'identity int' => array( 'identity', 1 ),
            'identity with semicolon' => array( 'identity', 'a;h=x@example.com' ),
            'identity with CRLF' => array( 'identity', "a\r\nX-Evil: 1@example.com" ),
            'identity with space' => array( 'identity', 'a b@example.com' ),
            'identity leading dot' => array( 'identity', 'a@.example.com' ),
            'headers with semicolon' => array( 'headers', array( 'From;x' ) ),
            'identity without at' => array( 'identity', 'example.com' ),
            'timestamp string' => array( 'timestamp', 'yes' ),
            'expiration string' => array( 'expiration', '10' ),
            'expiration negative' => array( 'expiration', -1 ),
        );
    }

    /**
     * @dataProvider invalidProvider
     */
    public function testInvalidValueRaises( $name, $value )
    {
        $o = new ezcMailDkimOptions();
        $this->expectException( ezcBaseValueException::class );
        $o->$name = $value;
    }

    public function testForeignIdentityIsRefused()
    {
        $o = new ezcMailDkimOptions( array( 'domain' => 'example.com' ) );
        foreach ( array( 'a@example.org', 'a@notexample.com', 'a@example.com.evil.org' ) as $identity )
        {
            try
            {
                $o->identity = $identity;
                $this->fail( "Identity {$identity} should be refused" );
            }
            catch ( ezcBaseValueException $e )
            {
            }
        }
        $this->assertSame( '', $o->identity );
        $o->identity = 'a@example.com';
        $o->identity = 'a@Sub.Example.com';
        $this->assertSame( 'a@Sub.Example.com', $o->identity );
    }

    public function testIdentityBeforeDomainAndMixedCase()
    {
        $o = new ezcMailDkimOptions( array( 'identity' => 'a@example.com', 'domain' => 'Example.COM' ) );
        $this->assertSame( 'Example.COM', $o->domain );
    }

    public function testDomainChangeCannotOrphanIdentity()
    {
        $o = new ezcMailDkimOptions( array( 'domain' => 'example.com', 'identity' => 'a@example.com' ) );
        $this->expectException( ezcBaseValueException::class );
        $o->domain = 'other.org';
    }

    public function testPassphraseIsNotInExceptionMessage()
    {
        $o = new ezcMailDkimOptions();
        try
        {
            $o->passphrase = array( 'secret-value' );
            $this->fail( 'Expected exception was not thrown' );
        }
        catch ( ezcBaseValueException $e )
        {
            $this->assertStringNotContainsString( 'secret-value', $e->getMessage() );
        }
    }

    public function testUnknownProperty()
    {
        $o = new ezcMailDkimOptions();
        $this->expectException( ezcBasePropertyNotFoundException::class );
        $o->nothing = 1;
    }
}
?>
