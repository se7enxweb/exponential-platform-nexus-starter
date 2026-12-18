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
 * @version //autogentag//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */
require_once( dirname( __FILE__ ) . '/fake_smtp_test_case.php' );

/**
 * Tests the VERP mode of the SMTP transport.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailTransportSmtpVerpTest extends ezcMailTransportSmtpLocalTestCase
{
    private static function createVerpMail( $returnPath = 'bounces@example.org' )
    {
        $mail = self::createMail();
        $mail->to = array( new ezcMailAddress( 'a@example.net' ) );
        $mail->addCc( new ezcMailAddress( 'b@example.net' ) );
        if ( $returnPath !== null )
        {
            $mail->returnPath = new ezcMailAddress( $returnPath );
        }
        return $mail;
    }

    private static function dataLines( array $received )
    {
        $transactions = array();
        $current = array();
        foreach ( $received as $entry )
        {
            if ( $entry[0] === 'data' )
            {
                $current[] = $entry[1];
            }
            elseif ( $entry[0] === 'end-of-data' )
            {
                $transactions[] = $current;
                $current = array();
            }
        }
        return $transactions;
    }

    public function testOneTransactionPerRecipient()
    {
        $server = $this->startServer();
        self::createTransport( $server, '', '', array( 'verp' => true ) )->send( self::createVerpMail() );
        $received = $server->received();

        $commands = array();
        foreach ( $received as $entry )
        {
            if ( $entry[0] === 'command' )
            {
                $commands[] = rtrim( $entry[1], "\r\n" );
            }
        }
        $this->assertSame( array(
            'MAIL FROM:<bounces+a=example.net@example.org>', 'RCPT TO:<a@example.net>', 'DATA',
            'MAIL FROM:<bounces+b=example.net@example.org>', 'RCPT TO:<b@example.net>', 'DATA',
            'QUIT' ), array_slice( $commands, 1 ) );

        $data = self::dataLines( $received );
        $this->assertCount( 2, $data );
        $this->assertNotEmpty( $data[0] );
        $this->assertSame( $data[0], $data[1] );
    }

    public function testCustomDelimiter()
    {
        $server = $this->startServer();
        self::createTransport( $server, '', '', array( 'verp' => true, 'verpDelimiter' => '-' ) )->send( self::createVerpMail() );
        $this->assertContains( 'MAIL FROM:<bounces-a=example.net@example.org>', $server->commands() );
    }

    public function testNoReturnPathSendsOneTransaction()
    {
        $server = $this->startServer();
        self::createTransport( $server, '', '', array( 'verp' => true ) )->send( self::createVerpMail( null ) );
        $this->assertSame( array( 'MAIL FROM:<from@example.com>', 'RCPT TO:<a@example.net>', 'RCPT TO:<b@example.net>', 'DATA', 'QUIT' ),
                           array_slice( $server->commands(), 1 ) );
    }

    public function testRefusedLaterRecipient()
    {
        $server = $this->startServer( array( 'refuse_rcpt' => array( 'b@example.net' ) ) );
        try
        {
            self::createTransport( $server, '', '', array( 'verp' => true ) )->send( self::createVerpMail() );
            $this->fail( 'Expected exception was not thrown.' );
        }
        catch ( ezcMailTransportException $e )
        {
            $this->assertStringContainsString( 'b@example.net', $e->getMessage() );
        }
        $ends = 0;
        foreach ( $server->received() as $entry )
        {
            $ends += ( $entry[0] === 'end-of-data' ) ? 1 : 0;
        }
        $this->assertSame( 1, $ends );
    }

    public function testOptionOffKeepsSingleTransaction()
    {
        $server = $this->startServer();
        self::createTransport( $server )->send( self::createVerpMail() );
        $this->assertSame( array( 'MAIL FROM:<bounces@example.org>', 'RCPT TO:<a@example.net>', 'RCPT TO:<b@example.net>', 'DATA', 'QUIT' ),
                           array_slice( $server->commands(), 1 ) );
    }

    public function testOptionValidation()
    {
        $options = new ezcMailSmtpTransportOptions();
        $this->assertFalse( $options->verp );
        $this->assertSame( '+', $options->verpDelimiter );
        foreach ( array( array( 'verp', 'yes' ), array( 'verp', 1 ), array( 'verpDelimiter', '.' ), array( 'verpDelimiter', 1 ) ) as $case )
        {
            try
            {
                $options->{$case[0]} = $case[1];
                $this->fail( "Expected exception for {$case[0]}." );
            }
            catch ( ezcBaseValueException $e )
            {
            }
        }
    }

    public function testDuplicateRecipientIsSentOnce()
    {
        $server = $this->startServer();
        $mail = self::createVerpMail();
        $mail->addBcc( new ezcMailAddress( 'A@Example.net' ) );
        self::createTransport( $server, '', '', array( 'verp' => true ) )->send( $mail );
        $this->assertSame( 2, count( array_filter( $server->commands(), function ( $c ) { return strpos( $c, 'RCPT TO:' ) === 0; } ) ) );
    }

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }
}
?>
