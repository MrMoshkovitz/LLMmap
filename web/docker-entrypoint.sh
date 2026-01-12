#!/bin/bash
set -e

# Start backend API
echo "Starting LLMmap Detective Backend..."
cd /app
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 &

# Start frontend
echo "Starting LLMmap Detective Frontend..."
cd /app/frontend
node server.js &

# Wait for any process to exit
wait -n

# Exit with status of process that exited first
exit $?
