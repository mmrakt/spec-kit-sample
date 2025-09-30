# Research: Simple Todo List Application

**Feature**: Simple Todo List Application
**Date**: 2025-09-30

## Research Questions & Findings

### 1. LocalStorage API Best Practices

**Research Question**: How should we persist todo tasks in the browser?

**Decision**: Use `localStorage` API with JSON serialization

**Rationale**:
- Native browser API, no dependencies needed
- Synchronous API simplifies code flow
- ~5-10MB storage capacity (sufficient for thousands of tasks)
- Persists across browser sessions
- Simple key-value storage model

**Implementation Approach**:
```javascript
// Save
localStorage.setItem('todos', JSON.stringify(tasksArray))

// Load
const tasks = JSON.parse(localStorage.getItem('todos') || '[]')
```

**Alternatives Considered**:
- **IndexedDB**: More powerful but overly complex for simple array storage
- **SessionStorage**: Doesn't persist across browser sessions
- **Cookies**: Size-limited (4KB), sent with every request (inefficient)
- **Backend API**: Adds unnecessary complexity and requires server

### 2. Task Data Structure

**Research Question**: What's the optimal data structure for storing tasks?

**Decision**: Array of task objects with UUID-based IDs

**Data Structure**:
```javascript
{
  id: "uuid-string",           // Unique identifier
  text: "Task description",     // User input
  completed: false,             // Boolean status
  createdAt: 1696089600000     // Timestamp for ordering
}
```

**Rationale**:
- Array provides natural ordering (insertion order)
- UUID prevents ID collisions
- Timestamp enables "sort by date" feature if needed later
- Simple structure maps directly to UI needs
- Easy to serialize/deserialize with JSON

**Alternatives Considered**:
- **Map/Set**: Not JSON-serializable without conversion
- **Integer IDs**: Risk of collision after deletion/recreation
- **Object with ID keys**: Loses insertion order in older browsers

### 3. DOM Manipulation Approach

**Research Question**: Should we use a framework or vanilla JavaScript?

**Decision**: Vanilla JavaScript with template literals

**Rationale**:
- Zero dependencies = instant load time
- Total app size < 10KB
- Modern browser template literals provide clean syntax
- Direct DOM manipulation is fast for small lists
- No build step required

**Implementation Pattern**:
```javascript
function renderTasks(tasks) {
  const html = tasks.map(task => `
    <div class="task ${task.completed ? 'completed' : ''}">
      <span>${task.text}</span>
      <button onclick="toggleTask('${task.id}')">✓</button>
      <button onclick="deleteTask('${task.id}')">×</button>
    </div>
  `).join('')
  document.getElementById('task-list').innerHTML = html
}
```

**Alternatives Considered**:
- **React**: 45KB min+gzip overhead, requires build tools
- **Vue**: Lighter than React but still ~20KB, unnecessary for this scope
- **Lit**: Web components add complexity
- **jQuery**: Outdated, unnecessary in modern browsers

### 4. Error Handling for Storage

**Research Question**: How should we handle localStorage failures?

**Decision**: Try-catch with user-friendly error messages

**Error Scenarios**:
1. **Storage full**: Show "Storage full" message, keep working in-memory
2. **Private browsing**: localStorage may be disabled, show warning
3. **Security errors**: Cross-origin issues, show error message

**Implementation**:
```javascript
function saveTasks(tasks) {
  try {
    localStorage.setItem('todos', JSON.stringify(tasks))
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('Storage full. Please delete some tasks.')
    } else {
      alert('Cannot save tasks. Check browser settings.')
    }
  }
}
```

**Alternatives Considered**:
- **Silent failure**: Poor UX, user loses data without knowing
- **IndexedDB fallback**: Too complex for this simple app
- **Disable app**: Too harsh, in-memory operation still useful

### 5. Task ID Generation

**Research Question**: How to generate unique task IDs?

**Decision**: Use `crypto.randomUUID()` for client-side UUID generation

**Rationale**:
- Native browser API (supported in all modern browsers)
- Guaranteed uniqueness without server
- No external library needed
- Standard UUID format

**Fallback for Older Browsers**:
```javascript
function generateId() {
  return crypto.randomUUID?.() ||
         `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
```

**Alternatives Considered**:
- **Timestamp only**: Risk of collision if user adds tasks quickly
- **UUID library**: Unnecessary dependency
- **Sequential integers**: Complicated by deletions

### 6. Input Validation

**Research Question**: What validation rules for task input?

**Decision**:
- Minimum 1 character (after trim)
- Maximum 500 characters
- No HTML tags allowed (XSS prevention)

**Rationale**:
- Prevents empty tasks (FR-007 requirement)
- 500 chars = ~100 words, sufficient for task descriptions
- HTML sanitization prevents injection attacks
- Clear user feedback on validation failures

**Implementation**:
```javascript
function validateTaskText(text) {
  const trimmed = text.trim()
  if (trimmed.length === 0) return { valid: false, error: 'Task cannot be empty' }
  if (trimmed.length > 500) return { valid: false, error: 'Task too long (max 500 chars)' }
  return { valid: true, value: trimmed }
}
```

## Research Summary

All technical decisions support the core requirements:
- ✅ Add tasks (with validation)
- ✅ Mark complete (toggle boolean)
- ✅ Delete tasks (remove from array)
- ✅ Persist in localStorage (with error handling)
- ✅ Zero dependencies
- ✅ Works offline
- ✅ < 50KB total size

No blocking issues identified. Ready for Phase 1 design.