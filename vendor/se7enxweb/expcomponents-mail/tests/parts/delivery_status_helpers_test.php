<?php
/**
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
 * @package Mail
 * @subpackage Tests
 */
class ezcMailDeliveryStatusHelpersTest extends ezcTestCase
{
    private function recipient( ezcMailDeliveryStatus $status, array $headers )
    {
        $i = $status->createRecipient();
        foreach ( $headers as $name => $value )
        {
            $status->recipients[$i][$name] = $value;
        }
        return $i;
    }

    public function testXtextEncodedPlus()
    {
        $r = ezcMailDeliveryStatus::decodeRecipient( 'rfc822; user+2Bshop@example.com' );
        $this->assertEquals( array( 'type' => 'rfc822', 'address' => 'user+shop@example.com' ), $r );
    }

    public function testPlusAddressKept()
    {
        $r = ezcMailDeliveryStatus::decodeRecipient( 'rfc822;user+shop@example.com' );
        $this->assertEquals( 'user+shop@example.com', $r['address'] );
    }

    public function testUtf8AddressWithEscape()
    {
        $r = ezcMailDeliveryStatus::decodeRecipient( 'utf-8; j\x{FC}rgen@example.org' );
        $this->assertEquals( 'utf-8', $r['type'] );
        $this->assertEquals( "j\u{FC}rgen@example.org", $r['address'] );
    }

    public function testUnknownAddressType()
    {
        $r = ezcMailDeliveryStatus::decodeRecipient( 'X-Local; mailbox 42' );
        $this->assertEquals( array( 'type' => 'x-local', 'address' => 'mailbox 42' ), $r );
    }

    public function testValueWithoutSemicolon()
    {
        $r = ezcMailDeliveryStatus::decodeRecipient( '  user@example.net ' );
        $this->assertEquals( array( 'type' => '', 'address' => 'user@example.net' ), $r );
    }

    public function testActionAndStatus()
    {
        $s = new ezcMailDeliveryStatus();
        $i = $this->recipient( $s, array( 'Action' => 'Failed', 'Status' => '5.1.1 (user unknown)' ) );
        $this->assertEquals( 'failed', $s->getRecipientAction( $i ) );
        $this->assertEquals( '5.1.1', $s->getRecipientStatus( $i ) );

        $j = $this->recipient( $s, array( 'Action' => 'delayed', 'Status' => '4.4.1' ) );
        $this->assertEquals( '4.4.1', $s->getRecipientStatus( $j ) );

        $k = $this->recipient( $s, array( 'Status' => 'unknown' ) );
        $this->assertEquals( '', $s->getRecipientStatus( $k ) );
        $this->assertEquals( '', $s->getRecipientAction( $k ) );
    }

    public function testFinalRecipientAddress()
    {
        $s = new ezcMailDeliveryStatus();
        $i = $this->recipient( $s, array(
            'Original-Recipient' => 'rfc822; orig@example.com',
            'Final-Recipient' => 'rfc822; final@example.com' ) );
        $this->assertEquals( 'final@example.com', $s->getRecipientAddress( $i ) );
    }

    public function testOriginalRecipientOnly()
    {
        $s = new ezcMailDeliveryStatus();
        $i = $this->recipient( $s, array( 'Original-Recipient' => 'rfc822; orig@example.org' ) );
        $this->assertEquals( 'orig@example.org', $s->getRecipientAddress( $i ) );
    }

    public function testIndexWithoutRecipient()
    {
        $s = new ezcMailDeliveryStatus();
        $this->assertEquals( '', $s->getRecipientAction( 3 ) );
        $this->assertEquals( '', $s->getRecipientStatus( 3 ) );
        $this->assertEquals( '', $s->getRecipientAddress( 3 ) );
    }
}
?>
