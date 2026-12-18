<?php
/**
 * File containing the expAppStoreQueueHandler class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_app_store
 */

/**
 * The job type appstore.run of extension/expqueue (settings/expqueue.ini.append.php): runs one App Store run in a
 * queue worker, with its progress on the queue's pages too. The payload is the run's id only; everything else is
 * in the run's file.
 *
 * Loaded only when expqueue is active (expQueueHandlerBase is its class).
 */
class expAppStoreQueueHandler extends expQueueHandlerBase
{
    public function validate( array $payload )
    {
        return isset( $payload['run'] ) && expAppStoreRun::isId( $payload['run'] ) ? null : 'run: the id of an App Store run';
    }

    public function describe( expQueueJob $job )
    {
        $payload = $job->payloadArray();
        $run = isset( $payload['run'] ) ? expAppStoreRun::fetch( $payload['run'] ) : null;
        return $run ? 'App Store: ' . $run->data['label'] : 'App Store run';
    }

    public function run( expQueueJob $job, expQueueContext $context )
    {
        $payload = $job->payloadArray();
        $run = expAppStoreRun::fetch( $payload['run'] );
        if ( !$run )
        {
            throw new expQueuePermanentException( 'the App Store run ' . $payload['run'] . ' is gone', 'not_found' );
        }
        if ( $run->data['status'] !== 'queued' )
        {
            return array( 'run' => $run->data['id'], 'status' => $run->data['status'] );
        }
        $ok = $run->execute( function ( $done, $total, $message ) use ( $context )
        {
            $context->progress( $done, max( 1, $total ), $message );
        } );
        $run = expAppStoreRun::fetch( $payload['run'] );
        if ( !$ok && $run && $run->data['status'] === 'queued' )
        {
            return expQueueResult::defer( 30 );
        }
        if ( !$ok )
        {
            throw new expQueuePermanentException( 'the App Store run failed: ' . $run->data['label'], 'run_failed' );
        }
        return array( 'run' => $run->data['id'], 'status' => $run->data['status'] );
    }
}
