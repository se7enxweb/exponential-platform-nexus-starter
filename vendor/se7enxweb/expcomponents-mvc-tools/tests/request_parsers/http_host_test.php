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
 * @package MvcTools
 * @subpackage Tests
 */

/**
 * Test the host handling of the HTTP request parser.
 *
 * @package MvcTools
 * @subpackage Tests
 */
class ezcMvcToolsHttpRequestParserHostTest extends ezcTestCase
{
    private $serverBackup;

    protected function setUp(): void
    {
        $this->serverBackup = $_SERVER;
    }

    protected function tearDown(): void
    {
        $_SERVER = $this->serverBackup;
    }

    private function hostFor( $httpHost, $serverName )
    {
        unset( $_SERVER['HTTP_HOST'], $_SERVER['SERVER_NAME'] );
        if ( $httpHost !== null )
        {
            $_SERVER['HTTP_HOST'] = $httpHost;
        }
        if ( $serverName !== null )
        {
            $_SERVER['SERVER_NAME'] = $serverName;
        }
        $parser = new ezcMvcHttpRequestParser();
        return $parser->createRequest()->host;
    }

    public static function acceptedHosts()
    {
        return array(
            array( 'api.example:8443' ),
            array( '[2001:db8::1]:8080' ),
            array( 'localhost' ),
            array( '10.0.0.1' ),
        );
    }

    /**
     * @dataProvider acceptedHosts
     */
    public function testAcceptedHost( $host )
    {
        self::assertSame( $host, $this->hostFor( $host, 'server.example' ) );
    }

    public static function refusedHosts()
    {
        return array(
            array( 'evil.example/x' ),
            array( 'a b' ),
            array( '"x"' ),
            array( "host\r\n" ),
            array( "evil.example\n" ),
        );
    }

    /**
     * @dataProvider refusedHosts
     */
    public function testRefusedHostFallsBackToServerName( $host )
    {
        self::assertSame( 'server.example', $this->hostFor( $host, 'server.example' ) );
    }

    public function testNoServerName()
    {
        self::assertSame( 'localhost.localdomain', $this->hostFor( 'evil.example/x', null ) );
        self::assertSame( 'localhost.localdomain', $this->hostFor( null, null ) );
    }

    public function testInvalidServerName()
    {
        self::assertSame( 'localhost.localdomain', $this->hostFor( 'evil.example/x', 'bad name' ) );
    }

    public function testServerNameWithoutHostHeader()
    {
        self::assertSame( 'server.example', $this->hostFor( null, 'server.example' ) );
    }

    public static function prefixes()
    {
        return array(
            array( '/app@v1', '/app@v1/content/list', '/content/list' ),
            array( '/api(v2)', '/api(v2)/x', '/x' ),
        );
    }

    /**
     * @dataProvider prefixes
     */
    public function testPrefixIsRemovedLiterally( $prefix, $uri, $expected )
    {
        $_SERVER['REQUEST_URI'] = $uri;
        $parser = new ezcMvcHttpRequestParser();
        $parser->prefix = $prefix;
        self::assertSame( $expected, $parser->createRequest()->uri );
    }

    public static function suite()
    {
        return new \PHPUnit\Framework\TestSuite( __CLASS__ );
    }
}
