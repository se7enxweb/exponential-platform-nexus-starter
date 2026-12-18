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
 * @filesource
 * @package Archive
 * @version //autogen//
 * @subpackage Tests
 */

require_once( dirname( __FILE__ ) . "/archive_test_case.php" );
require_once( dirname( __FILE__ ) . "/tar/tar_test_builder.php" );

/**
 * Tests that device and FIFO entries are only extracted on request.
 *
 * @package Archive
 * @version //autogen//
 * @subpackage Tests
 */
class ezcArchiveExtractSpecialEntriesTest extends ezcArchiveTestCase
{
    protected $dir;
    protected $target;

    protected function setUp() : void
    {
        date_default_timezone_set( "UTC" );
        $this->createTempDir( "ezcArchive_" );
        $this->dir = realpath( $this->getTempDir() );
        $this->target = $this->dir . "/target";
        mkdir( $this->target );
    }

    protected function tearDown() : void
    {
        // removeTempDir() only removes files and directories.
        if ( is_link( $this->target . "/fifo" ) || file_exists( $this->target . "/fifo" ) )
        {
            unlink( $this->target . "/fifo" );
        }
        $this->removeTempDir();
    }

    /**
     * Extracts the tar archive made of $blocks into the target directory.
     */
    protected function extractTar( $blocks, ?ezcArchiveOptions $options = null )
    {
        $archive = ezcArchive::open( ezcArchiveTarTestBuilder::write( $this->dir . "/archive.tar", $blocks ), ezcArchive::TAR_USTAR, $options );
        $archive->extract( $this->target );
    }

    public static function specialEntries()
    {
        return array(
            array( "fifo", "6" ),
            array( "chardev", "3" ),
            array( "blockdev", "4" ),
        );
    }

    /**
     * @dataProvider specialEntries
     */
    public function testSpecialEntryIsRefused( $name, $type )
    {
        try
        {
            $this->extractTar( ezcArchiveTarTestBuilder::header( $name, $type, 0 ) );
            self::fail( "Expected an ezcArchiveValueException." );
        }
        catch ( ezcArchiveValueException $e )
        {
            self::assertStringContainsString( "'$name'", $e->getMessage() );
        }
        self::assertFalse( file_exists( $this->target . "/" . $name ) );
    }

    public function testRefusedSpecialEntryIsSkippedOnRequest()
    {
        $blocks = ezcArchiveTarTestBuilder::file( "good.txt", "good" ) . ezcArchiveTarTestBuilder::header( "fifo", "6", 0 );
        $options = new ezcArchiveOptions( array( "skipUnsafeEntries" => true ) );
        $this->extractTar( $blocks, $options );

        self::assertSame( "good", file_get_contents( $this->target . "/good.txt" ) );
        self::assertFalse( file_exists( $this->target . "/fifo" ) );

        $archive = ezcArchive::open( $this->dir . "/archive.tar", ezcArchive::TAR_USTAR, $options );
        $archive->seek( 1 );
        self::assertFalse( $archive->extractCurrent( $this->target ) );
        self::assertFalse( file_exists( $this->target . "/fifo" ) );
    }

    public function testFifoIsCreatedOnRequest()
    {
        if ( !function_exists( 'posix_mknod' ) )
        {
            self::markTestSkipped( "posix_mknod() is not available." );
        }

        $this->extractTar( ezcArchiveTarTestBuilder::header( "fifo", "6", 0 ), new ezcArchiveOptions( array( "extractSpecialFiles" => true ) ) );
        self::assertTrue( file_exists( $this->target . "/fifo" ) );
        self::assertSame( "fifo", filetype( $this->target . "/fifo" ) );
    }
}
?>
