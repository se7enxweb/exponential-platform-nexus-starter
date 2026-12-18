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

/**
 * Connection replaying a fixed server script, without a socket.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailScriptedConnection extends ezcMailTransportConnection
{
    public $sent = array();

    private $script;

    public function __construct( array $script )
    {
        $this->script = $script;
    }

    public function sendData( $data )
    {
        $this->sent[] = $data;
    }

    public function getLine( $trim = false )
    {
        if ( count( $this->script ) === 0 )
        {
            throw new ezcMailTransportException( 'Script exhausted.' );
        }
        $line = array_shift( $this->script );
        return $trim ? rtrim( $line, "\r\n" ) : $line;
    }
}

/**
 * Tests that the IMAP set keeps the messages of a FETCH sequence in sync.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailImapSetLiteralTest extends ezcTestCase
{
    private function literal( $subject, $body )
    {
        return "From: a@example.com\r\nTo: b@example.org\r\nSubject: {$subject}\r\n\r\n{$body}";
    }

    public function testMessageEndingInClosingParenthesis()
    {
        $first = $this->literal( 'one', "first body\r\n)\r\n" );
        $second = $this->literal( 'two', "second body\r\n" );
        $script = array(
            "* 1 FETCH (RFC822 {" . strlen( $first ) . "}\r\n",
        );
        foreach ( explode( "\n", $first ) as $i => $line )
        {
            if ( $line !== '' )
            {
                $script[] = $line . "\n";
            }
        }
        $script[] = ")\r\n";
        $script[] = "A0001 OK Fetch completed.\r\n";
        $script[] = "* 2 FETCH (RFC822 {" . strlen( $second ) . "}\r\n";
        foreach ( explode( "\n", $second ) as $line )
        {
            if ( $line !== '' )
            {
                $script[] = $line . "\n";
            }
        }
        $script[] = ")\r\n";
        $script[] = "A0002 OK Fetch completed.\r\n";

        $connection = new ezcMailScriptedConnection( $script );
        $set = new ezcMailImapSet( $connection, array( 1, 2 ) );
        $parser = new ezcMailParser();
        $mails = $parser->parseMail( $set );

        $this->assertEquals( 2, count( $mails ) );
        $this->assertEquals( 'one', $mails[0]->subject );
        $this->assertEquals( 'two', $mails[1]->subject );
        $this->assertEquals( "first body\n)", str_replace( "\r\n", "\n", rtrim( $mails[0]->body->text ) ) );
        $this->assertEquals( 'second body', rtrim( $mails[1]->body->text ) );
        $this->assertEquals(
            array( 'A0001 FETCH 1 RFC822', 'A0002 FETCH 2 RFC822' ),
            $connection->sent
        );
    }
}
?>
