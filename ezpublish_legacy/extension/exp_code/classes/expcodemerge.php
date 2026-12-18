<?php
/**
 * File containing the expCodeMerge class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The 3-way merge of an outdated draft: the file the draft started from (its base, kept when the draft was started,
 * masked, below var/<site>/exp_code/bases by its SHA-256), the draft, and the file as it is now. git merge-file does
 * the merge; a conflict is left in the text with the usual markers (<<<<<<< draft, ||||||| base, ======= ,
 * >>>>>>> published) for the editor to show and the user to resolve. The lint gate refuses a publish with markers.
 */
class expCodeMerge
{
    protected static function dir()
    {
        return eZSys::varDirectory() . '/exp_code/bases';
    }

    /**
     * Keeps the text a draft starts from.
     *
     * @param string $hash SHA-256 of the raw file
     * @param string $masked the file as the browser sees it
     */
    public static function keepBase( $hash, $masked )
    {
        if ( !preg_match( '/^[0-9a-f]{64}$/', (string)$hash ) )
            return;
        $file = self::dir() . '/' . $hash;
        if ( is_file( $file ) )
            return;
        if ( !is_dir( self::dir() ) )
            eZDir::mkdir( self::dir(), false, true );
        file_put_contents( $file, (string)$masked, LOCK_EX );
        @chmod( $file, 0600 );
    }

    /** @return string|null */
    public static function base( $hash )
    {
        if ( !preg_match( '/^[0-9a-f]{64}$/', (string)$hash ) )
            return null;
        $file = self::dir() . '/' . $hash;
        return is_file( $file ) ? (string)file_get_contents( $file ) : null;
    }

    /**
     * @param string $base
     * @param string $ours the draft
     * @param string $theirs the file now
     * @return array content, conflicts (count), lines (of the conflict markers)
     * @throws expCodeException 500 without git
     */
    public static function merge( $base, $ours, $theirs )
    {
        $dir = eZSys::cacheDirectory() . '/exp_code/merge/' . bin2hex( random_bytes( 8 ) );
        eZDir::mkdir( $dir, false, true );
        $dir = realpath( $dir );
        file_put_contents( $dir . '/ours', (string)$ours );
        file_put_contents( $dir . '/base', (string)$base );
        file_put_contents( $dir . '/theirs', (string)$theirs );
        $r = expCodePublisher::runCommand( array( 'git', 'merge-file', '-p', '--diff3', '-L', 'draft', '-L', 'base', '-L', 'published',
                                                  $dir . '/ours', $dir . '/base', $dir . '/theirs' ), 60, $dir );
        foreach ( array( 'ours', 'base', 'theirs' ) as $f )
            @unlink( $dir . '/' . $f );
        @rmdir( $dir );
        if ( $r['code'] < 0 || $r['code'] === 127 || $r['code'] > 127 )
            throw new expCodeException( 500, 'The merge could not run (git merge-file).' );
        $lines = array();
        foreach ( preg_split( '/\n/', $r['out'] ) as $i => $line )
            if ( preg_match( '/^(<{7}|>{7}|={7}|\|{7})( |$)/', $line ) )
                $lines[] = $i + 1;
        return array( 'content' => $r['out'], 'conflicts' => (int)floor( count( $lines ) / 4 ), 'lines' => $lines );
    }

    /** Conflict markers left in a text: their lines */
    public static function markers( $text )
    {
        $lines = array();
        foreach ( preg_split( '/\n/', (string)$text ) as $i => $line )
            if ( preg_match( '/^(<{7} draft|>{7} published|\|{7} base)$/', $line ) )
                $lines[] = $i + 1;
        return $lines;
    }
}
