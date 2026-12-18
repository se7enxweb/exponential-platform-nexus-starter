<?php
/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package explayouts_core
 */

namespace Exponential\Command\Extension\ExplayoutsCore
{

/**
 * exp:layouts:spec - a whole site from one spec file: content tree, layouts, rules and site settings
 * (expLayoutsCoreSiteSpecService). Nothing here needs an AI provider.
 *
 *   exp:layouts:spec validate <site.json|->
 *   exp:layouts:spec plan     <site.json|-> [--publish]
 *   exp:layouts:spec apply    <site.json|-> [--publish] [--as=<login>]
 *   exp:layouts:spec export   <site|node id> [--site=<identifier>] [--name=<name>] [--max-items=<n>]
 *
 * Writes run as a named user (--as, default admin) whose policies are checked like in the administration interface;
 * every change is logged to var/log/site-spec.log and audited. --siteaccess=<siteaccess> runs in that siteaccess and
 * is where the spec's settings go.
 *
 * Exit codes: 0 done (also when steps wait for --publish), 1 refused or failed, 2 usage error.
 */
class LayoutsSiteSpec extends \Exponential\Runnable\Command
{
    public function run()
    {
        $this->script( array(
            'description' => "A whole site from one spec file (format exponential-site-spec): content, layouts, rules, settings.\n\n"
                           . "  exp:layouts:spec validate <site.json|->                  check the spec, change nothing\n"
                           . "  exp:layouts:spec plan <site.json|-> [--publish]          show what apply would do, change nothing\n"
                           . "  exp:layouts:spec apply <site.json|-> [--publish] [--as=<login>]\n"
                           . "                                                           drafts first; --publish publishes content and layouts,\n"
                           . "                                                           enables rules and writes settings\n"
                           . "  exp:layouts:spec export <site|node id> [--site=<identifier>] > site.json\n\n"
                           . "Settings go to the siteaccess of --siteaccess. See extension/explayouts_core/doc/SITE_SPEC.md.",
            'use-session' => false, 'use-modules' => true, 'use-extensions' => true ) );
        $options = $this->startup( '[json][publish][as:][site:][name:][max-items:]', '[command][target]', array(
            'json' => 'Print the answer as JSON',
            'publish' => 'Publish content and layouts, enable rules, write settings (default: drafts only)',
            'as' => 'The login of the user the changes are made as (default: admin); that user\'s policies apply',
            'site' => 'export: the site identifier of the spec (default: site)',
            'name' => 'export: the site name of the spec',
            'max-items' => 'export: at most this many content items',
        ) );
        $arguments = isset( $options['arguments'] ) ? array_values( (array)$options['arguments'] ) : array();
        $command = isset( $arguments[0] ) ? (string)$arguments[0] : '';
        $target = isset( $arguments[1] ) ? (string)$arguments[1] : '';
        $json = !empty( $options['json'] );

        if ( !in_array( $command, array( 'validate', 'plan', 'apply', 'export' ), true ) || $target === '' )
        {
            $this->cli()->error( 'Usage: exp:layouts:spec validate|plan|apply <site.json|->, or exp:layouts:spec export <site|node id>. See --help.' );
            $this->shutdown( 2 );
            return 2;
        }

        $user = $this->user( isset( $options['as'] ) && $options['as'] ? (string)$options['as'] : 'admin' );
        if ( !$user )
        {
            $this->shutdown( 1 );
            return 1;
        }
        $service = new \expLayoutsCoreSiteSpecService( array(
            'user' => $user,
            'channel' => 'cli',
            'siteaccess' => isset( $options['siteaccess'] ) && $options['siteaccess'] ? (string)$options['siteaccess'] : null,
        ) );

        if ( $command === 'export' )
        {
            $result = $service->export( $target === 'site' ? 'site' : $target, array_filter( array(
                'site' => $options['site'] ? (string)$options['site'] : null,
                'name' => $options['name'] ? (string)$options['name'] : null,
                'max_items' => $options['max-items'] ? (int)$options['max-items'] : null,
            ), function ( $v ) { return $v !== null; } ) );
            if ( empty( $result['ok'] ) )
                return $this->finish( $result, $json );
            foreach ( $result['warnings'] as $warning )
                fwrite( STDERR, 'Warning: ' . $warning['code'] . ': ' . $warning['message'] . "\n" );
            $this->cli()->output( $json ? \expLayoutsCoreSpecFormat::encode( $result ) : \expLayoutsCoreSiteSpecFormat::encode( $result['spec'] ) );
            $this->shutdown( 0 );
            return 0;
        }

        $spec = $this->readFile( $target );
        if ( $spec === null )
        {
            $this->shutdown( 1 );
            return 1;
        }
        if ( $command === 'validate' )
            $result = $service->validate( $spec );
        elseif ( $command === 'plan' )
            $result = $service->plan( $spec, array( 'publish' => !empty( $options['publish'] ) ) );
        else
            $result = $service->apply( $spec, array( 'publish' => !empty( $options['publish'] ) ) );
        return $this->finish( $result, $json, $command );
    }

    /**
     * The user the changes are made as: an enabled account, made the current user of the run.
     */
    protected function user( $login )
    {
        $user = \eZUser::fetchByName( $login );
        if ( !$user instanceof \eZUser )
        {
            $this->cli()->error( "There is no user '$login'; name one with --as=<login>." );
            return null;
        }
        $setting = \eZUserSetting::fetch( (int)$user->attribute( 'contentobject_id' ) );
        if ( $setting && !(int)$setting->attribute( 'is_enabled' ) )
        {
            $this->cli()->error( "The user '$login' is disabled." );
            return null;
        }
        \eZUser::setCurrentlyLoggedInUser( $user, (int)$user->attribute( 'contentobject_id' ), \eZUser::NO_SESSION_REGENERATE );
        return $user;
    }

    /**
     * The spec text of a file, or of standard input for "-".
     */
    protected function readFile( $file )
    {
        $text = $file === '-' ? stream_get_contents( STDIN ) : ( is_file( $file ) && is_readable( $file ) ? file_get_contents( $file ) : false );
        if ( $text === false )
        {
            $this->cli()->error( "Cannot read the spec file '$file'." );
            return null;
        }
        return $text;
    }

    protected function finish( array $result, $json, $command = '' )
    {
        $cli = $this->cli();
        if ( $json )
            $cli->output( \expLayoutsCoreSpecFormat::encode( $result ) );
        else
        {
            foreach ( isset( $result['warnings'] ) ? (array)$result['warnings'] : array() as $warning )
                $cli->warning( $warning['code'] . ( isset( $warning['path'] ) && $warning['path'] !== '' ? ' at ' . $warning['path'] : '' ) . ': ' . $warning['message'] );
            if ( isset( $result['actions'] ) )
            {
                foreach ( $result['actions'] as $action )
                    $cli->output( sprintf( '%-10s %-9s %-36s %s', $action['action'], $action['kind'], $action['id'], isset( $action['detail'] ) ? $action['detail'] : '' ) );
                $parts = array();
                foreach ( $result['counts'] as $name => $count )
                    $parts[] = $count . ' ' . $name;
                $cli->output( ( $result['dry_run'] ? 'Plan' : 'Applied' ) . ( $result['publish'] ? ' with --publish' : ' as drafts' ) . ': ' . ( $parts ? implode( ', ', $parts ) : 'nothing to do' ) . '.' );
            }
            elseif ( !empty( $result['ok'] ) && $command === 'validate' )
            {
                $c = $result['counts'];
                $cli->output( 'The site spec is valid: ' . $c['items'] . ' content item(s), ' . $c['layouts'] . ' layout(s), ' . $c['rules'] . ' rule(s), ' . $c['settings'] . ' setting(s).' );
            }
            if ( empty( $result['ok'] ) )
            {
                $cli->error( ( isset( $result['error']['code'] ) ? $result['error']['code'] . ': ' : '' ) . ( isset( $result['error']['message'] ) ? $result['error']['message'] : 'failed' ) );
                foreach ( isset( $result['errors'] ) ? (array)$result['errors'] : array() as $error )
                    $cli->error( '  ' . $error['code'] . ' at ' . ( $error['path'] === '' ? '/' : $error['path'] ) . ': ' . $error['message'] );
            }
        }
        $code = !empty( $result['ok'] ) ? 0 : 1;
        $this->shutdown( $code );
        return $code;
    }
}

}
