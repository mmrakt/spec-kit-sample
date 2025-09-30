# Data Model: Simple Todo List Application

**Feature**: Simple Todo List Application
**Date**: 2025-09-30

## Entities

### Task

Represents a single todo item in the user's list.

**Fields**:
- `id` (string, required): Unique identifier generated with `crypto.randomUUID()`
- `text` (string, required): Task description provided by user (1-500 characters)
- `completed` (boolean, required): Task completion status (default: false)
- `createdAt` (number, required): Unix timestamp of task creation

**Validation Rules**:
- `text` must be 1-500 characters after trimming whitespace
- `completed` must be boolean (true/false)
- `id` must be unique across all tasks
- `createdAt` must be valid timestamp

**Example**:
```javascript
{
  id: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  text: "Buy groceries",
  completed: false,
  createdAt: 1696089600000
}
```

### TaskList (Application State)

Represents the collection of all tasks managed by the application.

**Structure**:
```javascript
{
  tasks: Task[]  // Array of Task objects
}
```

**Storage**:
- Persisted in `localStorage` under key `"todos"`
- Serialized as JSON array
- Loaded on application start
- Saved after every mutation (add, toggle, delete)

## State Transitions

### Task Lifecycle

```
[New Task Input]
      ↓
   (validate)
      ↓
[Create Task] → incomplete (completed: false)
      ↓
   (toggle)
      ↓
   complete (completed: true)
      ↓
   (toggle)
      ↓
   incomplete (completed: false)
      ↓
   (delete)
      ↓
   [Removed]
```

### State Transitions

1. **Create Task**:
   - Input: text string
   - Validation: 1-500 characters
   - Action: Generate ID, set completed=false, set timestamp
   - Result: New task added to tasks array

2. **Toggle Complete**:
   - Input: task ID
   - Action: Flip completed boolean
   - Result: Task status updated in array

3. **Delete Task**:
   - Input: task ID
   - Action: Remove from array
   - Result: Task permanently deleted

## Storage Schema

### LocalStorage Key-Value

**Key**: `"todos"`

**Value**: JSON stringified array of Task objects

**Example**:
```json
[
  {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "text": "Buy groceries",
    "completed": false,
    "createdAt": 1696089600000
  },
  {
    "id": "a82bc94d-12ef-4678-9abc-def123456789",
    "text": "Write blog post",
    "completed": true,
    "createdAt": 1696093200000
  }
]
```

## Data Operations

### Load Tasks
```javascript
function loadTasks(): Task[] {
  const json = localStorage.getItem('todos')
  return json ? JSON.parse(json) : []
}
```

### Save Tasks
```javascript
function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem('todos', JSON.stringify(tasks))
  } catch (error) {
    // Handle quota exceeded or other errors
  }
}
```

### Add Task
```javascript
function addTask(text: string): void {
  const task = {
    id: crypto.randomUUID(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now()
  }
  const tasks = loadTasks()
  tasks.push(task)
  saveTasks(tasks)
}
```

### Toggle Task
```javascript
function toggleTask(id: string): void {
  const tasks = loadTasks()
  const task = tasks.find(t => t.id === id)
  if (task) {
    task.completed = !task.completed
    saveTasks(tasks)
  }
}
```

### Delete Task
```javascript
function deleteTask(id: string): void {
  const tasks = loadTasks()
  const filtered = tasks.filter(t => t.id !== id)
  saveTasks(filtered)
}
```

## Constraints & Limits

- **Maximum tasks**: ~1000 (limited by practical UI considerations, not storage)
- **Storage capacity**: ~5-10MB (localStorage limit), sufficient for >10,000 tasks
- **Text length**: 500 characters per task
- **ID uniqueness**: Guaranteed by UUID standard
- **Persistence**: Permanent until user clears browser data

## Error Handling

### Storage Errors
- **QuotaExceededError**: Notify user, continue with in-memory state
- **SecurityError**: Notify user about private browsing limitations
- **Other errors**: Log to console, show generic error message

### Data Corruption
- **Invalid JSON**: Reset to empty array
- **Missing fields**: Filter out invalid tasks on load
- **Type mismatches**: Use default values (e.g., false for missing completed)