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

require_once( dirname( __FILE__ ) . "/../archive_test_case.php" );

/**
 * Counts the files created during extraction.
 *
 * @package Archive
 * @version //autogen//
 * @subpackage Tests
 */
class ezcArchiveZipCountingCallback extends ezcArchiveCallback
{
    public $files = array();

    public function createFileCallback( $fileName, &$permissions, &$userId, &$groupId )
    {
        $this->files[] = $fileName;
    }
}

/**
 * Tests that ZIP entries are held to their headers and that options reach ZIP archives.
 *
 * @package Archive
 * @version //autogen//
 * @subpackage Tests
 */
class ezcArchiveZipExtractSafetyTest extends ezcArchiveTestCase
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
        $this->removeTempDir();
    }

    /**
     * Writes a minimal ZIP archive.
     *
     * Each entry is array( name, data, method (0|8), declaredSize (null = real), externalAttributes (0 = none) ).
     * The CRC is always that of the real data.
     */
    private function writeZip( $path, array $entries )
    {
        $out = "";
        $central = "";
        foreach ( $entries as $entry )
        {
            list( $name, $data, $method, $declared, $external ) = $entry;
            $stored = $method == 8 ? gzdeflate( $data ) : $data;
            $size = $declared === null ? strlen( $data ) : $declared;
            $crc = crc32( $data );
            $offset = strlen( $out );

            $out .= pack( "VvvvvvVVVvv", 0x04034b50, 20, 0, $method, 0, 0x21, $crc, strlen( $stored ), $size, strlen( $name ), 0 );
            $out .= $name . $stored;

            $central .= pack( "VvvvvvvVVVvvvvvVV", 0x02014b50, 0x0314, 20, 0, $method, 0, 0x21, $crc, strlen( $stored ), $size, strlen( $name ), 0, 0, 0, 0, $external, $offset );
            $central .= $name;
        }
        $out .= $central . pack( "VvvvvVVv", 0x06054b50, 0, 0, count( $entries ), count( $entries ), strlen( $central ), strlen( $out ), 0 );
        file_put_contents( $path, $out );
        return $path;
    }

    private function extractZip( array $entries, ?ezcArchiveOptions $options = null )
    {
        $archive = ezcArchive::open( $this->writeZip( $this->dir . "/archive.zip", $entries ), ezcArchive::ZIP, $options );
        $archive->extract( $this->target );
    }

    public function testHeaderUnderstatesTheSize()
    {
        try
        {
            $this->extractZip( array( array( "bomb.bin", str_repeat( "\0", 4 * 1024 * 1024 ), 8, 1024, 0 ) ) );
            self::fail( "Expected an ezcArchiveChecksumException." );
        }
        catch ( ezcArchiveChecksumException $e )
        {
        }
        self::assertFalse( file_exists( $this->target . "/bomb.bin" ) );
    }

    public function testHeaderOverstatesTheSize()
    {
        $data = str_repeat( "abc", 1000 );
        try
        {
            $this->extractZip( array( array( "big.txt", $data, 8, strlen( $data ) + 100, 0 ) ) );
            self::fail( "Expected an ezcArchiveChecksumException." );
        }
        catch ( ezcArchiveChecksumException $e )
        {
        }
        self::assertFalse( file_exists( $this->target . "/big.txt" ) );
    }

    public function testHonestHeadersExtractAsBefore()
    {
        $deflated = str_repeat( "deflated data ", 500 );
        $stored = "stored data";
        $this->extractZip( array(
            array( "deflated.txt", $deflated, 8, null, 0 ),
            array( "stored.txt", $stored, 0, null, 0 ),
            array( "empty.txt", "", 0, null, 0 ),
        ) );

        self::assertSame( $deflated, file_get_contents( $this->target . "/deflated.txt" ) );
        self::assertSame( $stored, file_get_contents( $this->target . "/stored.txt" ) );
        self::assertSame( "", file_get_contents( $this->target . "/empty.txt" ) );
    }

    public function testFifoEntryIsRefused()
    {
        try
        {
            $this->extractZip( array( array( "fifo", "", 0, null, ( 010000 | 0644 ) << 16 ) ) );
            self::fail( "Expected an ezcArchiveValueException." );
        }
        catch ( ezcArchiveValueException $e )
        {
            self::assertStringContainsString( "'fifo'", $e->getMessage() );
        }
        self::assertFalse( file_exists( $this->target . "/fifo" ) );
        self::assertSame( array( ".", ".." ), scandir( $this->target ) );
    }

    public function testUnsafeEntriesSkippedOnRequest()
    {
        if ( !class_exists( 'ZipArchive' ) )
        {
            self::markTestSkipped( "The zip extension is needed to create the archive." );
        }

        $zip = new ZipArchive();
        $zip->open( $this->dir . "/archive.zip", ZipArchive::CREATE );
        $zip->addFromString( "../escaped.txt", "escaped" );
        $zip->addFromString( "ok.txt", "ok" );
        $zip->close();

        $archive = ezcArchive::open( $this->dir . "/archive.zip", ezcArchive::ZIP, new ezcArchiveOptions( array( "skipUnsafeEntries" => true ) ) );
        $archive->extract( $this->target );

        self::assertSame( "ok", file_get_contents( $this->target . "/ok.txt" ) );
        self::assertFalse( file_exists( $this->dir . "/escaped.txt" ) );
        self::assertSame( array( ".", "..", "archive.zip", "target" ), scandir( $this->dir ) );
    }

    public function testExtractCallbackRunsForZipEntries()
    {
        $callback = new ezcArchiveZipCountingCallback;
        $this->extractZip(
            array( array( "a.txt", "a", 0, null, 0 ), array( "b.txt", "b", 8, null, 0 ) ),
            new ezcArchiveOptions( array( "extractCallback" => $callback ) )
        );

        self::assertCount( 2, $callback->files );
    }
}
?>
