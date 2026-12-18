<?php
/**
 * ezcCacheStorageTest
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
 * @subpackage Tests
 * @version //autogen//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

require_once 'test_classes.php';
require_once 'test_services.php';

/**;
 * Test suite for ezcStorageFile class.
 *
 * @package Cache
 * @subpackage Tests
 */
class ezcCacheStorageFileTest extends ezcTestCase
{
    public function testGenerateIdentifier1()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ) );
        $id = $obj->generateIdentifier( 'contentstructuremenu/show_content_structure-2 file:foobar' );
        $this->assertEquals( 'contentstructuremenu'.DIRECTORY_SEPARATOR.'show_content_structure-2_file:foobar-.cache', $id );
    }

    public function testGenerateIdentifier2()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ) );
        $id = $obj->generateIdentifier( 'contentstructuremenu\show_content_structure-2 file:foobar' );
        $this->assertEquals( 'contentstructuremenu'.DIRECTORY_SEPARATOR.'show_content_structure-2_file:foobar-.cache', $id );
    }

    public function testGenerateIdentifier3()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ), array( 'extension' => '.c' ) );
        $id = $obj->generateIdentifier( 'contentstructuremenu\show_content_structure-2 file:foobar' );
        $this->assertEquals( 'contentstructuremenu'.DIRECTORY_SEPARATOR.'show_content_structure-2_file:foobar-.c', $id );
    }

    public function testGenerateIdentifier4()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ), array( 'extension' => '.c' ) );
        $id = $obj->generateIdentifier( 1 );
        $this->assertEquals( '1-.c', $id );
    }

    public function testGenerateIdentifier5()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ), array( 'extension' => '.c' ) );
        $id = $obj->generateIdentifier( 1, array( "foo" => "bar", "baz" => "bam" ) );
        $this->assertEquals( '1-baz=bam-foo=bar.c', $id );
    }

    public function testGenerateIdentifierRefusesParentDirectorySegments()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ) );
        $refused = 0;
        foreach ( array( '../outside', 'sub/../../outside', 'sub\..\..\outside', '..' ) as $id )
        {
            try
            {
                $obj->generateIdentifier( $id );
                $this->fail( "Expected exception was not thrown for ID '$id'." );
            }
            catch ( ezcBaseValueException $e )
            {
                $refused++;
            }
        }
        $this->assertEquals( 4, $refused );
    }

    public function testGenerateIdentifierAllowsDotsInsideNames()
    {
        $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ) );
        $id = $obj->generateIdentifier( 'not/a..parent/..dots' );
        $this->assertEquals( 'not'.DIRECTORY_SEPARATOR.'a..parent'.DIRECTORY_SEPARATOR.'..dots-.cache', $id );
    }

    public function testNulByteInIdIsRefused()
    {
        $storage = new ezcCacheStorageFilePlain( $this->createTempDir( __CLASS__ ) );
        $storage->store( 'existing', 'data' );
        $before = $this->listLocation( $storage->getLocation() );

        $id = "evil\0id";
        $calls = array(
            'store'          => function () use ( $storage, $id ) { $storage->store( $id, 'data' ); },
            'countDataItems' => function () use ( $storage, $id ) { $storage->countDataItems( $id ); },
            'delete'         => function () use ( $storage, $id ) { $storage->delete( $id ); },
        );
        $refused = 0;
        foreach ( $calls as $name => $call )
        {
            try
            {
                $call();
                $this->fail( "Expected exception was not thrown by $name()." );
            }
            catch ( ezcBaseValueException $e )
            {
                $refused++;
            }
        }
        $this->assertEquals( 3, $refused );
        $this->assertEquals( $before, $this->listLocation( $storage->getLocation() ) );
        $this->removeTempDir();
    }

    public function testNulByteInAttributeIsRefused()
    {
        $storage = new ezcCacheStorageFilePlain( $this->createTempDir( __CLASS__ ) );
        $before = $this->listLocation( $storage->getLocation() );

        $refused = 0;
        foreach ( array( array( "k\0ey" => 'value' ), array( 'key' => "val\0ue" ) ) as $attributes )
        {
            try
            {
                $storage->store( 'id', 'data', $attributes );
                $this->fail( 'Expected exception was not thrown for attributes ' . var_export( $attributes, true ) . '.' );
            }
            catch ( ezcBaseValueException $e )
            {
                $refused++;
            }
        }
        $this->assertEquals( 2, $refused );
        $this->assertEquals( $before, $this->listLocation( $storage->getLocation() ) );
        $this->removeTempDir();
    }

    public function testSlashInAttributeValueCreatesNoDirectory()
    {
        $storage = new ezcCacheStorageFilePlain( $this->createTempDir( __CLASS__ ) );
        $storage->store( 'id', 'data', array( 'k' => 'a/b' ) );
        $storage->store( 'id2', 'data2', array( 'k' => 'a\\b' ) );

        $this->assertEquals( 'data', $storage->restore( 'id', array( 'k' => 'a/b' ) ) );
        $this->assertEquals( 'data2', $storage->restore( 'id2', array( 'k' => 'a\\b' ) ) );
        $this->assertEquals( array(), glob( $storage->getLocation() . '*', GLOB_ONLYDIR ) );
        $this->removeTempDir();
    }

    public function testSearchIsLiteralForMetacharactersInId()
    {
        $storage = new ezcCacheStorageFilePlain( $this->createTempDir( __CLASS__ ) );
        $ids = array( 'a*b', 'a?b', 'a[1]', 'axb' );
        foreach ( $ids as $id )
        {
            $storage->store( $id, $id );
        }
        foreach ( $ids as $id )
        {
            $this->assertEquals( 1, $storage->countDataItems( $id ), "Count for <$id>." );
        }
        $this->assertEquals( 'a[1]', $storage->restore( 'a[1]', array(), true ) );
        $this->assertEquals( array( 'a?b' ), $storage->delete( 'a?b', array(), true ) );
        foreach ( array( 'a*b', 'a[1]', 'axb' ) as $id )
        {
            $this->assertEquals( 1, $storage->countDataItems( $id ), "Count for <$id> after delete." );
        }
        $this->removeTempDir();
    }

    public function testSearchIsLiteralForMetacharactersInAttributes()
    {
        $storage = new ezcCacheStorageFilePlain( $this->createTempDir( __CLASS__ ) );
        $storage->store( 'id', 'star', array( 'k' => 'x*' ) );
        $storage->store( 'id', 'y', array( 'k' => 'xy' ) );

        $this->assertEquals( 1, $storage->countDataItems( 'id', array( 'k' => 'x*' ) ) );
        $this->removeTempDir();
    }

    /**
     * Returns all paths below $location, sorted.
     *
     * @param string $location
     * @return array(string)
     */
    private function listLocation( $location )
    {
        $paths = array();
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator( $location, FilesystemIterator::SKIP_DOTS ),
            RecursiveIteratorIterator::SELF_FIRST
        );
        foreach ( $iterator as $path => $info )
        {
            $paths[] = $path;
        }
        sort( $paths );
        return $paths;
    }

    public function testInvalidConfigurationOption()
    {
        try
        {
            $obj = new ezcCacheStorageFileArray( $this->createTempDir( __CLASS__ ), array( 'eXtEnSiOn' => '.c' ) );
            $this->fail( 'Expected exception was not thrown' );
        }
        catch ( ezcBasePropertyNotFoundException $e )
        {
            return;
        }
    }

    public function testCountDataItems()
    {
        $cache = new ezcCacheStorageFileArray( $this->createTempDir( 'ezcCacheStorageFileTest' ), array( 'extension' => '.c' ) );
        $data = array(
            array(
                'attributes' => array( 'lang' => 'en', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'en', 'section' => 'articles' ),
            ),
            array(
                'attributes' => array( 'lang' => 'de', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'de', 'section' => 'articles' ),
            ),
            array(
                'attributes' => array( 'lang' => 'no', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'no', 'section' => 'articles' ),
            )
        );
        foreach ( $data as $id => $dataArr )
        {
            $cache->store( $id, $dataArr['content'], $dataArr['attributes'] );
        }

        $this->assertEquals( $cache->countDataItems( 0 ), 1, 'Count data items failed with ID.' );
        $this->assertEquals( $cache->countDataItems( null, array( 'lang' => 'no' ) ), 1, 'Count data items failed with attribute <lang>.' );
        $this->assertEquals( $cache->countDataItems( null, array( 'section' => 'articles' ) ), 3, 'Count data items failed with attribute <articles>.' );

        $this->removeTempDir();
    }

    public function testFalseLifetime()
    {
        $cache = new ezcCacheStorageFileArray(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.c', 'ttl' => false )
        );
        $data = array(
            'attributes' => array( 'lang' => 'en', 'section' => 'articles' ),
            'content'    => array( 'lang' => 'en', 'section' => 'articles' ),
        );

        $cache->store( 0, $data['attributes'], $data['content'] );

        $file = $cache->generateIdentifier( 0, $data['attributes'] );
        // Fake mtime and atime
        touch( $cache->getLocation() . '/' . $file, time() - 90000, time() - 90000 );

        $this->assertNotEquals( false, $cache->restore( 0, $data['attributes'] ) );

        $this->removeTempDir();
    }

    public function testDeleteRecursive()
    {
        $tempDir = $this->createTempDir( 'ezcCacheStorageFileTest' );
        $cache = new ezcCacheStorageFileArray( $tempDir, array( 'extension' => '.c' ) );
        $data = array(
            "foo" => array(
                'attributes' => array( 'lang' => 'en', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'en', 'section' => 'articles' ),
            ),
            "foo/bar" => array(
                'attributes' => array( 'lang' => 'de', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'de', 'section' => 'articles' ),
            ),
            "foo/baz" => array(
                'attributes' => array( 'lang' => 'no', 'section' => 'articles' ),
                'content'    => array( 'lang' => 'no', 'section' => 'articles' ),
            )
        );

        foreach ( $data as $id => $dataArr )
        {
            $cache->store( $id, $dataArr['content'], $dataArr['attributes'] );
        }

        $deleted = $cache->delete( null, array( "section" => "articles" ), true );

        $this->assertEquals(
            array_keys( $data ),
            $deleted,
            'Deleted keys not returned correctly from delete().'
        );

        $this->removeTempDir();
    }

    public function testPermissions()
    {
        $cache = new ezcCacheStorageFileArray(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.c', 'ttl' => false )
        );
        $data = array(
            'attributes' => array( 'lang' => 'en', 'section' => 'articles' ),
            'content'    => array( 'lang' => 'en', 'section' => 'articles' ),
        );

        $cache->store( 0, $data['attributes'], $data['content'] );
        $file = $cache->getLocation() . "/" . $cache->generateIdentifier( 0, $data['attributes'] );

        $this->assertEquals( 0644, ( fileperms( $file ) & 0777 ) );

        $cache->options->permissions = 0777;

        $cache->store( 1, $data['attributes'], $data['content'] );
        $file = $cache->getLocation() . "/" . $cache->generateIdentifier( 1, $data['attributes'] );

        $this->assertEquals( 0777,  ( fileperms( $file ) & 0777 ) );

        $this->removeTempDir();
    }

    public function testStoreReplacesEntryInOneStep()
    {
        if ( ezcBaseFeatures::os() === 'Windows' )
        {
            $this->markTestSkipped( 'Permissions are not applied on Windows.' );
        }
        $cache = new ezcCacheStorageFileArrayProbe(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.c', 'ttl' => false, 'permissions' => 0640 )
        );
        $file = $cache->getLocation() . '/' . $cache->generateIdentifier( 'one' );

        $cache->store( 'one', 'first' );
        $cache->probeFile = $file;
        $cache->store( 'one', 'second' );

        $this->assertTrue( $cache->existedDuringPrepare, 'Old entry was removed before the new data was written.' );
        $this->assertEquals( 'second', $cache->restore( 'one' ) );
        $this->assertEquals( array( basename( $file ) ), array_values( array_diff( scandir( $cache->getLocation() ), array( '.', '..' ) ) ) );
        clearstatcache();
        $this->assertEquals( 0640, fileperms( $file ) & 0777 );

        $this->removeTempDir();
    }

    public function testStoreWithMaximumLengthFileName()
    {
        $cache = new ezcCacheStorageFileArray(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.cache', 'ttl' => false )
        );
        $attributes = array( 'a' => str_repeat( 'x', 235 ) );
        $cache->store( 'long', 'data', $attributes );
        $this->assertEquals( 'data', $cache->restore( 'long', $attributes ) );

        $this->removeTempDir();
    }

    public function testStoreFailureLeavesNoTemporaryFile()
    {
        if ( ezcBaseFeatures::os() === 'Windows' || ( function_exists( 'posix_geteuid' ) && posix_geteuid() === 0 ) )
        {
            $this->markTestSkipped( 'Needs a non-root user on a POSIX system.' );
        }
        $cache = new ezcCacheStorageFileArray(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.c', 'ttl' => false )
        );
        $location = $cache->getLocation();
        $cache->store( 'one', 'old' );

        chmod( $location, 0500 );
        try
        {
            $cache->store( 'one', 'new' );
            $this->fail( 'Expected an exception.' );
        }
        catch ( ezcBaseFileIoException $e )
        {
        }
        catch ( ezcBaseFilePermissionException $e )
        {
        }
        finally
        {
            chmod( $location, 0700 );
        }

        $this->assertSame( array(), glob( $location . '/*.tmp' ) );
        $this->assertEquals( 'old', $cache->restore( 'one' ) );

        $this->removeTempDir();
    }

    public function testRestoreWithoutSearch()
    {
        $cache = new ezcCacheStorageFileArray(
            $this->createTempDir( 'ezcCacheStorageFileTest' ),
            array( 'extension' => '.c', 'ttl' => false )
        );

        $id = "test";
        $keys = array( 10000, 1, 10, 100, 1000 );

        // Store
        foreach ( $keys as $key )
        {
            // No cache may exist!
            $this->assertFalse(
                $cache->restore( $id, array( 0 => $key, 1 => "en" ), false )
            );
            $cache->store( $id, "ID=$key&LANG=en", array( 0 => $key, 1 => "en" ) );
        }

        // Restore
        foreach ( $keys as $key )
        {
            $this->assertEquals(
                $cache->restore( $id, array( 0 => $key, 1 => "en" ), false ),
                "ID=$key&LANG=en"
            );
        }

        $this->removeTempDir();
    }

    public function testCreateCacheFailUnreadable()
    {
        ezcCacheTestServices::skipAsRoot();
        $temp = $this->createTempDir( __CLASS__ );
        $location = $temp . DIRECTORY_SEPARATOR . 'subpath';
        mkdir( $location );
        chmod( $location, 0 );
        try
        {
            new ezcCacheStorageFilePlain( $location );
            $this->fail( "Expected exception was not thrown." );
        }
        catch ( ezcBaseFilePermissionException $e )
        {
            $this->assertEquals( true, strpos( $e->getMessage(), "Cache location is not readable" ) !== false );
        }

        chmod( $location, 0777 );
        $this->removeTempDir( $temp );
    }

    public function testCreateCacheFailUnwritable()
    {
        ezcCacheTestServices::skipAsRoot();
        $temp = $this->createTempDir( __CLASS__ );
        $location = $temp . DIRECTORY_SEPARATOR . 'subpath';
        mkdir( $location );
        chmod( $location, 0444 );
        try
        {
            new ezcCacheStorageFilePlain( $location );
            $this->fail( "Expected exception was not thrown." );
        }
        catch ( ezcBaseFilePermissionException $e )
        {
            $this->assertEquals( true, strpos( $e->getMessage(), "Cache location is not writeable" ) !== false );
        }

        chmod( $location, 0777 );
        $this->removeTempDir( $temp );
    }

    /**
     * testStoreRestoreNotoutdatedWithoutAttributes
     *
     * @access public
     */
    public function testStoreRestoreNotoutdatedWithoutAttributes()
    {
        // Test with 10 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 10 ) );

        $dataArr = array(
            '1',
            '2',
            '3',
        );

        foreach ( $dataArr as $id => $dataArr )
        {
            $filename = $storage->getLocation() . $storage->generateIdentifier( $id );

            $storage->store( $id, $dataArr );
            // Faking the m/a-time to be 5 seconds in the past
            touch( $filename, ( time()  - 5 ), ( time()  - 5 ) );

            $data = $storage->restore( $id );
            $this->assertEquals(
                $dataArr,
                $data,
                "Restore data broken for ID <{$id}>."
            );
        }
        $this->removeTempDir();
    }

    /**
     * testStoreRestoreNotoutdatedWithAttributes
     *
     * @access public
     */
    public function testStoreRestoreNotoutdatedWithAttributes()
    {
        // Test with 10 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 10 ) );

        $dataArr = array(
            '1',
            '2',
            '3',
        );

        foreach ( $dataArr as $id => $data )
        {
            $attributes = array(
                'name'      => 'test',
                'title'     => 'Test item',
                'date'      => time() . $id,
            );

            $filename = $storage->getLocation() . $storage->generateIdentifier( $id, $attributes );

            $storage->store( $id, $data, $attributes );

            // Faking the m/a-time to be 5 seconds in the past
            touch( $filename, ( time() - 5 ), ( time() - 5 ) );

            $restoredData = $storage->restore( $id, $attributes );

            $this->assertEquals(
                $data,
                $restoredData,
                "Restore data broken for ID <{$id}>."
            );
        }
        $this->removeTempDir();
    }

    public function testPurgeSimpleNoLimit()
    {
        // Test with 30 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $dataArr = array(
            '0',
            '1',
            '2',
        );

        foreach ( $dataArr as $id => $data )
        {
            $filename = $storage->getLocation() . $storage->generateIdentifier( $id );

            $storage->store( $id, $data );

            // Faking the m/a-time to be 60 seconds in the past
            touch( $filename, ( time() - 60 ), ( time() - 60 ) );
        }

        // Add items which will not be purged
        $storage->store( 3, '3' );
        $storage->store( 4, '4' );

        $purged = $storage->purge();

        $this->assertEquals(
            array( '0', '1', '2' ),
            $purged,
            'Purged incorrect IDs'
        );

        $this->assertEquals(
            2,
            $storage->countDataItems()
        );

        $this->removeTempDir();
    }

    public function testPurgeComplexNoLimit()
    {
        // Test with 30 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $outdatedData = array(
            'ID',
            'Some/Dir/ID',
            'Some/other/Dir/ID/1',
            'Some/other/Dir/ID/2',
            'Some/other/Dir/ID/3',
        );
        foreach ( $outdatedData as $id )
        {
            $filename = $storage->getLocation() . $storage->generateIdentifier( $id );

            $storage->store( $id, $id );

            // Faking the m/a-time to be 60 seconds in the past
            touch( $filename, ( time() - 60 ), ( time() - 60 ) );
        }

        $data = array(
            'otherID',
            'Some/Dir/otherID',
            'Some/other/Dir/ID/4',
            'Some/other/Dir/ID/5',
            'Some/other/Dir/ID/6',
        );
        foreach ( $data as $id )
        {
            $storage->store( $id, $id );
        }

        $this->assertEquals(
            10,
            $storage->countDataItems()
        );

        $purged = $storage->purge();

        $this->assertEquals(
            $outdatedData,
            $purged,
            'Purged incorrect IDs'
        );

        $this->assertEquals(
            5,
            $storage->countDataItems()
        );

        $this->removeTempDir();
    }

    public function testPurgeSimpleLimit()
    {
        // Test with 30 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $dataArr = array(
            '0',
            '1',
            '2',
        );

        foreach ( $dataArr as $id => $data )
        {
            $filename = $storage->getLocation() . $storage->generateIdentifier( $id );

            $storage->store( $id, $data );

            // Faking the m/a-time to be 60 seconds in the past
            touch( $filename, ( time() - 60 ), ( time() - 60 ) );
        }

        // Add items which will not be purged
        $storage->store( 3, '3' );
        $storage->store( 4, '4' );

        $purged = $storage->purge( 2 );

        $this->assertEquals(
            array( '0', '1' ),
            $purged,
            'Purged incorrect IDs'
        );

        $this->assertEquals(
            3,
            $storage->countDataItems()
        );

        $this->removeTempDir();
    }

    public function testPurgeComplexLimit()
    {
        // Test with 30 seconds lifetime
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $outdatedData = array(
            'ID',
            'Some/Dir/ID',
            'Some/other/Dir/ID/1',
            'Some/other/Dir/ID/2',
            'Some/other/Dir/ID/3',
        );
        foreach ( $outdatedData as $id )
        {
            $filename = $storage->getLocation() . $storage->generateIdentifier( $id );

            $storage->store( $id, $id );

            // Faking the m/a-time to be 60 seconds in the past
            touch( $filename, ( time() - 60 ), ( time() - 60 ) );
        }

        $data = array(
            'otherID',
            'Some/Dir/otherID',
            'Some/other/Dir/ID/4',
            'Some/other/Dir/ID/5',
            'Some/other/Dir/ID/6',
        );
        foreach ( $data as $id )
        {
            $storage->store( $id, $id );
        }

        $this->assertEquals(
            10,
            $storage->countDataItems()
        );

        $purged = $storage->purge( 3 );

        $this->assertEquals(
            array(
                'ID',
                'Some/Dir/ID',
                'Some/other/Dir/ID/1',
            ),
            $purged,
            'Purged incorrect IDs'
        );

        $this->assertEquals(
            7,
            $storage->countDataItems()
        );

        $this->removeTempDir();
    }

    public function testResetSuccess()
    {
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $data = array(
            'ID',
            'Some/Dir/ID',
            'Some/other/Dir/ID/1',
            'Some/other/Dir/ID/2',
            'Some/other/Dir/ID/3',
        );
        foreach ( $data as $id )
        {
            $storage->store( $id, $id );
        }

        $this->assertEquals(
            5,
            $storage->countDataItems()
        );

        $storage->reset();

        $this->assertEquals(
            0,
            $storage->countDataItems()
        );

        $this->removeTempDir();
    }

    public function testResetFailureTopFile()
    {
        ezcCacheTestServices::skipAsRoot();
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp, array( 'ttl' => 30 ) );

        $data = array(
            'ID',
            'Some/Dir/ID',
            'Some/other/Dir/ID/1',
            'Some/other/Dir/ID/2',
            'Some/other/Dir/ID/3',
        );
        foreach ( $data as $id )
        {
            $storage->store( $id, $id );
        }

        $this->assertEquals(
            5,
            $storage->countDataItems()
        );

        chmod( $storage->getLocation(), 0500 );
        clearstatcache();

        try
        {
            $storage->reset();
            $this->fail( 'Exception not thrown on non-successful delete.' );
        }
        catch ( ezcBaseFilePermissionException $e )
        {
            self::assertEquals( "The file '$temp/ID-.cache' can not be removed. (Could not unlink cache file.)", $e->getMessage() );
        }

        chmod( $storage->getLocation(), 0777 );
        chmod( $storage->getLocation() . '/Some', 0777 );
        chmod( $storage->getLocation() . '/Some/other', 0777 );
        chmod( $storage->getLocation() . '/Some/other/Dir', 0777 );

        clearstatcache();

        $this->removeTempDir();
    }

    public function testLockSimple()
    {
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFilePlain( $temp );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file exists.'
        );

        $this->assertFalse(
            $this->readAttribute( $storage, 'lockResource' ),
            'Lock resource not correctly initialized'
        );

        $storage->lock();

        $this->assertTrue(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file does not exist.'
        );

        $this->assertTrue(
            is_resource(
                $this->readAttribute( $storage, 'lockResource' )
            ),
            'Lock resource not correctly created'
        );

        $storage->unlock();

        $this->assertFalse(
            $this->readAttribute( $storage, 'lockResource' ),
            'Lock resource not correctly released'
        );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file exists.'
        );

        $this->removeTempDir();
    }

    public function testLockTimeout()
    {
        $temp = $this->createTempDir( __CLASS__ );
        $opts = array(
            'maxLockTime' => 1
        );
        $storage       = new ezcCacheStorageFilePlain( $temp, $opts );
        $secondStorage = new ezcCacheStorageFilePlain( $temp, $opts );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file exists.'
        );

        $lockTime = time();
        $storage->lock();

        $this->assertTrue(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file does not exist.'
        );

        // Should kill lock file after 1 sec
        $secondStorage->lock();

        $this->assertTrue(
            ( time() - $lockTime ) > 1,
            'Lock did not last for 1 sec.'
        );

        // Lock file should exist again
        $this->assertTrue(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file does not exist.'
        );

        $secondStorage->unlock();

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->lockFile ),
            'Lock file exists.'
        );

        // The first storage still holds the handle of the lock file that the
        // second one removed; on NFS the open file keeps a .nfs* entry in the
        // directory until the handle is closed, so close it before cleaning up.
        $storage = null;
        $secondStorage = null;

        $this->removeTempDir();
    }

    public function testMetaDataSuccess()
    {
        $temp = $this->createTempDir( __CLASS__ );

        $meta = new ezcCacheStackLruMetaData();
        $meta->setState(
            array(
                'replacementData' => array(
                    'id_1' => 23,
                    'id_2' => 42,
                ),
                'storageData' => array(
                    'storage_id_1' => array(
                        'id_1' => true,
                        'id_2' => true,
                    ),
                    'storage_id_2' => array(
                        'id_2' => true,
                    ),
                ),
            )
        );

        $storage = new ezcCacheStorageFileArray( $temp );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->metaDataFile ),
            'Meta data file existed before the storage was created.'
        );

        $storage->storeMetaData( $meta );

        $this->assertTrue(
            file_exists( $storage->getLocation() . $storage->options->metaDataFile ),
            'Meta data file existed before the storage was created.'
        );

        $restoredMeta = $storage->restoreMetaData();

        $this->assertEquals(
            $meta,
            $restoredMeta,
            'Meta data not restored correctly.'
        );

        $this->assertTrue(
            file_exists( $storage->getLocation() . $storage->options->metaDataFile ),
            'Meta data does not exist anymore after restoring.'
        );

        $this->removeTempDir();
    }

    public function testMetaDataForeignClassIsRefused()
    {
        $temp = $this->createTempDir( __CLASS__ );
        $storage = new ezcCacheStorageFileArrayProbe( $temp );

        ezcCacheTestForeignMetaData::$constructed = false;
        file_put_contents(
            $storage->getLocation() . $storage->options->metaDataFile,
            $storage->probePrepareData( array( 'class' => 'ezcCacheTestForeignMetaData', 'data' => array() ) )
        );

        try
        {
            $storage->restoreMetaData();
            $this->fail( 'Expected ezcCacheInvalidMetaDataException.' );
        }
        catch ( ezcCacheInvalidMetaDataException $e )
        {
        }

        $this->assertFalse( ezcCacheTestForeignMetaData::$constructed, 'Foreign class was instantiated.' );

        $this->removeTempDir();
    }

    public function testMetaDataFailure()
    {
        $temp = $this->createTempDir( __CLASS__ );

        $storage = new ezcCacheStorageFileArray( $temp );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->metaDataFile ),
            'Meta data file existed before the storage was created.'
        );

        $restoredMeta = $storage->restoreMetaData();

        $this->assertNull(
            $restoredMeta,
            'Meta data not restored correctly.'
        );

        $this->assertFalse(
            file_exists( $storage->getLocation() . $storage->options->metaDataFile ),
            'Meta data file existed before the storage was created.'
        );

        $this->removeTempDir();
    }

    public static function suite()
    {
         return new PHPUnit\Framework\TestSuite( "ezcCacheStorageFileTest" );
    }
}

class ezcCacheStorageFileArrayProbe extends ezcCacheStorageFileArray
{
    public $probeFile = null;
    public $existedDuringPrepare = null;

    public function probePrepareData( $data )
    {
        return parent::prepareData( $data );
    }

    protected function prepareData( $data )
    {
        if ( $this->probeFile !== null )
        {
            $this->existedDuringPrepare = file_exists( $this->probeFile );
        }
        return parent::prepareData( $data );
    }
}
?>
