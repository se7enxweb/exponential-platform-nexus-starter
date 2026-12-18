<?php
/**
 * File containing the ezcCacheTestServices class.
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
 * @package Cache
 * @version //autogentag//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

use PHPUnit\Framework\Assert;

/**
 * Decides whether the tests that need an external service or a PHP extension
 * run, skip or fail.
 *
 * Environment variables:
 *
 * - CACHE_TEST_MEMCACHE_HOST, CACHE_TEST_MEMCACHE_PORT: the memcached server
 *   the Memcache tests use (default localhost:11211). When the host is set,
 *   a missing memcache extension or an unreachable server fails the tests
 *   instead of skipping them, so a CI job cannot pass without running them.
 * - CACHE_TEST_REQUIRE_APCU=1: a missing or disabled APCu extension fails the
 *   APCu tests instead of skipping them.
 *
 * Without these variables the tests skip, as before, when the service or the
 * extension is not there.
 *
 * @package Cache
 * @subpackage Tests
 */
class ezcCacheTestServices
{
    /**
     * Returns the memcached host the tests use.
     *
     * @return string
     */
    public static function memcacheHost()
    {
        $host = getenv( 'CACHE_TEST_MEMCACHE_HOST' );
        return ( $host === false || $host === '' ) ? 'localhost' : $host;
    }

    /**
     * Returns the memcached port the tests use.
     *
     * @return int
     */
    public static function memcachePort()
    {
        $port = getenv( 'CACHE_TEST_MEMCACHE_PORT' );
        return ( $port === false || $port === '' ) ? 11211 : (int) $port;
    }

    /**
     * Returns the Memcache storage and backend options for the test server.
     *
     * @param array $options Options to add or override.
     * @return array
     */
    public static function memcacheOptions( array $options = array() )
    {
        return array_merge(
            array( 'host' => self::memcacheHost(), 'port' => self::memcachePort(), 'ttl' => 10 ),
            $options
        );
    }

    /**
     * Skips (or fails, when a server was configured) unless the memcache and
     * zlib extensions are loaded and the memcached server answers.
     */
    public static function requireMemcache()
    {
        $required = getenv( 'CACHE_TEST_MEMCACHE_HOST' ) !== false && getenv( 'CACHE_TEST_MEMCACHE_HOST' ) !== '';
        $reason = null;
        if ( !ezcBaseFeatures::hasExtensionSupport( 'memcache' ) )
        {
            $reason = 'PHP must have Memcache support.';
        }
        else if ( !ezcBaseFeatures::hasExtensionSupport( 'zlib' ) )
        {
            $reason = 'PHP must be compiled with --with-zlib.';
        }
        else
        {
            $testMemcache = new Memcache();
            if ( @$testMemcache->connect( self::memcacheHost(), self::memcachePort() ) === false )
            {
                $reason = 'No Memcache server running on ' . self::memcacheHost() . ':' . self::memcachePort() . ' found.';
            }
            else
            {
                $testMemcache->close();
            }
        }
        if ( $reason !== null )
        {
            if ( $required )
            {
                Assert::fail( $reason . ' (CACHE_TEST_MEMCACHE_HOST is set, so the Memcache tests must run.)' );
            }
            Assert::markTestSkipped( $reason );
        }
    }

    /**
     * Skips (or fails, with CACHE_TEST_REQUIRE_APCU=1) unless APCu is loaded
     * and enabled.
     */
    public static function requireApcu()
    {
        $reason = null;
        if ( !extension_loaded( 'apcu' ) )
        {
            $reason = 'PHP must have the apcu extension.';
        }
        else if ( !apcu_enabled() )
        {
            $reason = 'APCu is loaded but disabled: run PHP with -d apc.enable_cli=1.';
        }
        if ( $reason !== null )
        {
            if ( getenv( 'CACHE_TEST_REQUIRE_APCU' ) === '1' )
            {
                Assert::fail( $reason . ' (CACHE_TEST_REQUIRE_APCU=1 is set, so the APCu tests must run.)' );
            }
            Assert::markTestSkipped( $reason );
        }
    }

    /**
     * Skips a test that removes file permissions when the suite runs as root,
     * because root reads and writes such files anyway.
     */
    public static function skipAsRoot()
    {
        if ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 )
        {
            Assert::markTestSkipped( 'Running as root: file permissions are not enforced for root.' );
        }
    }
}
