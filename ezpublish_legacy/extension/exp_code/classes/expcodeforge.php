<?php
/**
 * File containing the expCodeForge class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * One interface to the forges of the workspace's repositories: GitHub, GitLab and Gitea (and Forgejo). A forge is
 * configured in code.ini [ForgeSettings] Forges[] (id;type;API address;web host;secret name); its token is a secret
 * of the kernel's secret store (expSecrets), never a setting. A repository belongs to the forge whose web host its
 * remote names. The forge-specific classes turn the answers into the same shapes:
 *
 *   pull request  number, title, state, author, head, base, url, body, created
 *   file          path, status, patch
 *   comment       author, body, created, path, line
 *   issue         number, title, state, author, url, created
 */
abstract class expCodeForge
{
    /** @var array id, type, api, host, secret */
    protected $config;
    /** @var string owner/name (GitHub, Gitea) or the project path (GitLab) */
    protected $project;
    /** @var string|null */
    protected $token;

    public function __construct( array $config, $project, $token )
    {
        $this->config = $config;
        $this->project = (string)$project;
        $this->token = $token;
    }

    /** @return array[] */
    abstract public function pullRequests( $state = 'open' );

    /** @return array */
    abstract public function pullRequest( $number );

    /** @return array[] */
    abstract public function files( $number );

    /** @return array[] the comments and review comments of a pull request */
    abstract public function comments( $number );

    /** @return array[] */
    abstract public function issues( $state = 'open' );

    /** @return array the new comment */
    abstract public function comment( $number, $body );

    /** @return array the new pull request */
    abstract public function createPullRequest( $head, $base, $title, $body );

    /**
     * A review of a pull request.
     *
     * @param int $number
     * @param string $event approve | request_changes | comment
     * @param string $body
     * @return array state (as the forge reports it)
     */
    abstract public function review( $number, $event, $body );

    protected static function checkEvent( $event )
    {
        if ( !in_array( $event, array( 'approve', 'request_changes', 'comment' ), true ) )
            throw new expCodeException( 400, 'Unknown review.' );
    }

    /** @return string github|gitlab|gitea */
    public function type()
    {
        return $this->config['type'];
    }

    public function project()
    {
        return $this->project;
    }

    /**
     * The forges of code.ini.
     *
     * @return array[] id, type, api, host, secret
     */
    public static function configured()
    {
        $ini = eZINI::instance( 'code.ini' );
        $out = array();
        if ( !$ini->hasVariable( 'ForgeSettings', 'Forges' ) )
            return $out;
        foreach ( (array)$ini->variable( 'ForgeSettings', 'Forges' ) as $line )
        {
            $p = array_map( 'trim', explode( ';', (string)$line ) );
            if ( count( $p ) !== 5 || !in_array( $p[1], array( 'github', 'gitlab', 'gitea' ), true ) || !preg_match( '#^https?://#', $p[2] ) )
                continue;
            $out[$p[0]] = array( 'id' => $p[0], 'type' => $p[1], 'api' => rtrim( $p[2], '/' ), 'host' => strtolower( $p[3] ), 'secret' => $p[4] );
        }
        return $out;
    }

    /**
     * The host and project of a git remote address (https://host/owner/name.git, git@host:owner/name.git,
     * ssh://git@host:port/owner/name).
     *
     * @return array|null host, project
     */
    public static function parseRemote( $url )
    {
        $url = trim( (string)$url );
        if ( preg_match( '#^[\w.-]+@([\w.-]+):(.+?)(\.git)?/?$#', $url, $m ) )
            return array( 'host' => strtolower( $m[1] ), 'project' => $m[2] );
        if ( preg_match( '#^(?:https?|ssh|git)://(?:[^@/]+@)?([\w.-]+)(?::\d+)?/(.+?)(\.git)?/?$#', $url, $m ) )
            return array( 'host' => strtolower( $m[1] ), 'project' => $m[2] );
        return null;
    }

    /**
     * The forge of a repository (its remote "origin" unless another is named).
     *
     * @param string $top the repository folder
     * @return expCodeForge|null
     */
    public static function forRepository( $top, $remote = 'origin' )
    {
        $r = expCodeGit::run( $top, array( 'remote', 'get-url', (string)$remote ) );
        if ( $r['code'] !== 0 )
            return null;
        $parsed = self::parseRemote( $r['out'] );
        if ( !$parsed )
            return null;
        foreach ( self::configured() as $config )
        {
            if ( $config['host'] !== $parsed['host'] )
                continue;
            $token = class_exists( 'expSecrets' ) ? expSecrets::get( $config['secret'] ) : null;
            return self::make( $config, $parsed['project'], $token );
        }
        return null;
    }

    public static function make( array $config, $project, $token )
    {
        switch ( $config['type'] )
        {
            case 'github': return new expCodeForgeGitHub( $config, $project, $token );
            case 'gitlab': return new expCodeForgeGitLab( $config, $project, $token );
            case 'gitea': return new expCodeForgeGitea( $config, $project, $token );
        }
        throw new expCodeException( 400, 'Unknown forge type.' );
    }

    /**
     * A request to the forge's API (curl, 20 seconds, TLS verified). The token never appears in an error.
     *
     * @param string $method
     * @param string $path below the API address
     * @param array|null $body sent as JSON
     * @return mixed the decoded answer
     * @throws expCodeException 502 with the forge's status and message
     */
    protected function request( $method, $path, array $body = null, array $query = array() )
    {
        $url = $this->config['api'] . $path . ( $query ? '?' . http_build_query( $query ) : '' );
        $headers = array( 'Accept: application/json', 'User-Agent: Exponential-Code' );
        foreach ( $this->authHeaders() as $h )
            $headers[] = $h;
        $ch = curl_init( $url );
        curl_setopt_array( $ch, array( CURLOPT_RETURNTRANSFER => true, CURLOPT_CUSTOMREQUEST => $method, CURLOPT_HTTPHEADER => $headers,
                                       CURLOPT_TIMEOUT => 20, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_FOLLOWLOCATION => false,
                                       CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
                                       CURLOPT_PROTOCOLS => CURLPROTO_HTTPS | CURLPROTO_HTTP ) );
        if ( $body !== null )
        {
            curl_setopt( $ch, CURLOPT_POSTFIELDS, json_encode( $body ) );
            $headers[] = 'Content-Type: application/json';
            curl_setopt( $ch, CURLOPT_HTTPHEADER, $headers );
        }
        $out = curl_exec( $ch );
        $status = (int)curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
        $error = curl_error( $ch );
        curl_close( $ch );
        if ( $out === false )
            throw new expCodeException( 502, 'The forge did not answer: %error', array( 'error' => $this->scrub( $error ) ) );
        $data = json_decode( (string)$out, true );
        if ( $status >= 400 )
        {
            $msg = is_array( $data ) && isset( $data['message'] ) ? ( is_string( $data['message'] ) ? $data['message'] : json_encode( $data['message'] ) ) : substr( (string)$out, 0, 200 );
            throw new expCodeException( 502, 'The forge answered %status: %error', array( 'status' => $status, 'error' => $this->scrub( $msg ) ) );
        }
        return $data;
    }

    /** Never the token in a message */
    protected function scrub( $text )
    {
        return $this->token ? str_replace( $this->token, '••••••••', (string)$text ) : (string)$text;
    }

    /** @return string[] */
    abstract protected function authHeaders();
}

/** GitHub (api.github.com or GitHub Enterprise) */
class expCodeForgeGitHub extends expCodeForge
{
    protected function authHeaders()
    {
        return $this->token ? array( 'Authorization: Bearer ' . $this->token, 'X-GitHub-Api-Version: 2022-11-28' ) : array();
    }

    protected function repo()
    {
        return '/repos/' . implode( '/', array_map( 'rawurlencode', explode( '/', $this->project, 2 ) ) );
    }

    protected static function pr( array $p )
    {
        return array( 'number' => (int)$p['number'], 'title' => (string)$p['title'], 'state' => !empty( $p['merged_at'] ) ? 'merged' : (string)$p['state'],
                      'author' => (string)( $p['user']['login'] ?? '' ), 'head' => (string)( $p['head']['ref'] ?? '' ), 'base' => (string)( $p['base']['ref'] ?? '' ),
                      'url' => (string)( $p['html_url'] ?? '' ), 'body' => (string)( $p['body'] ?? '' ), 'created' => (string)( $p['created_at'] ?? '' ) );
    }

    public function pullRequests( $state = 'open' )
    {
        return array_map( array( __CLASS__, 'pr' ), (array)$this->request( 'GET', $this->repo() . '/pulls', null, array( 'state' => $state, 'per_page' => 50 ) ) );
    }

    public function pullRequest( $number )
    {
        return self::pr( (array)$this->request( 'GET', $this->repo() . '/pulls/' . (int)$number ) );
    }

    public function files( $number )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/pulls/' . (int)$number . '/files', null, array( 'per_page' => 100 ) ) as $f )
            $out[] = array( 'path' => (string)$f['filename'], 'status' => (string)$f['status'], 'patch' => (string)( $f['patch'] ?? '' ) );
        return $out;
    }

    public function comments( $number )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/issues/' . (int)$number . '/comments' ) as $c )
            $out[] = array( 'author' => (string)( $c['user']['login'] ?? '' ), 'body' => (string)$c['body'], 'created' => (string)$c['created_at'], 'path' => '', 'line' => 0 );
        foreach ( (array)$this->request( 'GET', $this->repo() . '/pulls/' . (int)$number . '/comments' ) as $c )
            $out[] = array( 'author' => (string)( $c['user']['login'] ?? '' ), 'body' => (string)$c['body'], 'created' => (string)$c['created_at'],
                            'path' => (string)( $c['path'] ?? '' ), 'line' => (int)( $c['line'] ?? 0 ) );
        return $out;
    }

    public function issues( $state = 'open' )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/issues', null, array( 'state' => $state, 'per_page' => 50 ) ) as $i )
            if ( !isset( $i['pull_request'] ) )
                $out[] = array( 'number' => (int)$i['number'], 'title' => (string)$i['title'], 'state' => (string)$i['state'],
                                'author' => (string)( $i['user']['login'] ?? '' ), 'url' => (string)( $i['html_url'] ?? '' ), 'created' => (string)( $i['created_at'] ?? '' ) );
        return $out;
    }

    public function comment( $number, $body )
    {
        $c = (array)$this->request( 'POST', $this->repo() . '/issues/' . (int)$number . '/comments', array( 'body' => (string)$body ) );
        return array( 'author' => (string)( $c['user']['login'] ?? '' ), 'body' => (string)$c['body'], 'created' => (string)( $c['created_at'] ?? '' ), 'path' => '', 'line' => 0 );
    }

    public function createPullRequest( $head, $base, $title, $body )
    {
        return self::pr( (array)$this->request( 'POST', $this->repo() . '/pulls', array( 'head' => (string)$head, 'base' => (string)$base,
                                                                                         'title' => (string)$title, 'body' => (string)$body ) ) );
    }

    protected function reviewEvent( $event )
    {
        return array( 'approve' => 'APPROVE', 'request_changes' => 'REQUEST_CHANGES', 'comment' => 'COMMENT' )[$event];
    }

    public function review( $number, $event, $body )
    {
        self::checkEvent( $event );
        $r = (array)$this->request( 'POST', $this->repo() . '/pulls/' . (int)$number . '/reviews', array( 'event' => $this->reviewEvent( $event ), 'body' => (string)$body ) );
        return array( 'state' => (string)( $r['state'] ?? $event ) );
    }
}

/** Gitea and Forgejo (/api/v1, the same shapes as GitHub for these calls) */
class expCodeForgeGitea extends expCodeForgeGitHub
{
    protected function authHeaders()
    {
        return $this->token ? array( 'Authorization: token ' . $this->token ) : array();
    }

    protected function reviewEvent( $event )
    {
        return array( 'approve' => 'APPROVED', 'request_changes' => 'REQUEST_CHANGES', 'comment' => 'COMMENT' )[$event];
    }

    public function pullRequests( $state = 'open' )
    {
        return array_map( array( 'expCodeForgeGitHub', 'pr' ), (array)$this->request( 'GET', $this->repo() . '/pulls', null, array( 'state' => $state, 'limit' => 50 ) ) );
    }

    public function files( $number )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/pulls/' . (int)$number . '/files', null, array( 'limit' => 100 ) ) as $f )
            $out[] = array( 'path' => (string)$f['filename'], 'status' => (string)$f['status'], 'patch' => (string)( $f['patch'] ?? '' ) );
        return $out;
    }

    public function comments( $number )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/issues/' . (int)$number . '/comments' ) as $c )
            $out[] = array( 'author' => (string)( $c['user']['login'] ?? '' ), 'body' => (string)$c['body'], 'created' => (string)$c['created_at'], 'path' => '', 'line' => 0 );
        return $out;
    }

    public function issues( $state = 'open' )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/issues', null, array( 'state' => $state, 'type' => 'issues', 'limit' => 50 ) ) as $i )
            $out[] = array( 'number' => (int)$i['number'], 'title' => (string)$i['title'], 'state' => (string)$i['state'],
                            'author' => (string)( $i['user']['login'] ?? '' ), 'url' => (string)( $i['html_url'] ?? '' ), 'created' => (string)( $i['created_at'] ?? '' ) );
        return $out;
    }
}

/** GitLab (gitlab.com or self-hosted, /api/v4; merge requests) */
class expCodeForgeGitLab extends expCodeForge
{
    protected function authHeaders()
    {
        return $this->token ? array( 'PRIVATE-TOKEN: ' . $this->token ) : array();
    }

    protected function repo()
    {
        return '/projects/' . rawurlencode( $this->project );
    }

    protected static function mr( array $p )
    {
        return array( 'number' => (int)$p['iid'], 'title' => (string)$p['title'], 'state' => (string)$p['state'], 'author' => (string)( $p['author']['username'] ?? '' ),
                      'head' => (string)( $p['source_branch'] ?? '' ), 'base' => (string)( $p['target_branch'] ?? '' ), 'url' => (string)( $p['web_url'] ?? '' ),
                      'body' => (string)( $p['description'] ?? '' ), 'created' => (string)( $p['created_at'] ?? '' ) );
    }

    public function pullRequests( $state = 'open' )
    {
        $state = $state === 'open' ? 'opened' : $state;
        return array_map( array( __CLASS__, 'mr' ), (array)$this->request( 'GET', $this->repo() . '/merge_requests', null, array( 'state' => $state, 'per_page' => 50 ) ) );
    }

    public function pullRequest( $number )
    {
        return self::mr( (array)$this->request( 'GET', $this->repo() . '/merge_requests/' . (int)$number ) );
    }

    public function files( $number )
    {
        $out = array();
        $d = (array)$this->request( 'GET', $this->repo() . '/merge_requests/' . (int)$number . '/changes' );
        foreach ( isset( $d['changes'] ) ? (array)$d['changes'] : array() as $f )
            $out[] = array( 'path' => (string)$f['new_path'], 'status' => !empty( $f['new_file'] ) ? 'added' : ( !empty( $f['deleted_file'] ) ? 'removed' : 'modified' ),
                            'patch' => (string)( $f['diff'] ?? '' ) );
        return $out;
    }

    public function comments( $number )
    {
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/merge_requests/' . (int)$number . '/notes', null, array( 'sort' => 'asc' ) ) as $n )
            if ( empty( $n['system'] ) )
                $out[] = array( 'author' => (string)( $n['author']['username'] ?? '' ), 'body' => (string)$n['body'], 'created' => (string)$n['created_at'],
                                'path' => (string)( $n['position']['new_path'] ?? '' ), 'line' => (int)( $n['position']['new_line'] ?? 0 ) );
        return $out;
    }

    public function issues( $state = 'open' )
    {
        $state = $state === 'open' ? 'opened' : $state;
        $out = array();
        foreach ( (array)$this->request( 'GET', $this->repo() . '/issues', null, array( 'state' => $state, 'per_page' => 50 ) ) as $i )
            $out[] = array( 'number' => (int)$i['iid'], 'title' => (string)$i['title'], 'state' => (string)$i['state'],
                            'author' => (string)( $i['author']['username'] ?? '' ), 'url' => (string)( $i['web_url'] ?? '' ), 'created' => (string)( $i['created_at'] ?? '' ) );
        return $out;
    }

    public function comment( $number, $body )
    {
        $n = (array)$this->request( 'POST', $this->repo() . '/merge_requests/' . (int)$number . '/notes', array( 'body' => (string)$body ) );
        return array( 'author' => (string)( $n['author']['username'] ?? '' ), 'body' => (string)$n['body'], 'created' => (string)( $n['created_at'] ?? '' ), 'path' => '', 'line' => 0 );
    }

    /** GitLab: an approval, or a note (GitLab has no "request changes" of its own on every edition) */
    public function review( $number, $event, $body )
    {
        self::checkEvent( $event );
        if ( $event === 'approve' )
        {
            $r = (array)$this->request( 'POST', $this->repo() . '/merge_requests/' . (int)$number . '/approve' );
            if ( trim( (string)$body ) !== '' )
                $this->comment( $number, $body );
            return array( 'state' => 'approved' );
        }
        $this->comment( $number, ( $event === 'request_changes' ? "Changes requested:\n\n" : '' ) . $body );
        return array( 'state' => $event === 'request_changes' ? 'changes_requested' : 'commented' );
    }

    public function createPullRequest( $head, $base, $title, $body )
    {
        return self::mr( (array)$this->request( 'POST', $this->repo() . '/merge_requests', array( 'source_branch' => (string)$head, 'target_branch' => (string)$base,
                                                                                                  'title' => (string)$title, 'description' => (string)$body ) ) );
    }
}
