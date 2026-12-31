<?php
/**
 * YouTube without contacting Google before the visitor chooses to play.
 *
 * Two jobs, both used by the media design's templates through the
 * youtube_id and video_thumbnail operators:
 *
 *  - id(): accepts a stored video identifier (or a watch / youtu.be / embed
 *    URL an editor pasted) and returns the 11-character id, or '' when it is
 *    not one. Everything that ends up in a URL goes through it first.
 *
 *  - thumbnailUrl(): a copy of the video's preview image kept in the site's
 *    storage, as a site URL. The image is fetched from img.youtube.com once,
 *    by the server, and from then on every page links to the local copy, so
 *    a visitor's browser never asks YouTube for it. A video YouTube has no
 *    image for (deleted, private) gets the theme's neutral placeholder, and
 *    the failure is remembered for an hour before it is tried again.
 *
 * Safe under persistent workers (Velocity, FrankenPHP): nothing is cached in
 * memory except the per-request fetch budget, which resets itself.
 */
class sevenxThemesMediaYouTube
{
    /** The thumbnail sizes YouTube publishes for every video, smallest first. */
    public static $Sizes = array( 'default', 'mqdefault', 'hqdefault', 'sddefault', 'maxresdefault' );

    /** Seconds before a failed fetch is tried again. */
    const RETRY_AFTER = 3600;

    /** Seconds one fetch may take, and to connect. */
    const FETCH_TIMEOUT = 3;
    const CONNECT_TIMEOUT = 2;

    /**
     * Seconds of fetching one page render may spend in all. A list page with
     * twenty uncached videos would otherwise wait twenty times; past the budget
     * the remaining videos show the placeholder for this render only (nothing
     * is remembered) and get their image on the next one.
     */
    const REQUEST_BUDGET = 5.0;

    /** Largest image accepted, in bytes. */
    const MAX_BYTES = 1048576;

    protected static $BudgetKey = null;
    protected static $BudgetStarted = 0.0;
    protected static $BudgetSpent = 0.0;

    /**
     * @param mixed $value a stored identifier or a YouTube URL
     * @return string the 11-character video id, or ''
     */
    public static function id( $value )
    {
        $value = trim( (string)$value );
        if ( preg_match( '/^[A-Za-z0-9_-]{11}$/', $value ) )
            return $value;
        if ( preg_match( '#^https?://(?:www\.|m\.)?(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtube-nocookie\.com/embed/|youtu\.be/)([A-Za-z0-9_-]{11})(?:[?&\#/].*)?$#', $value, $m ) )
            return $m[1];
        return '';
    }

    /**
     * The site URL of the neutral placeholder shown when there is no thumbnail.
     */
    public static function placeholderUrl()
    {
        return '/' . eZExtension::baseDirectory() . '/sevenx_themes_media/design/media/images/video-placeholder.svg';
    }

    /**
     * @param string $value video id (or URL, see id())
     * @param string $size one of self::$Sizes, mqdefault by default
     * @return string a site URL: the local copy, or the placeholder
     */
    public static function thumbnailUrl( $value, $size = 'mqdefault' )
    {
        $id = self::id( $value );
        if ( !in_array( $size, self::$Sizes, true ) )
            $size = 'mqdefault';
        if ( $id === '' )
            return self::placeholderUrl();

        // Next to the Vimeo and Dailymotion copies: storage/images is the one
        // storage folder Apache and Velocity both serve as files.
        $dir = eZSys::storageDirectory() . '/images/_video-thumbnails';
        $base = $dir . '/youtube-' . $id . '-' . $size;
        if ( self::storedThumbnailExists( $base . '.jpg' ) )
            return '/' . $base . '.jpg';
        // The theme ships the demo videos' images, so a new installation shows
        // them at once, offline too
        $shipped = eZExtension::baseDirectory() . '/sevenx_themes_media/design/media/images/video-thumbnails/youtube-' . $id . '-' . $size . '.jpg';
        if ( is_file( $shipped ) )
            return '/' . $shipped;
        if ( is_file( $base . '.fail' ) && filemtime( $base . '.fail' ) > time() - self::RETRY_AFTER )
            return self::placeholderUrl();
        if ( !self::budgetLeft() )
            return self::placeholderUrl();

        $started = microtime( true );
        $image = self::fetch( 'https://img.youtube.com/vi/' . $id . '/' . $size . '.jpg' );
        self::$BudgetSpent += microtime( true ) - $started;

        if ( !is_dir( $dir ) )
        {
            eZDir::mkdir( $dir, false, true );
            self::giveToStorageOwner( $dir );
        }
        $info = $image !== false ? @getimagesizefromstring( $image ) : false;
        if ( !$info || $info[2] !== IMAGETYPE_JPEG )
        {
            @touch( $base . '.fail' );
            self::giveToStorageOwner( $base . '.fail' );
            eZDebug::writeNotice( "No YouTube thumbnail for video $id ($size), retrying after " . self::RETRY_AFTER . ' s', __METHOD__ );
            return self::placeholderUrl();
        }

        // Stored through the cluster file handler (written whole, then renamed
        // into place, so a concurrent request never serves half an image; on a
        // cluster also in the shared store, so every node serves it).
        $file = $base . '.jpg';
        if ( !self::storeThumbnail( $file, $image, 'image/jpeg' ) )
            return self::placeholderUrl();
        if ( is_file( $base . '.fail' ) )
            @unlink( $base . '.fail' );
        return '/' . $file;
    }

    /**
     * One GET with short timeouts. Only a 200 with an image body counts.
     *
     * @return string|false
     */
    protected static function fetch( $url )
    {
        if ( !function_exists( 'curl_init' ) )
            return false;
        $ch = curl_init( $url );
        curl_setopt_array( $ch, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => self::CONNECT_TIMEOUT,
            CURLOPT_TIMEOUT => self::FETCH_TIMEOUT,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_USERAGENT => 'Exponential video thumbnail',
            CURLOPT_NOSIGNAL => true,
        ) );
        $body = curl_exec( $ch );
        $code = (int)curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
        $type = (string)curl_getinfo( $ch, CURLINFO_CONTENT_TYPE );
        if ( PHP_VERSION_ID < 80000 )
            if ( PHP_VERSION_ID < 80000 ) curl_close( $ch ); // no effect since PHP 8.0, deprecated in 8.5
        unset( $ch );
        if ( !is_string( $body ) || $body === '' || $code !== 200 || stripos( $type, 'image/' ) !== 0 || strlen( $body ) > self::MAX_BYTES )
            return false;
        return $body;
    }

    /**
     * Whether this render may still spend time fetching. The budget belongs to
     * one request; a persistent worker serves many, so it starts over when the
     * request changes, and after 30 seconds in any case, in case the request
     * time is not refreshed between requests.
     */
    protected static function budgetLeft()
    {
        $key = isset( $_SERVER['REQUEST_TIME_FLOAT'] ) ? (string)$_SERVER['REQUEST_TIME_FLOAT'] : '';
        $now = microtime( true );
        if ( $key !== self::$BudgetKey || $now - self::$BudgetStarted > 30 )
        {
            self::$BudgetKey = $key;
            self::$BudgetStarted = $now;
            self::$BudgetSpent = 0.0;
        }
        return self::$BudgetSpent < self::REQUEST_BUDGET;
    }

    /**
     * Whether a stored video thumbnail exists: the node's local file, or, on a
     * clustered site, the copy in the cluster store that another node made (the
     * cluster gateway serves storage/images from there, so the page can link it
     * without a local copy). Without this, every node of a cluster fetched and
     * kept its own copy, and a node that hadn't made one answered 404.
     *
     * @param string $file storage path, e.g. var/site/storage/images/_video-thumbnails/vimeo-1.jpg
     * @return bool
     */
    public static function storedThumbnailExists( $file )
    {
        if ( is_file( $file ) )
            return true;
        if ( !class_exists( 'eZClusterFileHandler' ) )
            return false;
        return (bool)eZClusterFileHandler::instance( $file )->exists();
    }

    /**
     * Stores a fetched video thumbnail through the cluster file handler: on a
     * plain site (eZFSFileHandler) that is the local file, written whole under a
     * temporary name and renamed into place; on a clustered site (eZDFS) the
     * shared store plus a local copy, so every node serves the same image.
     *
     * @param string $file storage path
     * @param string $bytes image data
     * @param string $mime e.g. image/jpeg
     * @return bool whether the thumbnail is stored
     */
    public static function storeThumbnail( $file, $bytes, $mime )
    {
        if ( !class_exists( 'eZClusterFileHandler' ) )
            return @file_put_contents( $file, $bytes ) !== false;
        $handler = eZClusterFileHandler::instance( $file );
        $handler->storeContents( $bytes, 'image', $mime, true );
        if ( is_file( $file ) )
            self::giveToStorageOwner( $file );
        // not $handler->exists(): it answers with what the handler read before the file was written
        return self::storedThumbnailExists( $file );
    }

    /**
     * Hands a file or folder created here to the owner of the storage folder
     * when this runs as root (Velocity, FrankenPHP, a root command line). The
     * site's PHP-FPM runs as that owner and has to be able to replace the
     * image or the failure marker later.
     */
    public static function giveToStorageOwner( $path )
    {
        if ( !function_exists( 'posix_geteuid' ) || posix_geteuid() !== 0 || !file_exists( $path ) )
            return;
        $storage = eZSys::storageDirectory();
        @chown( $path, fileowner( $storage ) );
        @chgrp( $path, filegroup( $storage ) );
        if ( is_dir( $path ) )
            @chmod( $path, self::dirMode( 02775 ) );
        else
            @chmod( $path, self::fileMode( 0664 ) );
    }

    /**
     * The mode $mode of a file within the limit for new files the kernel sets
     * (EZP_FILE_MODE_MAX in config.php, see eZFile::fileMode()): never wider,
     * and without a limit exactly $mode. On a kernel without that helper
     * (Exponential before 6.0.15) $mode as it is.
     *
     * @param int $mode
     * @return int
     */
    public static function fileMode( $mode )
    {
        return method_exists( 'eZFile', 'fileMode' ) ? eZFile::fileMode( $mode ) : $mode;
    }

    /**
     * The mode $mode of a folder within the limit for new directories
     * (EZP_DIR_MODE_MAX, see eZDir::dirMode()), keeping the set-group-ID bit
     * $mode asks for: the folder keeps handing its group to what is created
     * in it, which is what a group-writable limit (0770) relies on. Without a
     * limit exactly $mode; on a kernel without the helper $mode as it is.
     *
     * @param int $mode
     * @return int
     */
    public static function dirMode( $mode )
    {
        if ( !method_exists( 'eZDir', 'dirMode' ) )
            return $mode;
        return eZDir::dirMode( $mode & 0777 ) | ( $mode & 02000 );
    }
}
