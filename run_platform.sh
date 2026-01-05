#!/bin/bash

# Start Backend
echo "Starting Backend..."
cd backend
# Check if venv is active or just run with system python if that's what we used
# We used `pip install` directly (user env or system).
python3 -m uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

# Start Frontend
echo "Starting Frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "Platform running!"
echo "Backend: http://localhost:8000/docs"
echo "Frontend: http://localhost:5173"

# Cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

wait
