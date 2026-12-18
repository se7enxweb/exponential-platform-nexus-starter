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
 * @version //autogen//
 * @filesource
 * @package Mail
 * @subpackage Tests
 */

require dirname( __FILE__ ) . '/classes/custom_classes.php';

/**
 * @package Mail
 * @subpackage Tests
 */
class ezcMailParserOptionsTest extends ezcTestCase
{
    public static function suite()
    {
         return new PHPUnit\Framework\TestSuite( __CLASS__ );
    }

    public function testParserOptionsMailClassDefault()
    {
        $options = new ezcMailParserOptions();
        $this->assertEquals( 'ezcMail', $options->mailClass );
    }

    public function testParserOptionsSetMailClassDefault()
    {
        $options = new ezcMailParserOptions();
        $options->mailClass = 'ezcMail';
        $this->assertEquals( 'ezcMail', $options->mailClass );
    }

    public function testParserOptionsSetMailClass()
    {
        $options = new ezcMailParserOptions();
        $options->mailClass = 'myCustomMail';
        $this->assertEquals( 'myCustomMail', $options->mailClass );
    }

    public function testWrongCustomClassArgumentMailClass()
    {
        try
        {
            $options = new ezcMailParserOptions();
            $options->mailClass = 1;
            self::fail( "Expected exception not thrown." );
        }
        catch ( ezcBaseValueException $e )
        {
            self::assertEquals( "The value '1' that you were trying to assign to setting 'mailClass' is invalid. Allowed values are: string that contains a class name.", $e->getMessage() );
        }
    }

    public function testWrongCustomClassesMailClass()
    {
        try
        {
            $options = new ezcMailParserOptions();
            $options->mailClass = 'myFaultyCustomMail';
            self::fail( "Expected exception not thrown." );
        }
        catch ( ezcBaseInvalidParentClassException $e )
        {
            self::assertEquals( "Class 'myFaultyCustomMail' does not exist, or does not inherit from the 'ezcMail' class.", $e->getMessage() );
        }
    }

    public function testParserOptionsFileClassDefault()
    {
        $options = new ezcMailParserOptions();
        $this->assertEquals( 'ezcMailFile', $options->fileClass );
    }

    public function testParserOptionsSetFileClassDefault()
    {
        $options = new ezcMailParserOptions();
        $options->fileClass = 'ezcMailFile';
        $this->assertEquals( 'ezcMailFile', $options->fileClass );
    }

    public function testParserOptionsSetFileClass()
    {
        $options = new ezcMailParserOptions();
        $options->fileClass = 'myCustomFileClass';
        $this->assertEquals( 'myCustomFileClass', $options->fileClass );
    }

    public function testWrongCustomClassArgumentFileClass()
    {
        try
        {
            $options = new ezcMailParserOptions();
            $options->fileClass = 1;
            self::fail( "Expected exception not thrown." );
        }
        catch ( ezcBaseValueException $e )
        {
            self::assertEquals( "The value '1' that you were trying to assign to setting 'fileClass' is invalid. Allowed values are: string that contains a class name.", $e->getMessage() );
        }
    }

    public function testWrongCustomClassesFileClass()
    {
        try
        {
            $options = new ezcMailParserOptions();
            $options->fileClass = 'myFaultyCustomMail';
            self::fail( "Expected exception not thrown." );
        }
        catch ( ezcBaseInvalidParentClassException $e )
        {
            self::assertEquals( "Class 'myFaultyCustomMail' does not exist, or does not inherit from the 'ezcMailFile' class.", $e->getMessage() );
        }
    }

    protected function tearDown(): void
    {
        // Reset the static mirrors of the limit options.
        new ezcMailParserOptions();
        parent::tearDown();
    }

    public function testParserOptionsLimitDefaults()
    {
        $options = new ezcMailParserOptions();
        $this->assertSame( 50, $options->maxPartDepth );
        $this->assertSame( 2000, $options->maxPartCount );
        $this->assertSame( 65536, $options->maxHeaderLength );
        $this->assertSame( 50, ezcMailPartParser::$maxPartDepth );
        $this->assertSame( 2000, ezcMailPartParser::$maxPartCount );
        $this->assertSame( 65536, ezcMailPartParser::$maxHeaderLength );
    }

    public function testParserOptionsSetLimitsChangesStatics()
    {
        $options = new ezcMailParserOptions();
        $options->maxPartDepth = 3;
        $options->maxPartCount = 7;
        $options->maxHeaderLength = 1000;
        $this->assertSame( 3, $options->maxPartDepth );
        $this->assertSame( 7, $options->maxPartCount );
        $this->assertSame( 1000, $options->maxHeaderLength );
        $this->assertSame( 3, ezcMailPartParser::$maxPartDepth );
        $this->assertSame( 7, ezcMailPartParser::$maxPartCount );
        $this->assertSame( 1000, ezcMailPartParser::$maxHeaderLength );
    }

    public function testParserOptionsInvalidLimits()
    {
        $invalid = array(
            'maxPartDepth' => array( 'abc', 0, 1.5, null ),
            'maxPartCount' => array( 'abc', 0, 1.5, null ),
            'maxHeaderLength' => array( 'abc', 0, 999, 1000.5, null ),
        );
        foreach ( $invalid as $name => $values )
        {
            foreach ( $values as $value )
            {
                $options = new ezcMailParserOptions();
                try
                {
                    $options->$name = $value;
                    $this->fail( "Expected exception for {$name} = " . var_export( $value, true ) );
                }
                catch ( ezcBaseValueException $e )
                {
                }
            }
        }
        $this->assertSame( 50, ezcMailPartParser::$maxPartDepth );
        $this->assertSame( 2000, ezcMailPartParser::$maxPartCount );
        $this->assertSame( 65536, ezcMailPartParser::$maxHeaderLength );
    }

    public function testParserOptionsSetNotExistent()
    {
        $options = new ezcMailParserOptions();
        try
        {
            $options->no_such_option = 'xxx';
            $this->fail( "Expected exception was not thrown" );
        }
        catch ( ezcBasePropertyNotFoundException $e )
        {
        }
    }
}
?>
