#!/bin/sh
set -e

: "${OPENCODE_PASSWORD:?OPENCODE_PASSWORD must be set}"

AUTH=$(printf 'opencode:%s' "$OPENCODE_PASSWORD" | base64 | tr -d '\n')
export AUTH

PORT_NUM=${PORT:-10000}
sed -e "s|__AUTH__|$AUTH|g" -e "s|__PORT__|$PORT_NUM|g" /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

node /app/search.js &

opencode serve --hostname 127.0.0.1 --port 4096 &

exec nginx -g 'daemon off;'
