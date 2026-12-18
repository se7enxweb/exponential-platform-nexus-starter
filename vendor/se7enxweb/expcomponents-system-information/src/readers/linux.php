<?php
/**
 * File containing the ezcSystemInfoLinuxReader class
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
 * Provide functionality to read system information from Linux systems.
 *
 * Try to scan Linux system parameters on initialization and fill
 * correspondent values.
 *
 * @package SystemInformation
 * @version //autogentag//
 */
class ezcSystemInfoLinuxReader extends ezcSystemInfoReader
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
    protected $readerName = 'Linux system info reader';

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
     * Not every architecture writes the same fields to /proc/cpuinfo. x86
     * systems have "model name" and "cpu MHz" for each CPU. ARM systems (64 bit
     * ones in particular) have neither: there the CPUs are counted by their
     * "processor" lines, the type is named from "CPU implementer" and "CPU
     * part" (as lscpu does) or from "Processor" or "Hardware" on older
     * kernels, and the speed is read from cpufreq in sysfs when
     * the kernel provides it. Other architectures name their CPU in "cpu
     * model" (MIPS), "cpu" (POWER), "uarch" or "isa" (RISC-V); if nothing is
     * found the machine type of php_uname( 'm' ) is used.
     *
     * @param mixed $cpuinfoPath path to the source of cpu information in system
     * @param mixed $meminfoPath path to the source of memory information in system
     * @param mixed $sysCpuPath path to the sysfs directory with one cpuN directory per CPU
     * @return bool
     */
    private function getOsInfo( $cpuinfoPath = false, $meminfoPath = false, $sysCpuPath = false )
    {
        if ( !$sysCpuPath )
        {
            $sysCpuPath = '/sys/devices/system/cpu';
        }
        if ( !$cpuinfoPath )
        {
            $cpuinfoPath = '/proc/cpuinfo';
        }
        if ( !$meminfoPath )
        {
            $meminfoPath = '/proc/meminfo';
        }

        if ( !file_exists( $cpuinfoPath ) )
        {
            return false;
        }
        if ( !file_exists( $meminfoPath ) )
        {
            return false;
        }

        $cpuCount = 0;
        $processorCount = 0;
        $fields = array();
        $fileLines = file( $cpuinfoPath );
        foreach ( $fileLines as $line )
        {
            if ( preg_match( '/^processor\s*:\s*[0-9]+\s*$/', $line ) )
            {
                $processorCount++;
            }
            if ( preg_match( '/^([^:]+?)\s*:\s*(.*?)\s*$/', $line, $matches ) &&
                 $matches[2] !== '' && !isset( $fields[$matches[1]] ) )
            {
                $fields[$matches[1]] = $matches[2];
            }
            if ( substr( $line, 0, 7 ) == 'cpu MHz' )
            {
                $cpu = trim( substr( $line, 11, strlen( $line ) - 11 ) );
                if ( $cpu != '' ) 
                {
                    $this->cpuSpeed[] = (float)$cpu;

                    $cpuCount++;
                    $this->cpuCount = $cpuCount;
                    $this->validProperties['cpu_count'] = $this->cpuCount;
                    $this->validProperties['cpu_speed'] = $this->cpuSpeed;
                }
            }
            if ( substr( $line, 0, 10 ) == 'model name' )
            {
                $system = trim( substr( $line, 13, strlen( $line ) - 13 ) );
                if ( $system != '' ) 
                {
                    $this->cpuType[] = $system;
                    $this->validProperties['cpu_type'] = $this->cpuType;
                }
            }
        }

        if ( $this->cpuCount === null && $processorCount > 0 )
        {
            $this->cpuCount = $processorCount;
            $this->validProperties['cpu_count'] = $this->cpuCount;
        }

        if ( $this->cpuSpeed === null && $this->cpuCount !== null )
        {
            $speeds = self::readCpufreqSpeeds( $sysCpuPath, $this->cpuCount );
            if ( count( $speeds ) > 0 )
            {
                $this->cpuSpeed = $speeds;
                $this->validProperties['cpu_speed'] = $this->cpuSpeed;
            }
        }

        if ( $this->cpuType === null )
        {
            $system = self::cpuTypeFromCpuinfoFields( $fields );
            if ( $system === '' )
            {
                $system = trim( php_uname( 'm' ) );
            }
            if ( $system !== '' )
            {
                $this->cpuType[] = $system;
                $this->validProperties['cpu_type'] = $this->cpuType;
            }
        }

        $fileLines = file( $meminfoPath );
        foreach ( $fileLines as $line )
        {
            if ( substr( $line, 0, 8 ) == 'MemTotal' )
            {
                $mem = trim( substr( $line, 11, strlen( $line ) - 11 ) );
                $memBytes = $mem;
                if ( preg_match( "#^([0-9]+) *([a-zA-Z]+)#", $mem, $matches ) )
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
                else
                {
                    $memBytes = (int)$memBytes;
                }
                $this->memorySize = $memBytes;
                $this->validProperties['memory_size'] = $this->memorySize;
            }
            if ( $this->memorySize !== null )
            {
                break;
            }
        }
        return true;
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
        if ( $this->cpuSpeed === null ) {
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

    /**
     * Returns the CPU speeds in MHz that cpufreq reports in $sysCpuPath.
     *
     * Reads cpuN/cpufreq/cpuinfo_max_freq (in kHz) for CPU 0 to $cpuCount - 1.
     * Returns an empty array when the kernel has no cpufreq driver, as in
     * many virtual machines.
     *
     * @param string $sysCpuPath
     * @param int $cpuCount
     * @return array(float)
     */
    private static function readCpufreqSpeeds( $sysCpuPath, $cpuCount )
    {
        $speeds = array();
        for ( $i = 0; $i < $cpuCount; $i++ )
        {
            $file = "{$sysCpuPath}/cpu{$i}/cpufreq/cpuinfo_max_freq";
            if ( !is_readable( $file ) )
            {
                continue;
            }
            $kHz = trim( (string)file_get_contents( $file ) );
            if ( ctype_digit( $kHz ) && (int)$kHz > 0 )
            {
                $speeds[] = (float)$kHz / 1000;
            }
        }
        return $speeds;
    }

    /**
     * Returns a CPU type built from the /proc/cpuinfo fields of a system that
     * has no "model name" field, or an empty string.
     *
     * $fields holds the first value of each field, keyed by field name.
     *
     * @param array(string=>string) $fields
     * @return string
     */
    protected static function cpuTypeFromCpuinfoFields( array $fields )
    {
        if ( isset( $fields['CPU implementer'] ) )
        {
            $implementer = hexdec( preg_replace( '/^0x/i', '', $fields['CPU implementer'] ) );
            $part = isset( $fields['CPU part'] ) ? hexdec( preg_replace( '/^0x/i', '', $fields['CPU part'] ) ) : null;
            $vendor = isset( self::$armImplementers[$implementer] ) ? self::$armImplementers[$implementer] : null;

            if ( $vendor !== null && $part !== null && isset( self::$armParts[$implementer][$part] ) )
            {
                return $vendor . ' ' . self::$armParts[$implementer][$part];
            }
            $type = ( $vendor !== null ) ? $vendor : sprintf( 'ARM implementer 0x%02x', $implementer );
            if ( $part !== null )
            {
                $type .= sprintf( ' part 0x%03x', $part );
            }
            return $type;
        }

        foreach ( array( 'Processor', 'Hardware', 'cpu model', 'cpu', 'uarch', 'isa', 'vendor_id' ) as $field )
        {
            if ( isset( $fields[$field] ) && $fields[$field] !== '' )
            {
                return $fields[$field];
            }
        }
        return '';
    }

    /**
     * Names of the ARM CPU implementers, keyed by the "CPU implementer" code.
     *
     * @var array(int=>string)
     */
    private static $armImplementers = array(
        0x41 => 'ARM',
        0x42 => 'Broadcom',
        0x43 => 'Cavium',
        0x46 => 'Fujitsu',
        0x48 => 'HiSilicon',
        0x4e => 'NVIDIA',
        0x50 => 'APM',
        0x51 => 'Qualcomm',
        0x53 => 'Samsung',
        0x56 => 'Marvell',
        0x61 => 'Apple',
        0x66 => 'Faraday',
        0x69 => 'Intel',
        0x6d => 'Microsoft',
        0x70 => 'Phytium',
        0xc0 => 'Ampere',
    );

    /**
     * Names of common ARM CPU parts, keyed by implementer and "CPU part" code.
     *
     * @var array(int=>array(int=>string))
     */
    private static $armParts = array(
        0x41 => array(
            0xb76 => 'ARM1176',
            0xc07 => 'Cortex-A7',
            0xc08 => 'Cortex-A8',
            0xc09 => 'Cortex-A9',
            0xc0f => 'Cortex-A15',
            0xd03 => 'Cortex-A53',
            0xd04 => 'Cortex-A35',
            0xd05 => 'Cortex-A55',
            0xd07 => 'Cortex-A57',
            0xd08 => 'Cortex-A72',
            0xd09 => 'Cortex-A73',
            0xd0a => 'Cortex-A75',
            0xd0b => 'Cortex-A76',
            0xd0c => 'Neoverse-N1',
            0xd0d => 'Cortex-A77',
            0xd40 => 'Neoverse-V1',
            0xd41 => 'Cortex-A78',
            0xd44 => 'Cortex-X1',
            0xd46 => 'Cortex-A510',
            0xd47 => 'Cortex-A710',
            0xd48 => 'Cortex-X2',
            0xd49 => 'Neoverse-N2',
            0xd4a => 'Neoverse-E1',
            0xd4d => 'Cortex-A715',
            0xd4e => 'Cortex-X3',
            0xd4f => 'Neoverse-V2',
            0xd80 => 'Cortex-A520',
            0xd81 => 'Cortex-A720',
            0xd82 => 'Cortex-X4',
            0xd84 => 'Neoverse-V3',
            0xd8e => 'Neoverse-N3',
        ),
        0x43 => array(
            0x0af => 'ThunderX2',
        ),
        0x48 => array(
            0xd01 => 'Kunpeng-920',
        ),
        0xc0 => array(
            0xac3 => 'Ampere-1',
            0xac4 => 'Ampere-1a',
        ),
    );
}
?>
