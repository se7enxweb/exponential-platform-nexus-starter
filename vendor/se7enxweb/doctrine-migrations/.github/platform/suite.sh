#!/usr/bin/env bash
# suite.sh <database> <directory> <command>...: starts a new, empty database and runs the command with its address.
# SQLite needs no server, the packages under test bring an address of their own.
set -e
database=$1 directory=$2
shift 2

case "$database" in
    MySQL*) image=mysql:8.4 port=3306 health='mysqladmin ping -h 127.0.0.1 -ptest'
        url='mysql://root:test@127.0.0.1:3306/test?serverVersion=8.4.0&charset=utf8mb4' ;;
    MariaDB*) image=mariadb:11.4 port=3306 health='healthcheck.sh --connect --innodb_initialized'
        url='mysql://root:test@127.0.0.1:3306/test?serverVersion=11.4.0-MariaDB&charset=utf8mb4' ;;
    PostgreSQL*) image=postgres:16 port=5432 health='pg_isready -h 127.0.0.1 -U postgres'
        url='postgresql://postgres:test@127.0.0.1:5432/test?serverVersion=16&charset=utf8' ;;
esac

if [ -n "$image" ]; then
    docker rm --force --volumes platform-db >/dev/null 2>&1 || true
    docker run --detach --name platform-db --publish "$port:$port" \
        --env MYSQL_ROOT_PASSWORD=test --env MYSQL_DATABASE=test --env POSTGRES_PASSWORD=test --env POSTGRES_DB=test \
        --health-cmd "$health" --health-interval 2s "$image" >/dev/null
    timeout 120 sh -c 'until [ "$(docker inspect -f "{{.State.Health.Status}}" platform-db)" = healthy ]; do sleep 2; done'
    export DATABASE_URL=$url
fi

cd "$directory"
exec "$@"
