# Quickstart Guide: Simple Todo List Application

**Feature**: Simple Todo List Application
**Date**: 2025-09-30

## Prerequisites

- Modern web browser (Chrome, Firefox, Safari, or Edge)
- No installation required
- No internet connection required (works offline)

## Getting Started

### Step 1: Open the Application

1. Navigate to the project directory
2. Open `src/index.html` in your web browser:
   - **macOS**: Right-click → Open With → Browser
   - **Windows**: Double-click or right-click → Open With → Browser
   - **Linux**: Right-click → Open With → Browser
   - **Command line**: `open src/index.html` (macOS) or `start src/index.html` (Windows)

**Expected result**: You should see a clean todo list interface with an input field and "Add" button.

---

### Step 2: Add Your First Task

1. Click on the input field at the top
2. Type a task description (e.g., "Buy groceries")
3. Press **Enter** or click the **Add** button

**Expected result**:
- The task appears in the list below
- The input field clears
- The task has a checkbox and delete button
- Task appears as incomplete (not crossed out)

---

### Step 3: Add Multiple Tasks

Add a few more tasks to populate your list:

1. "Write blog post"
2. "Call dentist"
3. "Read documentation"

**Expected result**: All tasks appear in the list in the order you added them.

---

### Step 4: Mark a Task as Complete

1. Click the **✓** (checkmark) button next to "Buy groceries"

**Expected result**:
- Task text gets crossed out (strikethrough)
- Task background or styling changes to indicate completion
- Checkbox becomes checked

---

### Step 5: Toggle Task Status

1. Click the **✓** button again on the same task

**Expected result**:
- Task returns to incomplete state
- Strikethrough removed
- Checkbox becomes unchecked

---

### Step 6: Delete a Task

1. Click the **×** (delete) button next to "Call dentist"

**Expected result**:
- Task immediately disappears from the list
- No confirmation dialog (immediate deletion)
- Other tasks remain unchanged

---

### Step 7: Test Persistence

1. Add at least 2 tasks
2. Mark one task as complete
3. Close the browser tab or window
4. Reopen `src/index.html`

**Expected result**:
- All your tasks are still there
- Completion status is preserved
- Task order is preserved

---

### Step 8: Test Input Validation

#### Empty Task Test
1. Click the input field
2. Press **Enter** without typing anything
3. Or type only spaces and press **Enter**

**Expected result**:
- No task is added
- Error message displayed (e.g., "Task cannot be empty")

#### Long Task Test
1. Type or paste a very long string (>500 characters)
2. Try to add it

**Expected result**:
- Task is rejected
- Error message displayed (e.g., "Task too long")

---

### Step 9: Test Storage Capacity

1. Open browser console (**F12** or **Cmd+Opt+I**)
2. Run this test script:

```javascript
// Add 100 tasks programmatically
for (let i = 1; i <= 100; i++) {
  addTask(`Task ${i}`)
}
```

**Expected result**:
- All 100 tasks appear
- Page remains responsive
- Scrolling works smoothly
- Tasks persist after refresh

---

### Step 10: Test Error Handling

#### Private Browsing Mode Test
1. Open the application in private/incognito mode
2. Try adding tasks

**Expected result**:
- Either tasks work normally (modern browsers support localStorage in private mode)
- Or a clear error message explains why persistence is unavailable

---

## Common Use Cases

### Daily Task Management

1. **Morning**: Open app, add tasks for the day
2. **Throughout day**: Mark tasks complete as you finish them
3. **Evening**: Review completed tasks, delete old ones
4. **Next day**: Yesterday's incomplete tasks still visible

### Quick Task Entry

1. Press **Ctrl/Cmd + L** (browser address bar)
2. Type path or bookmark
3. **Ctrl/Cmd + T** for new tab (if already open)
4. Start typing immediately (input focused on load)

### Bulk Task Management

Using browser console for power users:

```javascript
// Export tasks (backup)
const tasks = loadTasks()
console.log(JSON.stringify(tasks, null, 2))

// Import tasks (restore)
localStorage.setItem('todos', '[{"id":"...","text":"...","completed":false,"createdAt":1696089600000}]')
location.reload()

// Clear all tasks
localStorage.removeItem('todos')
location.reload()
```

---

## Troubleshooting

### Tasks Don't Persist

**Problem**: Tasks disappear after closing browser

**Solutions**:
1. Check if you're in private/incognito mode
2. Check browser settings for localStorage permissions
3. Ensure browser data isn't set to clear on close

### Can't Add Tasks

**Problem**: Add button doesn't work

**Solutions**:
1. Check browser console for JavaScript errors (F12)
2. Verify `app.js` loaded correctly
3. Try hard refresh (Ctrl+F5 or Cmd+Shift+R)

### Slow Performance

**Problem**: App becomes slow with many tasks

**Solutions**:
1. Delete old completed tasks
2. Keep task count under 1000 for best performance
3. Export tasks and archive old ones

---

## Success Criteria Validation

✅ **FR-001**: Can create new tasks with text descriptions
✅ **FR-002**: All tasks displayed in a list view
✅ **FR-003**: Can mark tasks as complete
✅ **FR-004**: Can delete tasks from the list
✅ **FR-005**: Tasks persist in local storage
✅ **FR-006**: Previously saved tasks restored on load
✅ **FR-007**: Empty tasks prevented (validation)
✅ **FR-008**: Visual distinction between complete/incomplete
✅ **FR-009**: Storage errors handled gracefully
✅ **FR-010**: Supports 1000+ tasks

All functional requirements validated! ✓