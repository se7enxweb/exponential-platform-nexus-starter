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
 * @package Mail
 * @subpackage Tests
 */
class ezcMailFileParserSafetyTest extends ezcTestCase
{
    private $cleanup = array();

    public static function suite()
    {
        return new PHPUnit\Framework\TestSuite( "ezcMailFileParserSafetyTest" );
    }

    protected function tearDown(): void
    {
        ezcMailFileParser::$directoryNameGenerator = null;
        foreach ( array_reverse( $this->cleanup ) as $path )
        {
            if ( is_link( $path ) || is_file( $path ) )
            {
                @unlink( $path );
            }
            else if ( is_dir( $path ) )
            {
                @rmdir( $path );
            }
        }
        $this->cleanup = array();
    }

    private function parseFirstAttachment( $fixture )
    {
        $parser = new ezcMailParser();
        $set = new SingleFileSet( $fixture );
        $mail = $parser->parseMail( $set );
        $this->assertEquals( 1, count( $mail ) );
        $parts = $mail[0]->body->getParts();
        return $parts[1];
    }

    public function testAttachmentNamedDotDot()
    {
        $file = $this->parseFirstAttachment( 'various/attachment-named-dot-dot' );
        $this->assertEquals( 'filename', basename( $file->fileName ) );
        $this->assertTrue( is_file( $file->fileName ) );
    }

    public function testDirectoryModeAndName()
    {
        $file = $this->parseFirstAttachment( 'various/attachment-named-dot-dot' );
        $dir = dirname( $file->fileName );
        $this->assertStringStartsWith( 'ezcmail-', basename( $dir ) );
        $this->assertEquals( 0700, fileperms( $dir ) & 0777 );
    }

    public function testExistingFixturesStillParse()
    {
        $file = $this->parseFirstAttachment( 'various/attachment_with_slash.mail' );
        $this->assertEquals( 'cam_data_photo067.jpg', basename( $file->fileName ) );
    }

    public function testPlantedDirectoryIsNotUsed()
    {
        $tmp = ezcMailParser::getTmpDir();
        $planted = $tmp . 'ezcmail-planted' . getmypid();
        mkdir( $planted, 0700 );
        $this->cleanup[] = $planted;
        $names = array( 'ezcmail-planted' . getmypid(), 'ezcmail-fresh' . getmypid() );
        ezcMailFileParser::$directoryNameGenerator = function () use ( &$names ) {
            return array_shift( $names );
        };

        $file = $this->parseFirstAttachment( 'various/attachment-named-dot-dot' );
        $this->cleanup[] = $file->fileName;
        $this->cleanup[] = dirname( $file->fileName );
        $this->assertNotEquals( realpath( $planted ), realpath( dirname( $file->fileName ) ) );
        $this->assertEquals( array(), glob( $planted . '/*' ) );
    }

    public function testPlantedSymlinkIsNotUsed()
    {
        $tmp = ezcMailParser::getTmpDir();
        $target = $tmp . 'ezcmail-target' . getmypid();
        $link = $tmp . 'ezcmail-link' . getmypid();
        mkdir( $target, 0700 );
        symlink( $target, $link );
        $this->cleanup[] = $target;
        $this->cleanup[] = $link;
        $names = array( 'ezcmail-link' . getmypid(), 'ezcmail-fresh2' . getmypid() );
        ezcMailFileParser::$directoryNameGenerator = function () use ( &$names ) {
            return array_shift( $names );
        };

        $file = $this->parseFirstAttachment( 'various/attachment-named-dot-dot' );
        $this->cleanup[] = $file->fileName;
        $this->cleanup[] = dirname( $file->fileName );
        $this->assertNotEquals( realpath( $target ), realpath( dirname( $file->fileName ) ) );
        $this->assertEquals( array(), glob( $target . '/*' ) );
    }

    public function testGivesUpAfterFiveCollisions()
    {
        $tmp = ezcMailParser::getTmpDir();
        $planted = $tmp . 'ezcmail-same' . getmypid();
        mkdir( $planted, 0700 );
        $this->cleanup[] = $planted;
        ezcMailFileParser::$directoryNameGenerator = function () use ( $planted ) {
            return basename( $planted );
        };
        try
        {
            $this->parseFirstAttachment( 'various/attachment-named-dot-dot' );
            $this->fail( 'Expected ezcBaseFileNotFoundException' );
        }
        catch ( ezcBaseFileNotFoundException $e )
        {
        }
    }
}
?>
