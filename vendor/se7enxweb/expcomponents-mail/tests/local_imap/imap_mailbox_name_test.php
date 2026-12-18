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
 * Tests for ezcMailImapMailboxName.
 *
 * @package Mail
 * @subpackage Tests
 */
class ezcMailImapMailboxNameTest extends \PHPUnit\Framework\TestCase
{
    protected function tearDown(): void
    {
        ezcMailImapMailboxName::$useMbstring = true;
    }

    public static function providerMode()
    {
        return array( array( true ), array( false ) );
    }

    /** @dataProvider providerMode */
    public function testRfcExample( $mb )
    {
        ezcMailImapMailboxName::$useMbstring = $mb;
        $utf8 = "~peter/mail/\xe5\x8f\xb0\xe5\x8c\x97/\xe6\x97\xa5\xe6\x9c\xac\xe8\xaa\x9e";
        $this->assertSame( '~peter/mail/&U,BTFw-/&ZeVnLIqe-', ezcMailImapMailboxName::encode( $utf8 ) );
        $this->assertSame( $utf8, ezcMailImapMailboxName::decode( '~peter/mail/&U,BTFw-/&ZeVnLIqe-' ) );
    }

    /** @dataProvider providerMode */
    public function testAmpersand( $mb )
    {
        ezcMailImapMailboxName::$useMbstring = $mb;
        $this->assertSame( 'A&-B', ezcMailImapMailboxName::encode( 'A&B' ) );
        $this->assertSame( 'A&B', ezcMailImapMailboxName::decode( 'A&-B' ) );
    }

    /** @dataProvider providerMode */
    public function testRoundTrip( $mb )
    {
        ezcMailImapMailboxName::$useMbstring = $mb;
        $this->assertSame( 'Entw&APw-rfe', ezcMailImapMailboxName::encode( "Entw\xc3\xbcrfe" ) );
        foreach ( array( "Entw\xc3\xbcrfe", "Mail \xf0\x9f\x98\x80 & more", "\xf0\x9f\x98\x80", 'INBOX.Sub', '' ) as $name )
        {
            $this->assertSame( $name, ezcMailImapMailboxName::decode( ezcMailImapMailboxName::encode( $name ) ) );
        }
        $this->assertSame( '&2D3eAA-', ezcMailImapMailboxName::encode( "\xf0\x9f\x98\x80" ) );
    }

    /** @dataProvider providerMode */
    public function testQuote( $mb )
    {
        ezcMailImapMailboxName::$useMbstring = $mb;
        $this->assertSame( '"INBOX"', ezcMailImapMailboxName::quote( 'INBOX' ) );
        $this->assertSame( '"a\\"b\\\\c"', ezcMailImapMailboxName::quote( 'a"b\\c' ) );
        $this->assertSame( '"Entw&APw-rfe"', ezcMailImapMailboxName::quote( "Entw\xc3\xbcrfe" ) );
    }

    /** @dataProvider providerMode */
    public function testMalformedDecodeReturnsInput( $mb )
    {
        ezcMailImapMailboxName::$useMbstring = $mb;
        foreach ( array( 'abc&APw', '&!!!-', '&A-', '&2D0-', '&3gA-', "caf\xc3\xa9" ) as $bad )
        {
            $this->assertSame( $bad, ezcMailImapMailboxName::decode( $bad ) );
        }
    }
}
