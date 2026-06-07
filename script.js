const STORAGE_KEY = 'fresh-blue-todos';

const todoForm = document.querySelector('#todo-form');
const todoInput = document.querySelector('#todo-input');
const prioritySelect = document.querySelector('#priority-select');
const todoList = document.querySelector('#todo-list');
const activeCount = document.querySelector('#active-count');
const completedCount = document.querySelector('#completed-count');
const emptyState = document.querySelector('#empty-state');
const clearCompletedButton = document.querySelector('#clear-completed');
const clearAllButton = document.querySelector('#clear-all');

const priorityLabels = {
  high: '高优先级',
  medium: '中优先级',
  low: '低优先级',
};

let todos = loadTodos();

function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return savedTodos.map((todo) => ({
      priority: 'medium',
      ...todo,
    }));
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodo(text, priority) {
  return {
    id: crypto.randomUUID(),
    text,
    priority,
    completed: false,
  };
}

function updateStats() {
  const completedTotal = todos.filter((todo) => todo.completed).length;
  completedCount.textContent = completedTotal;
  activeCount.textContent = todos.length - completedTotal;
  emptyState.classList.toggle('visible', todos.length === 0);
  clearCompletedButton.disabled = completedTotal === 0;
  clearAllButton.disabled = todos.length === 0;
}

function renderTodos() {
  todoList.innerHTML = '';

  todos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = `todo-item priority-${todo.priority}${todo.completed ? ' completed' : ''}`;
    item.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `标记任务“${todo.text}”为${todo.completed ? '未完成' : '完成'}`);

    const content = document.createElement('div');
    content.className = 'todo-content';

    const badge = document.createElement('span');
    badge.className = `priority-badge priority-${todo.priority}`;
    badge.textContent = priorityLabels[todo.priority];

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    content.append(badge, text);

    const editButton = document.createElement('button');
    editButton.className = 'edit-btn';
    editButton.type = 'button';
    editButton.textContent = '编辑';
    editButton.setAttribute('aria-label', `编辑任务“${todo.text}”`);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.type = 'button';
    deleteButton.textContent = '删除';
    deleteButton.setAttribute('aria-label', `删除任务“${todo.text}”`);

    item.append(checkbox, content, editButton, deleteButton);
    todoList.append(item);
  });

  updateStats();
}

function addTodo(text, priority) {
  todos.unshift(createTodo(text, priority));
  saveTodos();
  renderTodos();
}

function editTodo(id) {
  const todo = todos.find((currentTodo) => currentTodo.id === id);
  if (!todo) {
    return;
  }

  const newText = prompt('编辑任务内容：', todo.text)?.trim();
  if (!newText) {
    return;
  }

  todos = todos.map((currentTodo) => (
    currentTodo.id === id ? { ...currentTodo, text: newText } : currentTodo
  ));
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map((todo) => (
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  ));
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

function clearCompletedTodos() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
}

function clearAllTodos() {
  if (!confirm('确定要清空所有任务吗？这个操作不能撤销。')) {
    return;
  }

  todos = [];
  saveTodos();
  renderTodos();
}

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) {
    return;
  }

  addTodo(text, prioritySelect.value);
  todoInput.value = '';
  prioritySelect.value = 'medium';
  todoInput.focus();
});

todoList.addEventListener('click', (event) => {
  const item = event.target.closest('.todo-item');
  if (!item) {
    return;
  }

  if (event.target.matches('input[type="checkbox"]')) {
    toggleTodo(item.dataset.id);
  }

  if (event.target.matches('.delete-btn')) {
    deleteTodo(item.dataset.id);
  }

  if (event.target.matches('.edit-btn')) {
    editTodo(item.dataset.id);
  }
});

clearCompletedButton.addEventListener('click', clearCompletedTodos);
clearAllButton.addEventListener('click', clearAllTodos);

renderTodos();
