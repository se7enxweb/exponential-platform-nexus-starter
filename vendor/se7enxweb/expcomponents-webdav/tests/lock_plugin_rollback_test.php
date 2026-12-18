<?php
/**
 * Test case for the rollback of a failed deep LOCK.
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
 * @package Webdav
 * @subpackage Tests
 * @version //autogentag//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

require_once 'classes/test_auth.php';
require_once 'classes/transport_test_mock.php';

/**
 * Memory backend whose setProperty() fails for one configurable path.
 */
class ezcWebdavLockPluginRollbackTestBackend extends ezcWebdavMemoryBackend
{
    public $failPath = null;

    public function setProperty( $resource, ezcWebdavProperty $property )
    {
        if ( $this->failPath !== null && $resource === $this->failPath )
        {
            return false;
        }
        return parent::setProperty( $resource, $property );
    }
}

/**
 * Tests that a LOCK failing part-way restores the touched resources.
 *
 * @package Webdav
 * @version //autogen//
 */
class ezcWebdavLockPluginRollbackTest extends ezcTestCase
{
    protected $backend;

    protected $auth;

    public static function suite()
    {
        return new \PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    public function setUp(): void
    {
        $srv = ezcWebdavServer::getInstance();
        $srv->reset();
        $numConfigs = iterator_count( $srv->configurations );
        for ( $i = $numConfigs - 1; $i >= 0; --$i )
        {
            unset( $srv->configurations[$i] );
        }
        $srv->configurations[0] = new ezcWebdavServerConfiguration(
            '(.*)',
            'ezcWebdavTransportTestMock'
        );
        $srv->configurations[0]->pathFactory = new ezcWebdavBasicPathFactory( 'http://webdav' );

        $this->auth = new ezcWebdavTestAuth();
        $srv->auth  = $this->auth;
        $srv->pluginRegistry->registerPlugin( new ezcWebdavLockPluginConfiguration() );

        $tmpDir = $this->createTempDir( __CLASS__ );

        $this->backend = new ezcWebdavLockPluginRollbackTestBackend();
        $this->backend->options['lockFile'] = $tmpDir . '/backend.lock';
        $this->backend->addContents(
            array(
                'collection' => array(
                    'res_1' => '',
                    'subcol' => array(
                        'res_2' => '',
                        'res_3' => '',
                    ),
                ),
            )
        );
    }

    public function tearDown(): void
    {
        $srv = ezcWebdavServer::getInstance();
        $srv->auth = null;
        $srv->pluginRegistry->unregisterPlugin( new ezcWebdavLockPluginConfiguration() );
        $srv->reset();
        $this->backend = null;
        $this->removeTempDir();
    }

    protected function lockCollection()
    {
        $_SERVER = array(
            'DOCUMENT_ROOT'   => '/var/www/localhost/htdocs',
            'HTTP_USER_AGENT' => 'RFC compliant',
            'SCRIPT_FILENAME' => '/var/www/localhost/htdocs',
            'SERVER_NAME'     => 'webdav',
            'REQUEST_METHOD'  => 'LOCK',
            'REQUEST_URI'     => '/collection',
            'HTTP_DEPTH'      => 'infinity',
            'PHP_AUTH_USER'   => 'some',
            'PHP_AUTH_PW'     => 'thing',
        );
        ezcWebdavTestTransportInjector::reset();
        ezcWebdavTestTransportInjector::$requestBody = '<?xml version="1.0" encoding="utf-8"?>'
            . '<D:lockinfo xmlns:D="DAV:"><D:lockscope><D:exclusive/></D:lockscope>'
            . '<D:locktype><D:write/></D:locktype><D:owner>some</D:owner></D:lockinfo>';

        $errRep = error_reporting( E_ALL & ~E_WARNING );
        ob_start();
        ezcWebdavServer::getInstance()->handle( $this->backend );
        ob_end_clean();
        error_reporting( $errRep );
    }

    protected function activeLocks( $path )
    {
        $props = $this->backend->getAllProperties( $path );
        if ( !$props->contains( 'lockdiscovery' ) )
        {
            return 0;
        }
        return count( $props->get( 'lockdiscovery' )->activeLock );
    }

    public function testFailingSubtreeResourceRollsBack()
    {
        $this->backend->failPath = '/collection/subcol/res_3';

        $this->lockCollection();

        $this->assertNotSame( 'HTTP/1.1 200 OK', ezcWebdavTestTransportInjector::$responseStatus );
        foreach ( array( '/collection', '/collection/res_1', '/collection/subcol', '/collection/subcol/res_2', '/collection/subcol/res_3' ) as $path )
        {
            $this->assertSame( 0, $this->activeLocks( $path ), "Lock left on $path" );
        }
        $this->assertNotEmpty( $this->auth->tokenAssignement );
        foreach ( $this->auth->tokenAssignement as $user => $tokens )
        {
            foreach ( array_keys( $tokens ) as $token )
            {
                $this->assertFalse( $this->auth->ownsLock( $user, $token ) );
            }
        }
    }

    public function testControlWithoutFailingPathLocksEverything()
    {
        $this->lockCollection();

        $this->assertSame( 'HTTP/1.1 200 OK', ezcWebdavTestTransportInjector::$responseStatus );
        foreach ( array( '/collection', '/collection/res_1', '/collection/subcol', '/collection/subcol/res_2', '/collection/subcol/res_3' ) as $path )
        {
            $this->assertSame( 1, $this->activeLocks( $path ), "No lock on $path" );
        }
    }
}

?>
