#!/bin/bash

# PERN Stack Todo App Startup Script
echo "🚀 Starting PERN Stack Todo Application..."

# Check if PostgreSQL is running
if ! pgrep -x "postgres" > /dev/null; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL first."
    echo "   Ubuntu/Debian: sudo systemctl start postgresql"
    echo "   macOS: brew services start postgresql"
    exit 1
fi

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $1 is already in use"
        return 1
    fi
    return 0
}

# Check if ports are available
if ! check_port 12001; then
    echo "❌ Backend port 12001 is already in use"
    exit 1
fi

if ! check_port 12000; then
    echo "❌ Frontend port 12000 is already in use"
    exit 1
fi

# Start backend server
echo "🔧 Starting backend server on port 12001..."
cd backend
npm install > /dev/null 2>&1
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
echo "⏳ Waiting for backend to start..."
sleep 5

# Check if backend is running
if ! curl -s http://localhost:12001/api/stats > /dev/null; then
    echo "❌ Backend failed to start. Check backend.log for details."
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Backend server started successfully"

# Start frontend server
echo "🎨 Starting frontend server on port 12000..."
cd frontend
npm install > /dev/null 2>&1
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
echo "⏳ Waiting for frontend to start..."
sleep 10

# Check if frontend is running
if ! curl -s http://localhost:12000 > /dev/null; then
    echo "❌ Frontend failed to start. Check frontend.log for details."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Frontend server started successfully"
echo ""
echo "🎉 PERN Stack Todo App is now running!"
echo ""
echo "📱 Frontend: https://work-1-sghwpnpgtepmlaez.prod-runtime.all-hands.dev"
echo "🔧 Backend API: https://work-2-sghwpnpgtepmlaez.prod-runtime.all-hands.dev/api"
echo ""
echo "📊 Quick API Test:"
echo "   curl https://work-2-sghwpnpgtepmlaez.prod-runtime.all-hands.dev/api/stats"
echo ""
echo "🛑 To stop the servers:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "📝 Logs:"
echo "   Backend: tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "Press Ctrl+C to stop all servers..."

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Keep script running
while true; do
    sleep 1
done