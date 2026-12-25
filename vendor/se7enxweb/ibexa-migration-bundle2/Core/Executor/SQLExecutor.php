<?php

namespace Kaliop\IbexaMigrationBundle\Core\Executor;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\OraclePlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Platforms\SQLServerPlatform;
use Kaliop\IbexaMigrationBundle\API\EmbeddedReferenceResolverBagInterface;
use Kaliop\IbexaMigrationBundle\API\Exception\InvalidMatchResultsNumberException;
use Kaliop\IbexaMigrationBundle\API\Exception\InvalidStepDefinitionException;
use Kaliop\IbexaMigrationBundle\API\Exception\MigrationBundleException;
use Kaliop\IbexaMigrationBundle\API\Value\MigrationStep;

/**
 * @property EmbeddedReferenceResolverBagInterface $referenceResolver
 */
class SQLExecutor extends AbstractExecutor
{
    use IgnorableStepExecutorTrait;
    use ReferenceSetterTrait;
    use NonScalarReferenceSetterTrait;

    protected $scalarReferences = array('count');

    /**
     * @var Connection $connection
     */
    protected $connection;

    protected $supportedStepTypes = array('sql');
    protected $supportedActions = array('exec', 'query');

    protected $queryRequiresFetching = false;

    /**
     * @param Connection $connection
     * @param EmbeddedReferenceResolverBagInterface $referenceResolver
     */
    public function __construct(Connection $connection, EmbeddedReferenceResolverBagInterface $referenceResolver)
    {
        $this->connection = $connection;
        $this->referenceResolver = $referenceResolver;
    }

    /**
     * @param MigrationStep $step
     * @return integer
     * @throws \Exception if migration step is not for this type of db
     */
    public function execute(MigrationStep $step)
    {
        parent::execute($step);

        // BC
        if (!isset($step->dsl['mode'])) {
            $action = 'exec';
        } else {
            $action = $step->dsl['mode'];
        }

        if (!in_array($action, $this->supportedActions)) {
            throw new InvalidStepDefinitionException("Invalid step definition: value '$action' is not allowed for 'mode'");
        }

        $this->skipStepIfNeeded($step);

        return $this->$action($step);
    }

    protected function exec($step)
    {
        $conn = $this->connection;
        // @see http://doctrine-orm.readthedocs.io/projects/doctrine-dbal/en/latest/reference/platforms.html
        $dbType = $this->getDatabaseType($conn);

        if (!isset($step->dsl[$dbType])) {
            throw new MigrationBundleException("Current database type '$dbType' is not supported by the SQL migration");
        }
        $sql = $step->dsl[$dbType];

        if (isset($step->dsl['resolve_references']) && $step->dsl['resolve_references']) {
            $sql = $this->referenceResolver->resolveEmbeddedReferences($sql);
        }

        $result = $conn->executeStatement($sql);

        $this->setExecReferences($result, $step);

        return $result;
    }

    protected function query($step)
    {
        $conn = $this->connection;
        // @see http://doctrine-orm.readthedocs.io/projects/doctrine-dbal/en/latest/reference/platforms.html
        $dbType = $this->getDatabaseType($conn);

        if (!isset($step->dsl[$dbType])) {
            throw new MigrationBundleException("Current database type '$dbType' is not supported by the SQL migration");
        }
        $sql = $step->dsl[$dbType];

        if (isset($step->dsl['resolve_references']) && $step->dsl['resolve_references']) {
            $sql = $this->referenceResolver->resolveEmbeddedReferences($sql);
        }

        $singleResult = ($this->expectedResultsType($step) == self::$RESULT_TYPE_SINGLE);

        /** @var \Doctrine\DBAL\Result $dbalResult */
        // NB: we can't use `query()` because of https://jira.ez.no/browse/EZEE-3345
        $dbalResult = $conn->executeQuery($sql);
        if ($singleResult) {
            // fetch only twice, to insure that we get only 1 row. This can save ram compared to fetching all rows
            $result = $dbalResult->fetchAssociative();
            if ($result === false) {
                throw new InvalidMatchResultsNumberException('Found no results but expect one');
            }
            if ($dbalResult->fetchAssociative() !== false) {
                $dbalResult->free();
                throw new InvalidMatchResultsNumberException('Found two (or more) results but expect only one');
            }
            $dbalResult->free();
            $result = array($result);
        } else {
            // fetch all rows
            $result = $dbalResult->fetchAllAssociative();
            $dbalResult->free();

            $this->validateResultsCount($result, $step);
        }

        $this->setQueryReferences($result, $step, $singleResult);

        return $result;
    }

    protected function setExecReferences($result, $step)
    {
        if (!array_key_exists('references', $step->dsl) || !count($step->dsl['references'])) {
            return false;
        }

        foreach ($step->dsl['references'] as $key => $reference) {
            $reference = $this->parseReferenceDefinition($key, $reference);
            switch ($reference['attribute']) {
                case 'affected_rows':
                    $value = $result;
                    break;
                default:
                    throw new InvalidStepDefinitionException('Sql Executor does not support setting references for attribute ' . $reference['attribute']);
            }

            $overwrite = false;
            if (isset($reference['overwrite'])) {
                $overwrite = $reference['overwrite'];
            }
            $this->addReference($reference['identifier'], $value, $overwrite);
        }

        return true;
    }

    protected function setQueryReferences($result, $step, $singleResult)
    {
        if (!array_key_exists('references', $step->dsl) || !count($step->dsl['references'])) {
            return false;
        }

        foreach ($step->dsl['references'] as $key => $reference) {
            $reference = $this->parseReferenceDefinition($key, $reference);
            switch ($reference['attribute']) {
                case 'count':
                    $value = count($result);
                    break;
                default:
                    if (strpos($reference['attribute'], 'results.') !== 0) {
                        throw new InvalidStepDefinitionException('Sql Executor does not support setting references for attribute ' . $reference['attribute']);
                    }
                    if (count($result)) {
                        $colName = substr($reference['attribute'], 8);
                        if (!isset($result[0][$colName])) {
                            /// @todo use a MigrationBundleException ?
                            throw new \InvalidArgumentException('Sql Executor does not support setting references for attribute ' . $reference['attribute']);
                        }
                        $value = array_column($result, $colName);
                        if ($singleResult) {
                            $value = reset($value);
                        }
                    } else {
                        // we should validate the requested column name, but we can't...
                        $value = array();
                    }
            }

            $overwrite = false;
            if (isset($reference['overwrite'])) {
                $overwrite = $reference['overwrite'];
            }
            $this->addReference($reference['identifier'], $value, $overwrite);
        }

        return true;
    }

    /**
     * @param array $referenceDefinition
     * @return bool
     */
    protected function isScalarReference($referenceDefinition)
    {
        return in_array($referenceDefinition['attribute'], $this->scalarReferences);
    }

    /**
     * The key of the SQL in the step definition for the current database: mysql, postgresql, sqlite,
     * oracle or mssql, the names the platforms had before DBAL 4 removed AbstractPlatform::getName().
     */
    protected function getDatabaseType(Connection $conn): string
    {
        $platform = $conn->getDatabasePlatform();

        return match (true) {
            $platform instanceof AbstractMySQLPlatform => 'mysql',
            $platform instanceof PostgreSQLPlatform => 'postgresql',
            $platform instanceof SQLitePlatform => 'sqlite',
            $platform instanceof OraclePlatform => 'oracle',
            $platform instanceof SQLServerPlatform => 'mssql',
            default => strtolower(preg_replace('/([0-9]+|Platform)$/', '', (new \ReflectionClass($platform))->getShortName())),
        };
    }
}
