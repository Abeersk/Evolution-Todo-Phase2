#!/bin/bash

# Chat API End-to-End Test Script
# This script tests all chat functionality via API calls

BASE_URL="http://localhost:8001"
FRONTEND_URL="http://localhost:3000"

echo "=========================================="
echo "Chat API End-to-End Testing"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test result
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

# Step 1: Check if servers are running
echo "Step 1: Checking if servers are running..."
echo "-------------------------------------------"

# Check backend
curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/health" > /tmp/backend_status.txt 2>&1
BACKEND_STATUS=$(cat /tmp/backend_status.txt)

if [ "$BACKEND_STATUS" = "200" ] || [ "$BACKEND_STATUS" = "404" ]; then
    print_result 0 "Backend server is running on port 8001"
else
    print_result 1 "Backend server is NOT running on port 8001"
    echo "Please start backend: ./start-backend.bat"
    exit 1
fi

# Check frontend
curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" > /tmp/frontend_status.txt 2>&1
FRONTEND_STATUS=$(cat /tmp/frontend_status.txt)

if [ "$FRONTEND_STATUS" = "200" ] || [ "$FRONTEND_STATUS" = "404" ]; then
    print_result 0 "Frontend server is running on port 3000"
else
    print_result 1 "Frontend server is NOT running on port 3000"
    echo "Please start frontend: ./start-frontend.bat"
    exit 1
fi

echo ""

# Step 2: Test authentication (you'll need to provide a valid token)
echo "Step 2: Authentication Setup"
echo "-------------------------------------------"
echo -e "${YELLOW}NOTE: You need to login via browser first to get a JWT token${NC}"
echo "1. Go to http://localhost:3000"
echo "2. Login with your credentials"
echo "3. Open DevTools > Application > Local Storage"
echo "4. Copy the JWT token value"
echo "5. Export it: export JWT_TOKEN='your-token-here'"
echo ""

if [ -z "$JWT_TOKEN" ]; then
    echo -e "${YELLOW}⚠ WARNING: JWT_TOKEN not set. API tests will be skipped.${NC}"
    echo "To run API tests, set JWT_TOKEN environment variable."
    echo ""
    echo "For now, please test manually in the browser:"
    echo "1. Open http://localhost:3000"
    echo "2. Login"
    echo "3. Click 'Chat' in header"
    echo "4. Follow the test cases in specs/002-custom-chat-ui/testing-checklist.md"
    echo ""
    exit 0
fi

# Step 3: Test chat endpoint
echo "Step 3: Testing Chat API Endpoint"
echo "-------------------------------------------"

# Test 1: Send first message (Add task)
echo "Test 1: Add task via chat..."
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"message": "Add a task to buy groceries"}')

if echo "$RESPONSE" | grep -q "conversation_id"; then
    print_result 0 "Chat endpoint responds with conversation_id"
    CONVERSATION_ID=$(echo "$RESPONSE" | grep -o '"conversation_id":"[^"]*"' | cut -d'"' -f4)
    echo "   Conversation ID: $CONVERSATION_ID"
else
    print_result 1 "Chat endpoint did not return conversation_id"
    echo "   Response: $RESPONSE"
fi

echo ""

# Test 2: List tasks
echo "Test 2: List tasks via chat..."
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Show me all my tasks\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    print_result 0 "List tasks command processed"
else
    print_result 1 "List tasks command failed"
fi

echo ""

# Summary
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed. Please review the output above.${NC}"
    exit 1
fi
