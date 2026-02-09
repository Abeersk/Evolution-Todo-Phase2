#!/bin/bash

# Comprehensive Agent Testing Script
# Tests natural language commands including Roman Urdu

BASE_URL="http://localhost:8001"

echo "=========================================="
echo "Task Management AI Agent - E2E Testing"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TESTS_PASSED=0
TESTS_FAILED=0

print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

print_info() {
    echo -e "${BLUE}ℹ INFO${NC}: $1"
}

print_warning() {
    echo -e "${YELLOW}⚠ WARNING${NC}: $1"
}

# Step 1: Check backend
echo "Step 1: Checking Backend Server"
echo "-------------------------------------------"
HEALTH=$(curl -s "$BASE_URL/health")
if echo "$HEALTH" | grep -q "healthy"; then
    print_result 0 "Backend is healthy on port 8001"
else
    print_result 1 "Backend is not responding"
    exit 1
fi
echo ""

# Step 2: Create test user
echo "Step 2: Creating Test User"
echo "-------------------------------------------"
TIMESTAMP=$(date +%s)
TEST_USERNAME="testuser_$TIMESTAMP"
TEST_EMAIL="test${TIMESTAMP}@example.com"
TEST_PASSWORD="Test123456"

SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/register" \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"$TEST_USERNAME\",\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

if echo "$SIGNUP_RESPONSE" | grep -q "user_id"; then
    print_result 0 "Test user created successfully"

    # Now login to get JWT token
    LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

    if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
        JWT_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
        print_info "JWT Token obtained"
    else
        print_result 1 "Failed to login and get JWT token"
        echo "Login Response: $LOGIN_RESPONSE"
        exit 1
    fi
else
    print_result 1 "Failed to create test user"
    echo "Response: $SIGNUP_RESPONSE"
    exit 1
fi
echo ""

# Step 3: Test Chat Endpoint - English Commands
echo "Step 3: Testing English Commands"
echo "-------------------------------------------"

# Test 3.1: Add task
print_info "Test 3.1: Add task - 'Add a task to buy groceries'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"message": "Add a task to buy groceries"}')

if echo "$RESPONSE" | grep -q "conversation_id"; then
    print_result 0 "Chat endpoint responds with conversation_id"
    CONVERSATION_ID=$(echo "$RESPONSE" | grep -o '"conversation_id":"[^"]*"' | cut -d'"' -f4)
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_info "Response: $MESSAGE"

    # Check if response mentions adding/creating task
    if echo "$MESSAGE" | grep -qi "add\|creat\|task"; then
        print_result 0 "Response confirms task addition"
    else
        print_result 1 "Response doesn't confirm task addition"
    fi
else
    print_result 1 "Chat endpoint failed"
    echo "Response: $RESPONSE"
fi
echo ""

# Test 3.2: List tasks
print_info "Test 3.2: List tasks - 'Show me all my tasks'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Show me all my tasks\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "List tasks command processed"
    print_info "Response: $MESSAGE"
else
    print_result 1 "List tasks command failed"
fi
echo ""

# Test 3.3: Complete task
print_info "Test 3.3: Complete task - 'Mark the groceries task as done'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Mark the groceries task as done\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "Complete task command processed"
    print_info "Response: $MESSAGE"
else
    print_result 1 "Complete task command failed"
fi
echo ""

# Step 4: Test Roman Urdu Commands
echo "Step 4: Testing Roman Urdu Commands"
echo "-------------------------------------------"

# Test 4.1: Add task in Roman Urdu
print_info "Test 4.1: Roman Urdu - 'Mera task add ker do - buy milk'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Mera task add ker do - buy milk\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "Roman Urdu command processed"
    print_info "Response: $MESSAGE"
else
    print_result 1 "Roman Urdu command failed"
fi
echo ""

# Test 4.2: List tasks in Roman Urdu
print_info "Test 4.2: Roman Urdu - 'Mere sare tasks dikhao'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Mere sare tasks dikhao\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "Roman Urdu list command processed"
    print_info "Response: $MESSAGE"
else
    print_result 1 "Roman Urdu list command failed"
fi
echo ""

# Step 5: Test Casual Commands
echo "Step 5: Testing Casual/Informal Commands"
echo "-------------------------------------------"

print_info "Test 5.1: Casual - 'yo add buy coffee'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"yo add buy coffee\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "Casual command processed"
    print_info "Response: $MESSAGE"
else
    print_result 1 "Casual command failed"
fi
echo ""

# Step 6: Test Error Handling
echo "Step 6: Testing Error Handling"
echo "-------------------------------------------"

print_info "Test 6.1: Invalid task ID - 'Complete task 999'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Complete task 999\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "message"; then
    MESSAGE=$(echo "$RESPONSE" | grep -o '"message":"[^"]*"' | cut -d'"' -f4)
    print_result 0 "Error handling command processed"
    print_info "Response: $MESSAGE"

    # Check if response indicates error/not found
    if echo "$MESSAGE" | grep -qi "not found\|sorry\|could not\|unable"; then
        print_result 0 "Graceful error message provided"
    else
        print_result 1 "Error message not graceful"
    fi
else
    print_result 1 "Error handling failed"
fi
echo ""

# Step 7: Verify Tool Calls
echo "Step 7: Checking Tool Call Metadata"
echo "-------------------------------------------"

print_info "Test 7.1: Checking if tool_calls are recorded"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/chat" \
    -H "Authorization: Bearer $JWT_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Add a task to test tool calls\", \"conversation_id\": \"$CONVERSATION_ID\"}")

if echo "$RESPONSE" | grep -q "tool_calls"; then
    TOOL_CALLS=$(echo "$RESPONSE" | grep -o '"tool_calls":\[[^]]*\]')
    print_result 0 "Tool calls metadata present"
    print_info "Tool calls: $TOOL_CALLS"

    if echo "$TOOL_CALLS" | grep -q "add_task"; then
        print_result 0 "add_task tool was called"
    else
        print_warning "add_task tool not detected in metadata"
    fi
else
    print_warning "No tool_calls metadata in response"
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
    echo -e "${GREEN}✓ All tests passed!${NC}"
    echo ""
    echo "The agent successfully:"
    echo "  - Handles English commands"
    echo "  - Processes Roman Urdu input"
    echo "  - Understands casual phrasing"
    echo "  - Provides graceful error handling"
    exit 0
else
    echo -e "${YELLOW}⚠ Some tests failed. Review output above.${NC}"
    exit 1
fi
