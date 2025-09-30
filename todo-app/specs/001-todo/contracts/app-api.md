# API Contracts: Simple Todo List Application

**Feature**: Simple Todo List Application
**Date**: 2025-09-30

## Overview

This document defines the JavaScript API contracts for the Todo List application. Since this is a client-side only application, the "API" consists of JavaScript functions that manipulate the application state.

## Core Functions

### `addTask(text: string): void`

**Description**: Creates a new task and adds it to the task list.

**Parameters**:
- `text` (string): The task description

**Behavior**:
- Validates input (1-500 characters after trim)
- Generates unique UUID for task ID
- Sets `completed` to false
- Sets `createdAt` to current timestamp
- Adds task to state array
- Saves to localStorage
- Renders updated UI

**Errors**:
- Throws error if text is empty after trimming
- Throws error if text exceeds 500 characters
- Shows alert if localStorage fails

**Example**:
```javascript
addTask('Buy groceries')
// Creates: { id: '...', text: 'Buy groceries', completed: false, createdAt: 1696089600000 }
```

---

### `toggleTask(id: string): void`

**Description**: Toggles the completion status of a task.

**Parameters**:
- `id` (string): The unique task identifier

**Behavior**:
- Finds task by ID
- Flips `completed` boolean (false → true, true → false)
- Saves to localStorage
- Renders updated UI

**Errors**:
- Silent if task ID not found (idempotent)
- Shows alert if localStorage fails

**Example**:
```javascript
toggleTask('f47ac10b-58cc-4372-a567-0e02b2c3d479')
// Changes task from incomplete to complete or vice versa
```

---

### `deleteTask(id: string): void`

**Description**: Permanently removes a task from the list.

**Parameters**:
- `id` (string): The unique task identifier

**Behavior**:
- Filters task out of array
- Saves updated array to localStorage
- Renders updated UI

**Errors**:
- Silent if task ID not found (idempotent)
- Shows alert if localStorage fails

**Example**:
```javascript
deleteTask('f47ac10b-58cc-4372-a567-0e02b2c3d479')
// Removes task from list permanently
```

---

### `loadTasks(): Task[]`

**Description**: Loads tasks from localStorage.

**Parameters**: None

**Returns**: Array of Task objects

**Behavior**:
- Reads from localStorage key `"todos"`
- Parses JSON string
- Returns empty array if no data or parse error
- Filters out invalid tasks (missing required fields)

**Errors**:
- Returns empty array on JSON parse error
- Returns empty array if localStorage unavailable

**Example**:
```javascript
const tasks = loadTasks()
// Returns: [{ id: '...', text: '...', completed: false, createdAt: 1696089600000 }, ...]
```

---

### `saveTasks(tasks: Task[]): void`

**Description**: Saves tasks array to localStorage.

**Parameters**:
- `tasks` (Task[]): Array of task objects

**Behavior**:
- Stringifies tasks array to JSON
- Writes to localStorage key `"todos"`
- Shows error alert if save fails

**Errors**:
- Throws QuotaExceededError if storage full
- Throws SecurityError if localStorage disabled

**Example**:
```javascript
saveTasks([
  { id: '...', text: 'Buy groceries', completed: false, createdAt: 1696089600000 }
])
```

---

### `renderTasks(): void`

**Description**: Renders the current task list to the DOM.

**Parameters**: None

**Behavior**:
- Loads tasks from state
- Generates HTML for each task
- Updates DOM element with ID `task-list`
- Applies completed styling to finished tasks
- Attaches event listeners to buttons

**Errors**: None (defensive rendering)

**Example**:
```javascript
renderTasks()
// Updates UI with current task list
```

---

### `init(): void`

**Description**: Initializes the application on page load.

**Parameters**: None

**Behavior**:
- Loads tasks from localStorage
- Renders initial task list
- Attaches event listeners to input form
- Sets up keyboard shortcuts (Enter to submit)

**Errors**: Logs errors to console, continues execution

**Example**:
```javascript
document.addEventListener('DOMContentLoaded', init)
```

---

## Data Types

### Task

```typescript
interface Task {
  id: string           // UUID string
  text: string         // 1-500 characters
  completed: boolean   // true or false
  createdAt: number    // Unix timestamp in milliseconds
}
```

## Error Handling Strategy

1. **Validation errors**: Thrown immediately, caught by UI layer, shown to user
2. **Storage errors**: Try-catch with user-friendly alerts
3. **Data corruption**: Defensive programming, filter/default values
4. **Missing tasks**: Silent (idempotent operations)

## Testing Approach

Manual testing via browser console:

```javascript
// Test add
addTask('Test task')

// Test toggle
const tasks = loadTasks()
toggleTask(tasks[0].id)

// Test delete
deleteTask(tasks[0].id)

// Test persistence
location.reload()
console.log(loadTasks())  // Should contain previously added tasks
```