<?php

declare(strict_types=1);

namespace Netgen\IbexaSearchExtra\Core\Search\Legacy\Query\Content\CriterionHandler;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Types\Type;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Query\QueryBuilder;

class SubSelectQueryBuilder extends QueryBuilder
{
    /**
     * @var \Doctrine\DBAL\Query\QueryBuilder
     */
    private $outerQueryBuilder;

    public function __construct(Connection $connection, QueryBuilder $outerQueryBuilder)
    {
        parent::__construct($connection);

        $this->outerQueryBuilder = $outerQueryBuilder;
    }

    public function createNamedParameter(
        mixed $value,
        string|ParameterType|Type|ArrayParameterType $type = ParameterType::STRING,
        ?string $placeHolder = null,
    ): string
    {
        return $this->outerQueryBuilder->createNamedParameter($value, $type, $placeHolder);
    }
}
