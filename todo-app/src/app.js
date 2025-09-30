// Simple Todo List Application
// Storage key for localStorage
const STORAGE_KEY = 'todos';

// Generate unique ID
function generateId() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for older browsers
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Validate task text
function validateTaskText(text) {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: 'タスクを入力してください' };
    }
    if (trimmed.length > 500) {
        return { valid: false, error: 'タスクが長すぎます（最大500文字）' };
    }
    return { valid: true, value: trimmed };
}

// Load tasks from localStorage
function loadTasks() {
    try {
        const json = localStorage.getItem(STORAGE_KEY);
        if (!json) return [];

        const tasks = JSON.parse(json);

        // Filter out invalid tasks
        return tasks.filter(task =>
            task.id &&
            typeof task.text === 'string' &&
            typeof task.completed === 'boolean' &&
            typeof task.createdAt === 'number'
        );
    } catch (error) {
        console.error('Failed to load tasks:', error);
        return [];
    }
}

// Save tasks to localStorage
function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Failed to save tasks:', error);
        if (error.name === 'QuotaExceededError') {
            showError('ストレージが満杯です。いくつかのタスクを削除してください。');
        } else {
            showError('タスクを保存できませんでした。ブラウザの設定を確認してください。');
        }
    }
}

// Add new task
function addTask(text) {
    const validation = validateTaskText(text);
    if (!validation.valid) {
        showError(validation.error);
        return;
    }

    const task = {
        id: generateId(),
        text: validation.value,
        completed: false,
        createdAt: Date.now()
    };

    const tasks = loadTasks();
    tasks.push(task);
    saveTasks(tasks);
    renderTasks();

    // Clear input and error
    document.getElementById('task-input').value = '';
    showError('');
}

// Toggle task completion status
function toggleTask(id) {
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        renderTasks();
    }
}

// Delete task
function deleteTask(id) {
    const tasks = loadTasks();
    const filtered = tasks.filter(t => t.id !== id);
    saveTasks(filtered);
    renderTasks();
}

// Show error message
function showError(message) {
    const errorElement = document.getElementById('error-message');
    errorElement.textContent = message;
}

// Update statistics
function updateStats() {
    const tasks = loadTasks();
    const completedCount = tasks.filter(t => t.completed).length;

    document.getElementById('total-tasks').textContent = tasks.length;
    document.getElementById('completed-tasks').textContent = completedCount;
}

// Render tasks to DOM
function renderTasks() {
    const tasks = loadTasks();
    const taskList = document.getElementById('task-list');

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <p>タスクがありません。<br>上のフォームから新しいタスクを追加してください。</p>
            </div>
        `;
        updateStats();
        return;
    }

    const html = tasks.map(task => `
        <div class="task ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <input
                type="checkbox"
                class="task-checkbox"
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask('${task.id}')"
            >
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button
                    class="btn-complete"
                    onclick="toggleTask('${task.id}')"
                    title="${task.completed ? '未完了に戻す' : '完了にする'}"
                >
                    ${task.completed ? '戻す' : '完了'}
                </button>
                <button
                    class="btn-delete"
                    onclick="deleteTask('${task.id}')"
                    title="削除"
                >
                    削除
                </button>
            </div>
        </div>
    `).join('');

    taskList.innerHTML = html;
    updateStats();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize application
function init() {
    // Render initial tasks
    renderTasks();

    // Setup form submission
    const form = document.getElementById('add-task-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('task-input');
        addTask(input.value);
    });

    // Focus input on load
    document.getElementById('task-input').focus();

    // Clear error on input
    document.getElementById('task-input').addEventListener('input', () => {
        showError('');
    });
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}