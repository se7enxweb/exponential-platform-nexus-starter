<?php
/**
 * File containing the expCodePreviewDesignResource class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * The design: resource of a preview request: the same override resolution as the kernel's, but a template the user
 * has a draft of is read from that draft (written to the preview's own folder below var/<site>/cache/exp_code/preview,
 * so even a compiled copy could never mix with the site's). Installed only by expCodePreview::install() for a request
 * with a valid preview token; caching and compiling are off for that request.
 */
class expCodePreviewDesignResource extends eZTemplateDesignResource
{
    /** @var array path relative to the installation => file holding the draft */
    protected $overlay = array();

    /**
     * @param array $overlay path => overlay file
     */
    public function setOverlay( array $overlay )
    {
        $this->overlay = $overlay;
    }

    function handleResource( $tpl, &$resourceData, $method, &$extraParameters )
    {
        // the kernel resolves the override and reads the file (eZTemplateFileResource::handleResourceData() is called
        // by class name, so it cannot be intercepted); a file with a draft is then read again from the draft
        $result = parent::handleResource( $tpl, $resourceData, $method, $extraParameters );
        $path = isset( $resourceData['template-filename'] ) ? (string)$resourceData['template-filename'] : '';
        $clean = self::relative( $path );
        if ( $result && isset( $this->overlay[$clean] ) )
        {
            $resourceData['template-filename'] = $this->overlay[$clean];
            $resourceData['root-node'] = null;
            $result = eZTemplateFileResource::handleResourceData( $tpl, $this, $resourceData, $method, $extraParameters );
            // the debug comments name the real file, so inspect-to-source opens it
            $resourceData['template-filename'] = $path;
        }
        return $result;
    }

    /** A template file name relative to the installation */
    public static function relative( $path )
    {
        $clean = preg_replace( '#^(\./)+#', '', (string)$path );
        $root = eZSys::rootDir() . '/';
        return strpos( $clean, $root ) === 0 ? substr( $clean, strlen( $root ) ) : $clean;
    }
}
