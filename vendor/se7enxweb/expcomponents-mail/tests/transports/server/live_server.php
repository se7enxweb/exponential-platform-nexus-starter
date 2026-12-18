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
 * Where the live mail servers of the transport tests are, read from the
 * environment.
 *
 * The tests in tests/transports talk to real IMAP, POP3 and SMTP servers. They
 * run only when MAIL_TEST_HOST is set and are skipped otherwise. The CI
 * workflow starts Dovecot (IMAP, POP3, SMTP submission with authentication)
 * and Mailpit (SMTP without authentication, STARTTLS and implicit TLS) and
 * seeds the mailboxes with tests/transports/server/seed.sh; see
 * tests/transports/server/README.md for the variables and their defaults.
 *
 * @package Mail
 * @subpackage Tests
 * @access private
 */
class ezcMailLiveServer
{
    /**
     * Returns the value of the environment variable MAIL_TEST_$name, or
     * $default when it is not set or empty.
     *
     * @param string $name
     * @param mixed $default
     * @return mixed
     */
    public static function get( $name, $default = null )
    {
        $value = getenv( 'MAIL_TEST_' . $name );
        return ( $value === false || $value === '' ) ? $default : $value;
    }

    /**
     * Returns the integer value of MAIL_TEST_$name, or $default.
     *
     * @param string $name
     * @param int $default
     * @return int
     */
    public static function port( $name, $default )
    {
        return (int) self::get( $name, $default );
    }

    /**
     * Returns whether the live servers are configured.
     *
     * @return bool
     */
    public static function isConfigured()
    {
        return self::get( 'HOST' ) !== null;
    }

    /**
     * The host name of the live servers.
     *
     * @return string
     */
    public static function host()
    {
        return self::get( 'HOST' );
    }

    /**
     * Skips $test when the live servers are not configured.
     *
     * @param PHPUnit\Framework\TestCase $test
     */
    public static function requireServer( PHPUnit\Framework\TestCase $test )
    {
        if ( !self::isConfigured() )
        {
            $test->markTestSkipped( 'No live mail server: set MAIL_TEST_HOST (see tests/transports/server/README.md).' );
        }
    }
}

/**
 * Test case base for the live transport tests: skips every test when no live
 * server is configured and provides getMock(), the PHPUnit 3 helper the tests
 * were written with, on top of PHPUnit 9.
 *
 * @package Mail
 * @subpackage Tests
 * @access private
 */
abstract class ezcMailLiveServerTestCase extends ezcTestCase
{
    protected function setUp(): void
    {
        ezcMailLiveServer::requireServer( $this );
    }

    /**
     * Returns a mock of $className: only the methods in $methods are
     * replaced, or all of them when $methods is empty. The constructor is
     * called with $arguments.
     *
     * @param string $className
     * @param array(string) $methods
     * @param array(mixed) $arguments
     * @return PHPUnit\Framework\MockObject\MockObject
     */
    protected function getMock( $className, array $methods = array(), array $arguments = array() )
    {
        $builder = $this->getMockBuilder( $className )
                        ->setConstructorArgs( $arguments );
        if ( count( $methods ) > 0 )
        {
            $builder->onlyMethods( $methods );
        }
        return $builder->getMock();
    }
}
?>
