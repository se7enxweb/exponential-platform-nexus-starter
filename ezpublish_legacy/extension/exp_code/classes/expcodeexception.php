<?php
/**
 * File containing the expCodeException class.
 *
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 * @package exp_code
 */

/**
 * A refusal of Exponential Code with the HTTP status the API answers and an optional payload (the current file of an
 * outdated draft, the compiler's errors).
 */
class expCodeException extends RuntimeException
{
    /** @var int */
    protected $status;
    /** @var array */
    protected $payload;

    public function __construct( $status, $message, array $payload = array() )
    {
        parent::__construct( (string)$message );
        $this->status = (int)$status;
        $this->payload = $payload;
    }

    /** @return int */
    public function status()
    {
        return $this->status;
    }

    /** @return array */
    public function payload()
    {
        return $this->payload;
    }
}
