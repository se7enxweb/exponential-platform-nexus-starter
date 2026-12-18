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

require_once __DIR__ . '/dkim_test_verifier.php';

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDkimSignerTest extends ezcTestCase
{
    private static $keyFile;
    private static $public;
    private $savedLineBreak;

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( 'ezcMailDkimSignerTest' );
    }

    public static function setUpBeforeClass(): void
    {
        $pair = ezcMailDkimTestVerifier::createKeyPair();
        self::$keyFile = $pair['file'];
        self::$public = $pair['public'];
    }

    public static function tearDownAfterClass(): void
    {
        ezcMailDkimTestVerifier::removeKeyFile( self::$keyFile );
    }

    protected function setUp(): void
    {
        $this->savedLineBreak = ezcMailTools::lineBreak();
    }

    protected function tearDown(): void
    {
        ezcMailTools::setLineBreak( $this->savedLineBreak );
        $this->tearDownTempFiles();
    }

    private function signer( array $options = array() )
    {
        $options += array(
            'domain' => 'example.com',
            'selector' => 'mail2026',
            'privateKeyFile' => self::$keyFile,
        );
        return new ezcMailDkimSigner( new ezcMailDkimOptions( $options ) );
    }

    private function headers( $lb = "\r\n" )
    {
        return 'From: Sender <sender@example.com>' . $lb
            . 'To: rcpt@example.net' . $lb
            . 'Subject: Hello   world' . $lb
            . 'Date: Mon, 24 Nov 2026 10:00:00 +0100' . $lb
            . 'Message-Id: <1@example.com>' . $lb
            . 'MIME-Version: 1.0' . $lb
            . 'Content-Type: text/plain; charset=utf-8' . $lb
            . 'Bcc: hidden@example.net';
    }

    private function message( $signature, $headers, $body, $lb = "\r\n" )
    {
        return $signature . $lb . $headers . $lb . $lb . $body;
    }

    private function tags( $signature )
    {
        $tags = array();
        foreach ( explode( ';', preg_replace( '/\r?\n(?=[ \t])/', '', substr( $signature, strlen( 'DKIM-Signature:' ) ) ) ) as $part )
        {
            $eq = strpos( $part, '=' );
            if ( $eq !== false )
            {
                $tags[trim( substr( $part, 0, $eq ) )] = trim( substr( $part, $eq + 1 ) );
            }
        }
        return $tags;
    }

    public function testVerifiableSignature()
    {
        $body = "Hello,\r\n\r\nthis is a test.\r\n";
        $sig = $this->signer()->signatureHeader( $this->headers(), $body );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), $body ), self::$public ), $v->error );
        $tags = $this->tags( $sig );
        $this->assertSame( 'example.com', $tags['d'] );
        $this->assertSame( 'mail2026', $tags['s'] );
        $this->assertSame( 'relaxed/relaxed', $tags['c'] );
        $this->assertSame( '1', $tags['v'] );
        $this->assertSame( 'rsa-sha256', $tags['a'] );
    }

    public function testFoldedLinesAreShort()
    {
        $sig = $this->signer()->signatureHeader( $this->headers(), "x\r\n" );
        foreach ( explode( "\r\n", $sig ) as $line )
        {
            $this->assertLessThanOrEqual( 78, strlen( $line ) );
        }
        $this->assertStringNotContainsString( "\r\n\r\n", $sig );
        $this->assertStringEndsNotWith( "\r\n", $sig );
    }

    public function testKnownBodyHash()
    {
        $body = "Hi.\r\n\r\nWe lost the game.  Are you hungry yet?\r\n\r\nJoe.\r\n";
        $sig = $this->signer()->signatureHeader( $this->headers(), $body );
        $tags = $this->tags( $sig );
        $this->assertSame( '2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8=', preg_replace( '/\s+/', '', $tags['bh'] ) );
    }

    public function testEmptyBody()
    {
        $sig = $this->signer()->signatureHeader( $this->headers(), '' );
        $tags = $this->tags( $sig );
        $this->assertSame( '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=', preg_replace( '/\s+/', '', $tags['bh'] ) );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), '' ), self::$public ), $v->error );
    }

    public function testOnlyPresentFieldsAreListed()
    {
        $sig = $this->signer()->signatureHeader( $this->headers(), "x\r\n" );
        $h = array_map( 'strtolower', array_map( 'trim', explode( ':', preg_replace( '/\s+/', '', $this->tags( $sig )['h'] ) ) ) );
        foreach ( array( 'from', 'to', 'subject', 'date', 'message-id', 'mime-version', 'content-type' ) as $name )
        {
            $this->assertContains( $name, $h );
        }
        foreach ( array( 'cc', 'list-unsubscribe', 'reply-to', 'list-id', 'content-transfer-encoding' ) as $name )
        {
            $this->assertNotContains( $name, $h );
        }
    }

    public function testChangedSubjectBreaksSignature()
    {
        $body = "x\r\n";
        $sig = $this->signer()->signatureHeader( $this->headers(), $body );
        $changed = str_replace( 'Hello   world', 'Hello there', $this->headers() );
        $v = new ezcMailDkimTestVerifier();
        $this->assertFalse( $v->verify( $this->message( $sig, $changed, $body ), self::$public ) );
    }

    public function testChangedBodyBreaksSignature()
    {
        $sig = $this->signer()->signatureHeader( $this->headers(), "x\r\n" );
        $v = new ezcMailDkimTestVerifier();
        $this->assertFalse( $v->verify( $this->message( $sig, $this->headers(), "y\r\n" ), self::$public ) );
    }

    public function testMailWithoutFrom()
    {
        $headers = 'To: rcpt@example.net' . "\r\n" . 'Subject: x';
        try
        {
            $this->signer()->signatureHeader( $headers, "x\r\n" );
            $this->fail( 'Expected exception not thrown.' );
        }
        catch ( ezcMailException $e )
        {
            $this->assertStringContainsString( 'From', $e->getMessage() );
        }
    }

    public function testMailGeneratedWithLfLineEnds()
    {
        ezcMailTools::setLineBreak( "\n" );
        $headers = $this->headers( "\n" );
        $body = "Line one  \nline two\n\n";
        $sig = $this->signer()->signatureHeader( $headers, $body );
        $this->assertStringNotContainsString( "\r", $sig );
        $raw = $this->message( $sig, $headers, $body, "\n" );
        $v = new ezcMailDkimTestVerifier();
        // The verifier converts to CRLF, as a transport does.
        $this->assertTrue( $v->verify( str_replace( "\n", "\r\n", $raw ), self::$public ), $v->error );
    }

    public function testBccIsNeverSigned()
    {
        $signer = $this->signer( array( 'headers' => array( 'From', 'To', 'Bcc', 'Subject' ) ) );
        $sig = $signer->signatureHeader( $this->headers(), "x\r\n" );
        // Only the h= tag names the signed fields: the base64 of b= and bh= may contain "bcc" by chance.
        $h = array_map( 'strtolower', explode( ':', preg_replace( '/\s+/', '', $this->tags( $sig )['h'] ) ) );
        $this->assertNotContains( 'bcc', $h );
        $this->assertContains( 'from', $h );
    }

    public function testFromIsAddedWhenNotConfigured()
    {
        $signer = $this->signer( array( 'headers' => array( 'Subject' ) ) );
        $sig = $signer->signatureHeader( $this->headers(), "x\r\n" );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), "x\r\n" ), self::$public ), $v->error );
        $this->assertMatchesRegularExpression( '/h=From:/', preg_replace( '/\r\n /', ' ', $sig ) );
    }

    public function testTimestampDefaultAndOff()
    {
        $tags = $this->tags( $this->signer()->signatureHeader( $this->headers(), "x\r\n" ) );
        $this->assertArrayHasKey( 't', $tags );
        $this->assertEqualsWithDelta( time(), (int) $tags['t'], 5 );

        $tags = $this->tags( $this->signer( array( 'timestamp' => false ) )->signatureHeader( $this->headers(), "x\r\n" ) );
        $this->assertArrayNotHasKey( 't', $tags );
        $this->assertArrayNotHasKey( 'x', $tags );
    }

    public function testExpirationAndIdentity()
    {
        $signer = $this->signer( array( 'expiration' => 600, 'identity' => '@example.com' ) );
        $sig = $signer->signatureHeader( $this->headers(), "x\r\n" );
        $tags = $this->tags( $sig );
        $this->assertSame( '@example.com', $tags['i'] );
        $this->assertSame( (int) $tags['t'] + 600, (int) $tags['x'] );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), "x\r\n" ), self::$public ), $v->error );
    }

    public function testNoBodyLengthTag()
    {
        $tags = $this->tags( $this->signer()->signatureHeader( $this->headers(), "x\r\n" ) );
        $this->assertArrayNotHasKey( 'l', $tags );
    }

    public function testRepeatedFieldsAreSignedBottomUp()
    {
        $headers = $this->headers() . "\r\nReceived: a\r\nReceived: b";
        $signer = $this->signer( array( 'headers' => array( 'From', 'Received' ) ) );
        $sig = $signer->signatureHeader( $headers, "x\r\n" );
        $this->assertSame( 2, substr_count( strtolower( $sig ), 'received' ) );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $headers, "x\r\n" ), self::$public ), $v->error );
    }

    public function testFoldedHeaderValueIsSigned()
    {
        $headers = "From: sender@example.com\r\nSubject: a very long subject\r\n\t that is folded\r\n  twice";
        $sig = $this->signer()->signatureHeader( $headers, "x\r\n" );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $headers, "x\r\n" ), self::$public ), $v->error );
    }

    public function testLongHeaderListStillVerifies()
    {
        $signer = $this->signer( array( 'headers' => array(
            'From', 'To', 'Cc', 'Subject', 'Date', 'Message-Id', 'Reply-To', 'MIME-Version', 'Content-Type',
            'Content-Transfer-Encoding', 'List-Id', 'List-Unsubscribe', 'List-Unsubscribe-Post',
        ) ) );
        $headers = $this->headers() . "\r\nCc: c@example.net\r\nReply-To: r@example.com\r\nList-Id: <l.example.com>\r\n"
            . "Content-Transfer-Encoding: 8bit\r\nList-Unsubscribe: <mailto:u@example.com>\r\nList-Unsubscribe-Post: List-Unsubscribe=One-Click";
        $sig = $signer->signatureHeader( $headers, "x\r\n" );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $headers, "x\r\n" ), self::$public ), $v->error );
    }

    public function testConfiguredNamesAreMatchedCaseInsensitively()
    {
        $signer = $this->signer( array( 'headers' => array( 'subject', 'FROM', 'from', 'BCC' ) ) );
        $sig = $signer->signatureHeader( $this->headers(), "x\r\n" );
        $h = preg_replace( '/\s+/', '', $this->tags( $sig )['h'] );
        $this->assertSame( 'FROM:subject', $h );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), "x\r\n" ), self::$public ), $v->error );
    }

    public function testMissingRequiredOptions()
    {
        foreach ( array( 'domain', 'selector', 'privateKeyFile' ) as $missing )
        {
            $options = array( 'domain' => 'example.com', 'selector' => 's', 'privateKeyFile' => self::$keyFile );
            unset( $options[$missing] );
            try
            {
                new ezcMailDkimSigner( new ezcMailDkimOptions( $options ) );
                $this->fail( "Expected exception for missing {$missing}." );
            }
            catch ( ezcMailException $e )
            {
                $this->assertStringContainsString( $missing, $e->getMessage() );
            }
        }
    }

    /**
     * Temporary files created by a test, removed in tearDown().
     *
     * @var array(string)
     */
    private $tempFiles = array();

    /**
     * Writes $content to a new temporary file that is removed after the test.
     */
    private function tempFile( $content )
    {
        $file = tempnam( sys_get_temp_dir(), 'dkimkey' );
        $this->assertNotFalse( $file );
        $this->tempFiles[] = $file;
        file_put_contents( $file, $content );
        chmod( $file, 0600 );
        return $file;
    }

    /**
     * Creates a key of the given type, or skips the test when openssl cannot.
     */
    private function newKey( array $config )
    {
        $key = @openssl_pkey_new( $config );
        while ( openssl_error_string() !== false )
        {
        }
        if ( $key === false )
        {
            $this->markTestSkipped( 'openssl cannot generate this key here.' );
        }
        return $key;
    }

    private function exportKey( $key, $passphrase = null )
    {
        $pem = '';
        $this->assertTrue( openssl_pkey_export( $key, $pem, $passphrase ) );
        return $pem;
    }

    /**
     * Asserts that the constructor throws $class and that the message leaks
     * neither key text nor passphrase. Returns the exception message.
     */
    private function assertKeyFails( $class, $file, $passphrase = '', $secret = null )
    {
        try
        {
            $this->signer( array( 'privateKeyFile' => $file, 'passphrase' => $passphrase ) );
        }
        catch ( Exception $e )
        {
            $this->assertInstanceOf( $class, $e );
            $this->assertStringNotContainsString( 'PRIVATE KEY', $e->getMessage() );
            if ( $secret !== null )
            {
                $this->assertStringNotContainsString( $secret, $e->getMessage() );
            }
            return $e->getMessage();
        }
        $this->fail( "Expected {$class} not thrown." );
    }

    public function testMissingKeyFile()
    {
        $file = sys_get_temp_dir() . '/dkimkey-does-not-exist-' . uniqid();
        $this->assertKeyFails( 'ezcBaseFileNotFoundException', $file );
    }

    public function testUnreadableKeyFile()
    {
        if ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 )
        {
            $this->markTestSkipped( 'Running as root: file permissions are not enforced.' );
        }
        $file = $this->tempFile( $this->exportKey( $this->newKey( array( 'private_key_bits' => 2048 ) ) ) );
        chmod( $file, 0000 );
        try
        {
            clearstatcache();
            if ( is_readable( $file ) )
            {
                $this->markTestSkipped( 'The file is still readable after chmod 000.' );
            }
            $this->assertKeyFails( 'ezcBaseFilePermissionException', $file );
        }
        finally
        {
            chmod( $file, 0600 );
        }
    }

    public function testKeyFileWithPlainText()
    {
        $file = $this->tempFile( "this is not a key\n" );
        $this->assertKeyFails( 'ezcMailException', $file );
    }

    public function testKeyFileWithGarbagePemBlock()
    {
        $file = $this->tempFile( "-----BEGIN PRIVATE KEY-----\nQUJDREVGR0hJSktMTU5PUA==\n-----END PRIVATE KEY-----\n" );
        $this->assertKeyFails( 'ezcMailException', $file );
    }

    public function testEncryptedKeyWithWrongPassphrase()
    {
        $file = $this->tempFile( $this->exportKey( $this->newKey( array( 'private_key_bits' => 2048 ) ), 'secret' ) );
        $this->assertKeyFails( 'ezcMailException', $file, 'wrong-pass-phrase', 'wrong-pass-phrase' );
        $this->assertKeyFails( 'ezcMailException', $file, 'wrong-pass-phrase', 'secret' );
    }

    public function testEncryptedKeyWithEmptyPassphrase()
    {
        $file = $this->tempFile( $this->exportKey( $this->newKey( array( 'private_key_bits' => 2048 ) ), 'secret' ) );
        $this->assertKeyFails( 'ezcMailException', $file, '', 'secret' );
    }

    public function testEncryptedKeyWithRightPassphraseSigns()
    {
        $key = $this->newKey( array( 'private_key_bits' => 2048 ) );
        $details = openssl_pkey_get_details( $key );
        $file = $this->tempFile( $this->exportKey( $key, 'secret' ) );
        $signer = $this->signer( array( 'privateKeyFile' => $file, 'passphrase' => 'secret' ) );
        $body = "Hello.\r\n";
        $sig = $signer->signatureHeader( $this->headers(), $body );
        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $this->message( $sig, $this->headers(), $body ), $details['key'] ), $v->error );
    }

    public function testKeyUnder1024BitsIsRejected()
    {
        $file = $this->tempFile( $this->exportKey( $this->newKey( array( 'private_key_bits' => 768, 'private_key_type' => OPENSSL_KEYTYPE_RSA ) ) ) );
        $message = $this->assertKeyFails( 'ezcMailException', $file );
        $this->assertStringContainsString( '768', $message );
        $this->assertStringContainsString( 'bits', $message );
    }

    public function testNonRsaKeyIsRejected()
    {
        $key = $this->newKey( array( 'private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1' ) );
        $file = $this->tempFile( $this->exportKey( $key ) );
        $message = $this->assertKeyFails( 'ezcMailException', $file );
        $this->assertStringContainsString( 'RSA', $message );
    }

    protected function tearDownTempFiles()
    {
        foreach ( $this->tempFiles as $file )
        {
            if ( file_exists( $file ) )
            {
                @chmod( $file, 0600 );
                unlink( $file );
            }
        }
        $this->tempFiles = array();
    }
}
