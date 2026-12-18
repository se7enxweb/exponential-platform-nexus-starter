<?php
/**
 * File containing the ezcSystemInfoMacReader class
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
 * @package SystemInformation
 * @version //autogen//
 * @license http://www.apache.org/licenses/LICENSE-2.0 Apache License, Version 2.0
 */

/**
 * Provide functionality to read system information from Mac OS X systems.
 *
 * Try to scan Mac OS X system parameters on initialization and fill
 * correspondent values.
 *
 * @package SystemInformation
 * @version //autogentag//
 */
class ezcSystemInfoMacReader extends ezcSystemInfoReader
{
    /**
     * Contains true if ezcSystemInfoReader object initialized 
     * and system info successfully taken.
     *
     * @var bool
     */
    private $isValid = false;

    /**
     * Contains string that represents reader in messages and exceptions.
     *
     * @var string
     */
    protected $readerName = 'Mac system info reader';

    /**
     * Stores properties that fetched form system once during construction.
     *
     * Read-only after initialization. If property set to true than it contains valid
     * value. Otherwise property is not set.
     *
     * Properties could be
     * 'cpu_count'
     * 'cpu_type'
     * 'cpu_speed'
     * 'memory_size'
     *
     * @var array(string)
     */
    private $validProperties = array();

    /**
     * Contains the amount of CPUs in system.
     *
     * @var int
     */
    protected $cpuCount = null;

    /**
     * Contains the strings that represent type of CPU,
     * for each CPU in sysytem. Type is taken directly
     * from the OS and can vary a lot.
     *
     * @var array(string)
     */
    protected $cpuType = null;

    /**
     * Contains the speed of each CPU in MHz.
     *
     * @var array(float)
     */
    protected $cpuSpeed = null;

    /**
     * Contains the amount of system memory the OS has, the value is in bytes.
     *
     * @var int
     */
    protected $memorySize = null;

    /**
     * Constructs ezcSystemInfoReader object and fill it with system information.
     *
     * @throws ezcSystemInfoReaderCantScanOSException
     *         If system variables can't be received from OS.
     */
    public function __construct()
    {
        if ( !$this->init() )
        {
            throw new ezcSystemInfoReaderCantScanOSException( "<{$this->readerName}>: can't scan OS for system values." );
        }
    }

    /**
     * Scans the OS and fills in the information internally.
     *
     * @return bool
     */
    private function init()
    {
        return $this->getOsInfo();
    }

    /**
     * Returns true if the property $propertyName holds a valid value and false otherwise.
     *
     * @param string $propertyName
     * @return bool
     */
    public function isValid( $propertyName )
    {
        if ( isset( $validProperties[$propertyName] ) )
        {
            return true;
        }
        return false;
    }

    /**
     * Scans the OS and fills in the information internally.
     *
     * Returns true if it was able to scan the system or false if it failed.
     *
     * The values are read with sysctl (machdep.cpu.brand_string, hw.packages,
     * hw.cpufrequency, hw.memsize), which works on Intel Macs and on Apple
     * silicon alike. system_profiler is only asked for what sysctl did not
     * report. Apple silicon reports no clock speed, so the CPU speed stays
     * null there.
     *
     * @return bool
     */
    private function getOsInfo()
    {
        // System profiler does not have all of these options for older releases than 10.4 of Mac OS X, so we only go forward if we have
        // version 10.4.x and up (macOS 11 and later included).
        $macOSXInfo = trim( (string)shell_exec( "defaults read /System/Library/CoreServices/SystemVersion 'ProductVersion' 2>/dev/null" ) );
        if ( $macOSXInfo === '' )
        {
            $macOSXInfo = trim( (string)shell_exec( "sw_vers -productVersion 2>/dev/null" ) );
        }
        $versionArray = explode( ".", $macOSXInfo );
        $major = (int)$versionArray[0];
        $minor = isset( $versionArray[1] ) ? (int)$versionArray[1] : 0;
        $compatibleVersion = ( $major > 10 || ( $major == 10 && $minor >= 4 ) );
        if ( !$compatibleVersion )
        {
            return false;
        }

        $cpuType = self::sysctl( 'machdep.cpu.brand_string' );
        $packages = self::sysctl( 'hw.packages' );
        $frequency = self::sysctl( 'hw.cpufrequency' );
        $memSize = self::sysctl( 'hw.memsize' );

        $cpuSpeed = null;
        if ( ctype_digit( $frequency ) && (int)$frequency > 0 )
        {
            // hw.cpufrequency is in Hz; we are displaying in MHz
            $cpuSpeed = (float)$frequency / 1000000;
        }
        $memBytes = ( ctype_digit( $memSize ) && (int)$memSize > 0 ) ? (int)$memSize : null;
        $cpuCount = ( ctype_digit( $packages ) && (int)$packages > 0 ) ? (int)$packages : null;

        if ( $cpuType === '' || $cpuCount === null || $memBytes === null )
        {
            $macInfo = self::systemProfilerHardwareInfo();
            if ( $cpuType === '' && isset( $macInfo['cpu_type'] ) )
            {
                $cpuType = trim( $macInfo['cpu_type'] );
            }
            if ( $cpuType === '' && isset( $macInfo['chip_type'] ) )
            {
                $cpuType = trim( $macInfo['chip_type'] );
            }
            if ( $cpuCount === null && isset( $macInfo['packages'] ) && (int)$macInfo['packages'] > 0 )
            {
                $cpuCount = (int)$macInfo['packages'];
            }
            if ( $cpuSpeed === null && isset( $macInfo['current_processor_speed'] ) &&
                 preg_match( "#^([0-9]+([\.|,][0-9]*)?) *([a-zA-Z]+)#", $macInfo['current_processor_speed'], $matches ) )
            {
                $cpuSpeed = (float)str_replace( ',', '.', $matches[1] );
                if ( strtolower( $matches[3] ) == 'ghz' )
                {
                    $cpuSpeed *= 1000;
                }
            }
            if ( $memBytes === null && isset( $macInfo['physical_memory'] ) &&
                 preg_match( "#^([0-9]+) *([a-zA-Z]+)#", $macInfo['physical_memory'], $matches ) )
            {
                $memBytes = (int)$matches[1];
                $unit = strtolower( $matches[2] );
                if ( $unit == 'kb' )
                {
                    $memBytes *= 1024;
                }
                else if ( $unit == 'mb' )
                {
                    $memBytes *= 1024*1024;
                }
                else if ( $unit == 'gb' )
                {
                    $memBytes *= 1024*1024*1024;
                }
            }
        }

        if ( $cpuType === '' )
        {
            $cpuType = trim( php_uname( 'm' ) );
        }
        if ( $cpuType !== '' )
        {
            $this->cpuType[] = $cpuType;
            $this->validProperties['cpu_type'] = $this->cpuType;
        }

        if ( $cpuCount !== null )
        {
            $this->cpuCount = $cpuCount;
            $this->validProperties['cpu_count'] = $this->cpuCount;
        }

        if ( $cpuSpeed !== null && $cpuSpeed > 0 )
        {
            $this->cpuSpeed[] = $cpuSpeed;
            $this->validProperties['cpu_speed'] = $this->cpuSpeed;
        }

        if ( $memBytes !== null )
        {
            $this->memorySize = $memBytes;
            $this->validProperties['memory_size'] = $this->memorySize;
        }

        return true;
    }

    /**
     * Returns the value of the sysctl variable $name, or an empty string.
     *
     * @param string $name
     * @return string
     */
    private static function sysctl( $name )
    {
        return trim( (string)shell_exec( 'sysctl -n ' . escapeshellarg( $name ) . ' 2>/dev/null' ) );
    }

    /**
     * Returns the hardware values system_profiler reports, keyed by name.
     *
     * Intel Macs report cpu_type and current_processor_speed, Apple silicon
     * reports chip_type instead.
     *
     * @return array(string=>string)
     */
    private static function systemProfilerHardwareInfo()
    {
        $macInfo = array();
        $supportedElements = array ( "cpu_type",
                                     "chip_type",
                                     "current_processor_speed",
                                     // "machine_name", We don't support this yet.
                                     // "number_processors", /* Number CPU cores */ This is not reported as of yet
                                     "packages", /* Number of physical CPUS */
                                     "physical_memory" );

        $hwInfo = (string)shell_exec( "system_profiler -xml -detailLevel mini SPHardwareDataType 2>/dev/null" );
        // Prevent XML reader error when shell_exec returns nothing
        if ( trim( $hwInfo ) === '' || !class_exists( 'XMLReader' ) )
        {
            return $macInfo;
        }

        $reader = new XMLReader();
        $reader->XML( $hwInfo );

        while ( @$reader->read() )
        {
            if ( $reader->nodeType == XMLReader::ELEMENT && $reader->name == "key" )
            {
                $key = trim( $reader->readString() );
                if ( !in_array( $key, $supportedElements ) || isset( $macInfo[$key] ) )
                {
                    continue;
                }
                // The value is the next element after the key.
                while ( @$reader->read() && $reader->nodeType != XMLReader::ELEMENT )
                {
                }
                if ( $reader->name == "string" || $reader->name == "integer" )
                {
                    $macInfo[$key] = $reader->readString();
                }
            }
        }
        $reader->close();

        return $macInfo;
    }

    /**
     * Returns count of CPUs in system.
     *
     * If the CPU speed could not be read false is returned.
     *
     * @return int with count of CPUs in system or null.
     */
    public function getCpuCount()
    {
        return $this->cpuCount;
    }

    /**
     * Returns string with CPU speed.
     *
     * Average CPU speed returned if there is several CPUs is system
     * If the CPU speed could not be read null is returned.
     *
     * @return float with speed of CPU or null
     */
    public function cpuSpeed()
    {
        if ( $this->cpuSpeed === null )
        {
            return null;
        }
        $totalSpeed = 0;
        foreach ( $this->cpuSpeed as $speed )
        {
            $totalSpeed += $speed;
        }
        return $totalSpeed/count( $this->cpuSpeed );
    }

    /**
     * Returns string with CPU type.
     *
     * If the CPU type could not be read null is returned.
     *
     * @return string the CPU type or null
     */
    public function cpuType()
    {
        return $this->cpuType[0] ?? null;
    }

    /**
     * Returns memory size in bytes.
     *
     * If the memory size could not be read null is returned.
     *
     * @return int the memory size or null
     */
    public function memorySize()
    {
        return $this->memorySize;
    }
}
?>
