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
class ezcMailDkimTestVerifierTest extends ezcTestCase
{
    private static $keyFile;
    private static $public;

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( 'ezcMailDkimTestVerifierTest' );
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

    public function testRelaxedBodyHashOfRfcBody()
    {
        $body = "Hi.\r\n\r\nWe lost the game. Are you hungry yet?\r\n\r\nJoe.\r\n";
        $this->assertSame( '2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8=', ezcMailDkimTestVerifier::relaxedBodyHash( $body ) );
    }

    public function testRelaxedBodyHashOfEmptyBody()
    {
        $this->assertSame( '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=', ezcMailDkimTestVerifier::relaxedBodyHash( '' ) );
    }

    public function testRelaxedBodyRules()
    {
        $this->assertSame( "a b\r\nc\r\n", ezcMailDkimTestVerifier::relaxedBody( "a \t b \t\nc\r\r\n\r\n" ) );
        $this->assertSame( '', ezcMailDkimTestVerifier::relaxedBody( "\r\n\r\n" ) );
    }

    public function testRelaxedHeaderRules()
    {
        $this->assertSame( 'subject:a b c', ezcMailDkimTestVerifier::relaxedHeader( 'SubJect', " a \t b\r\n  c " ) );
        $this->assertSame( 'from:x', ezcMailDkimTestVerifier::relaxedHeader( 'From', "   x  " ) );
    }

    public function testVerifyAcceptsValidSignatureAndRejectsTampering()
    {
        $body = "Hello\r\n";
        $bh = ezcMailDkimTestVerifier::relaxedBodyHash( $body );
        $unsigned = 'v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.com; s=s1; h=from:subject; bh=' . $bh . '; b=';
        $input = "from:a@example.com\r\nsubject:Hi\r\n" . 'dkim-signature:' . $unsigned;
        openssl_sign( $input, $sig, file_get_contents( self::$keyFile ), OPENSSL_ALGO_SHA256 );
        $msg = 'DKIM-Signature: ' . $unsigned . base64_encode( $sig ) . "\r\n"
            . "From: a@example.com\r\nSubject:  Hi\r\n\r\n" . $body;

        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $msg, self::$public ), $v->error );

        $this->assertFalse( $v->verify( str_replace( 'Hello', 'Hellp', $msg ), self::$public ) );
        $this->assertSame( 'body hash mismatch', $v->error );
        $this->assertFalse( $v->verify( str_replace( 'Subject:  Hi', 'Subject: Ho', $msg ), self::$public ) );
        $this->assertSame( 'signature mismatch', $v->error );
    }

    public function testRepeatedFieldsFoldedSignatureAndAbsentHeader()
    {
        $body = "Hello\r\n";
        $bh = ezcMailDkimTestVerifier::relaxedBodyHash( $body );
        $unsigned = 'v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.com; s=s1; h=received:received:from:x-absent; bh=' . $bh . '; b=';
        $input = "received:first\r\nreceived:second\r\nfrom:a@example.com\r\n" . 'dkim-signature:' . $unsigned;
        openssl_sign( $input, $sig, file_get_contents( self::$keyFile ), OPENSSL_ALGO_SHA256 );
        $b = chunk_split( base64_encode( $sig ), 40, "\r\n\t" );
        $msg = 'DKIM-Signature: ' . $unsigned . rtrim( $b ) . "\r\n"
            . "Received: second\r\nReceived: first\r\nFrom: a@example.com\r\n\r\n" . $body;

        $v = new ezcMailDkimTestVerifier();
        $this->assertTrue( $v->verify( $msg, self::$public ), $v->error );

        $this->assertFalse( $v->verify( str_replace( 'h=received:received:from:x-absent', 'h=received:received:x-absent', $msg ), self::$public ) );
        $this->assertSame( 'From not signed', $v->error );
    }
}
