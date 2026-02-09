# End-to-End Testing Guide: Custom Chat UI

## Prerequisites Checklist

- [ ] Backend server running on http://localhost:8001
- [ ] Frontend server running on http://localhost:3000
- [ ] User account created (if not, go to http://localhost:3000/auth/signup)
- [ ] Browser: Chrome/Edge with DevTools ready

---

## Test Execution Plan

### Phase 1: Server Verification (2 minutes)

**Step 1.1: Check Backend**
```bash
curl http://localhost:8001/docs
```
Expected: Should return HTML (API documentation page)

**Step 1.2: Check Frontend**
```bash
curl http://localhost:3000
```
Expected: Should return HTML (Next.js page)

---

### Phase 2: Authentication & Navigation (3 minutes)

**Step 2.1: Login**
1. Open browser: http://localhost:3000
2. Click "Sign In" (or navigate to /auth/signin)
3. Enter credentials and login
4. Expected: Redirect to dashboard or home page

**Step 2.2: Navigate to Chat**
1. Look for "Chat" link in header navigation
2. Click "Chat" link
3. Expected: Navigate to /chat
4. Expected: See welcome message with example commands

**Screenshot**: Take screenshot of chat page with welcome message

---

### Phase 3: Basic Chat Functionality (10 minutes)

**Test 3.1: Add First Task**
1. Type in chat input: "Add a task to buy groceries"
2. Click Send button
3. **Expected Results:**
   - User message appears immediately (blue bubble, right-aligned)
   - Loading indicator shows (three bouncing dots)
   - AI response appears (gray bubble, left-aligned)
   - Response confirms task was created
   - Both messages show timestamps

**Verification:**
- Open DevTools > Application > Local Storage
- Check for `chat_conversation_id` key (should have UUID value)
- Check for `chat_messages` key (should have array with 2 messages)

**Screenshot**: Take screenshot showing the conversation

---

**Test 3.2: List Tasks**
1. Type: "Show me all my tasks"
2. Click Send
3. **Expected Results:**
   - AI response lists all tasks
   - Should include "buy groceries" task
   - Response shows task details (ID, title, status)

**Screenshot**: Take screenshot of task list response

---

**Test 3.3: Add Second Task**
1. Type: "Add a task to call mom"
2. Click Send
3. **Expected Results:**
   - AI confirms second task created
   - Response includes new task ID

---

**Test 3.4: Complete Task**
1. Type: "Mark task 1 as complete"
2. Click Send
3. **Expected Results:**
   - AI confirms task marked as complete
   - Response indicates success

**Verification via API:**
```bash
# Get JWT token from localStorage first
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:8001/api/v1/tasks
```
Expected: Task 1 should have `completed: true`

---

**Test 3.5: Update Task**
1. Type: "Change task 2 to 'Call mom tonight'"
2. Click Send
3. **Expected Results:**
   - AI confirms task updated
   - Response shows new title

---

**Test 3.6: Delete Task**
1. Type: "Delete task 1"
2. Click Send
3. **Expected Results:**
   - AI confirms task deleted
   - Response indicates success

---

**Test 3.7: List Tasks Again**
1. Type: "What tasks do I have?"
2. Click Send
3. **Expected Results:**
   - AI lists remaining tasks
   - Task 1 should NOT appear (was deleted)
   - Task 2 should appear with updated title

**Screenshot**: Take screenshot showing only remaining tasks

---

### Phase 4: Conversation Persistence (3 minutes)

**Test 4.1: Page Refresh**
1. Note the current conversation_id from localStorage
2. Press F5 to refresh the page
3. **Expected Results:**
   - All messages reload from localStorage
   - Conversation history is preserved
   - Same conversation_id is used

**Test 4.2: Continue Conversation**
1. Type: "Add a task to read a book"
2. Click Send
3. **Expected Results:**
   - Message uses same conversation_id
   - AI has context from previous messages
   - New message appends to existing conversation

**Verification:**
- Check localStorage `chat_messages` - should have all messages
- Check localStorage `chat_conversation_id` - should be unchanged

---

### Phase 5: Error Handling (5 minutes)

**Test 5.1: Network Error**
1. Open DevTools > Network tab
2. Set throttling to "Offline"
3. Type: "Add a task to test error"
4. Click Send
5. **Expected Results:**
   - Error banner appears: "Unable to connect. Please check your internet connection."
   - Retry button is visible
   - User message is removed from chat
6. Set throttling back to "No throttling"
7. Click Retry button
8. **Expected Results:**
   - Message is re-sent successfully
   - AI response appears

**Screenshot**: Take screenshot of error banner

---

**Test 5.2: Authentication Error**
1. Open DevTools > Application > Local Storage
2. Delete or corrupt the JWT token
3. Type: "Add a task"
4. Click Send
5. **Expected Results:**
   - Redirect to /auth/signin
   - localStorage is cleared

---

**Test 5.3: Server Error (Optional)**
1. Stop the backend server
2. Type: "Add a task"
3. Click Send
4. **Expected Results:**
   - Error banner appears
   - Retry button visible
5. Restart backend server
6. Click Retry
7. **Expected Results:**
   - Message sent successfully

---

### Phase 6: UI/UX Features (5 minutes)

**Test 6.1: Input Validation**
1. Try to send empty message (only spaces)
   - Expected: Send button is disabled
2. Type 2000 characters
   - Expected: Character counter shows "2000/2000"
3. Try to type more than 2000 characters
   - Expected: Input is limited to 2000 chars

---

**Test 6.2: Keyboard Shortcuts**
1. Type a message
2. Press Enter (without Shift)
   - Expected: Message is sent
3. Type a message
4. Press Shift+Enter
   - Expected: New line is added (message NOT sent)

---

**Test 6.3: Auto-scroll**
1. Send 10+ messages to fill the chat area
   - Expected: Chat auto-scrolls to bottom after each message
2. Scroll up to view older messages
3. Send a new message
   - Expected: Scroll position is preserved (doesn't jump to bottom)
4. Manually scroll to bottom
5. Send another message
   - Expected: Auto-scroll resumes

---

**Test 6.4: New Conversation**
1. Click "New Conversation" button in header
2. **Expected Results:**
   - All messages are cleared
   - Welcome message appears
   - localStorage conversation_id and messages are cleared
3. Send a new message
   - Expected: New conversation_id is generated

---

**Test 6.5: Responsive Design**
1. Resize browser to 320px width (mobile)
   - Expected: Layout is usable, messages are max 95% width
2. Resize to 768px (tablet)
   - Expected: Messages are max 85% width
3. Resize to 1440px (desktop)
   - Expected: Messages are max 80% width, content is centered

---

### Phase 7: Browser Console Checks (Throughout Testing)

**Monitor for:**
- ✅ No JavaScript errors
- ✅ API calls succeed (200 status)
- ✅ No CORS errors
- ✅ JWT token present in Authorization headers
- ✅ No React warnings

---

## Test Results Summary

### Checklist

- [ ] Backend server running
- [ ] Frontend server running
- [ ] Login successful
- [ ] Chat navigation works
- [ ] Add task works
- [ ] List tasks works
- [ ] Complete task works
- [ ] Update task works
- [ ] Delete task works
- [ ] Conversation persistence works
- [ ] Network error handling works
- [ ] Auth error handling works
- [ ] Input validation works
- [ ] Keyboard shortcuts work
- [ ] Auto-scroll works
- [ ] New conversation works
- [ ] Responsive design works
- [ ] No console errors

---

## Issues Found

Document any issues here:

1. Issue: _______________
   Severity: [ ] Critical [ ] High [ ] Medium [ ] Low
   Steps to reproduce: _______________
   Expected: _______________
   Actual: _______________

---

## Screenshots

Attach screenshots for:
1. Welcome message
2. First task added
3. Task list response
4. Error banner
5. Conversation after refresh
6. Mobile view (320px)

---

## Sign-off

**Tester**: _______________
**Date**: _______________
**Overall Status**: [ ] PASS [ ] FAIL [ ] PASS WITH ISSUES

**Notes**:
