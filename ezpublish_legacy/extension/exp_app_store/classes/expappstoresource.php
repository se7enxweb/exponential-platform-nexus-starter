<?php
/**
 * File containing the expAppStoreSource class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * A place apps come from: Packagist.org, a private Composer repository, later GitHub and GitLab accounts, the
 * packages.exponential.earth registry and the 7x package store. appstore.ini [Sources] SourceList[] names them;
 * [Source_<id>] Type= picks the class ([SourceTypes] Types[<type>]=<class>).
 *
 * A source answers with plain arrays, the same shape for every source, so the pages never know where an app
 * came from:
 *
 *   app summary: name, vendor, title, description, type, repository, url, downloads, monthly, favers, abandoned,
 *                source, category, tint, keywords, latest, latest_time
 *   app detail:  the summary plus homepage, license, authors, stars, versions (each: version, time, php,
 *                requires, source_url, source_reference, dist_url), support
 *
 * A new source type extends this class and implements catalogue(), search() and app().
 */
abstract class expAppStoreSource
{
    /** @var string the [Source_<id>] identifier */
    protected $id;

    /** @var array the [Source_<id>] settings */
    protected $settings;

    public function __construct( $id, array $settings )
    {
        $this->id = (string)$id;
        $this->settings = $settings;
    }

    public function id()
    {
        return $this->id;
    }

    public function name()
    {
        return isset( $this->settings['Name'] ) && $this->settings['Name'] !== '' ? (string)$this->settings['Name'] : $this->id;
    }

    public function type()
    {
        return isset( $this->settings['Type'] ) ? (string)$this->settings['Type'] : '';
    }

    public function url()
    {
        return isset( $this->settings['URL'] ) ? rtrim( (string)$this->settings['URL'], '/' ) : '';
    }

    public function setting( $name, $default = null )
    {
        return isset( $this->settings[$name] ) ? $this->settings[$name] : $default;
    }

    /** The vendors whose packages are the catalogue (first one first) */
    public function vendors()
    {
        return array_values( array_filter( array_map( 'strval', (array)$this->setting( 'Vendors', array() ) ), 'strlen' ) );
    }

    /** The package types the catalogue lists; empty: every type */
    public function types()
    {
        return array_values( array_filter( array_map( 'strval', (array)$this->setting( 'Types', array() ) ), 'strlen' ) );
    }

    /**
     * The catalogue: every app of the source's vendors, as summaries, most downloaded first within each vendor.
     *
     * @param bool $refresh ask the network even when the cache is fresh
     * @return array list of app summaries
     */
    abstract public function catalogue( $refresh = false );

    /**
     * A search over everything the source has ($type: only packages of that Composer type).
     *
     * @return array hash results (summaries), total, page, pages
     */
    abstract public function search( $query, $page = 1, $perPage = 24, $refresh = false, $type = '' );

    /**
     * One app in detail, null when the source does not have it.
     */
    abstract public function app( $name, $refresh = false );

    /**
     * The release notes of one version: hash title, body (Markdown as written), url, time; null when there are none.
     * The default reads the GitHub release of the tag when the repository is on github.com.
     */
    public function releaseNotes( array $app, $version, $refresh = false )
    {
        return expAppStoreGitHub::releaseNotes( isset( $app['repository'] ) ? $app['repository'] : '', $version, $refresh );
    }

    /**
     * Whether the last answer came from an older cache because the source did not answer.
     */
    public function isStale()
    {
        return expAppStoreHttp::$stale;
    }

    /**
     * An app summary with every key set, from what a source knows.
     */
    public function summary( array $data )
    {
        $name = strtolower( (string)$data['name'] );
        $description = isset( $data['description'] ) ? trim( (string)$data['description'] ) : '';
        $type = isset( $data['type'] ) ? (string)$data['type'] : '';
        $keywords = isset( $data['keywords'] ) ? array_values( array_map( 'strval', (array)$data['keywords'] ) ) : array();
        return array(
            'name'        => $name,
            'vendor'      => strpos( $name, '/' ) !== false ? substr( $name, 0, strpos( $name, '/' ) ) : '',
            'title'       => expAppStore::title( $name ),
            'description' => $description,
            'type'        => $type,
            'repository'  => isset( $data['repository'] ) ? (string)$data['repository'] : '',
            'url'         => isset( $data['url'] ) ? (string)$data['url'] : '',
            'downloads'   => isset( $data['downloads'] ) ? (int)$data['downloads'] : 0,
            'monthly'     => isset( $data['monthly'] ) ? (int)$data['monthly'] : 0,
            'favers'      => isset( $data['favers'] ) ? (int)$data['favers'] : 0,
            'abandoned'   => !empty( $data['abandoned'] ),
            'source'      => $this->id,
            'source_name' => $this->name(),
            'keywords'    => $keywords,
            'category'    => expAppStore::category( $name, $description, $keywords, $type ),
            'subcategory' => expAppStore::subcategory( $name ),
            'tint'        => expAppStore::tint( $name ),
            'latest'      => isset( $data['latest'] ) ? (string)$data['latest'] : '',
            'latest_time' => isset( $data['latest_time'] ) ? (int)$data['latest_time'] : 0,
            'downloads_text' => expAppStore::compact( isset( $data['downloads'] ) ? (int)$data['downloads'] : 0 ),
            // the official status the package's metadata states (composer.json extra.exponential.status), '' when
            // the source does not say; expAppStoreDisplayRules decides with it
            'status'      => isset( $data['status'] ) ? (string)$data['status'] : '',
            'replaced_by' => isset( $data['replaced_by'] ) ? (string)$data['replaced_by'] : '',
        );
    }

    /**
     * Whether a summary's type is one the catalogue lists.
     */
    protected function typeListed( $type )
    {
        $types = $this->types();
        return !$types || (bool)array_intersect( expAppStore::typeAliases( $type ), $types );
    }
}
