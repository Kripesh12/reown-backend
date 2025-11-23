#!/bin/bash

# --- Start Python FastAPI server ---
echo "Starting Python FastAPI server..."
source venv/bin/activate
uvicorn python.app:app --host 0.0.0.0 --port 8000 --reload &

# --- Start Node/Express server ---
echo "Starting Node server..."
npm run dev:node
