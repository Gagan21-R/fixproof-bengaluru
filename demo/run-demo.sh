#!/usr/bin/env bash
# Starts a fresh in-memory server, records the demo, stops the server.
cd "$(dirname "$0")/.."
node server/src/server.js > demo/out/server.log 2>&1 &
PID=$!
for i in $(seq 1 30); do curl -s localhost:5000/api/health >/dev/null && break; sleep 1; done
node demo/record-demo.js; CODE=$?
kill $PID 2>/dev/null
exit $CODE
