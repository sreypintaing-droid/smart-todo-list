// Change this URL to your deployed API URL before publishing the frontend.
const API_BASE_URL = 'http://localhost:5000/api';
const taskList = document.getElementById('taskList');
const taskForm = document.getElementById('taskForm');
const searchInput = document.getElementById('searchInput');
const editDialog = document.getElementById('editDialog');
let currentFilter = 'all';
let searchTimer;

document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en', { weekday:'short', month:'short', day:'numeric' }).format(new Date());

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `Request failed (${response.status})`);
  return result;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

async function loadTasks() {
  taskList.innerHTML = '<div class="loading">Loading your tasks...</div>';
  const params = new URLSearchParams();
  if (currentFilter !== 'all') params.set('status', currentFilter);
  const search = searchInput.value.trim();
  if (search) params.set('search', search);
  try {
    const result = await apiRequest(`/tasks?${params.toString()}`);
    renderTasks(result.data);
    // Load all tasks separately for accurate dashboard counts.
    const all = await apiRequest('/tasks');
    const completed = all.data.filter(task => task.completed).length;
    document.getElementById('totalCount').textContent = all.count;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('pendingCount').textContent = all.count - completed;
    document.getElementById('footerCount').textContent = `${result.count} ${result.count === 1 ? 'task' : 'tasks'}`;
  } catch (error) {
    taskList.innerHTML = `<div class="empty-state"><strong>Could not load tasks</strong>${escapeHTML(error.message)}<br>Check that your backend is running and MongoDB is connected.</div>`;
  }
}

function renderTasks(tasks) {
  if (!tasks.length) {
    taskList.innerHTML = '<div class="empty-state"><strong>No tasks found</strong>Add a task above to get started.</div>';
    return;
  }
  taskList.innerHTML = tasks.map(task => `
    <article class="task-item ${task.completed ? 'is-complete' : ''}">
      <input class="task-check" type="checkbox" data-action="toggle" data-id="${task._id}" ${task.completed ? 'checked' : ''} aria-label="Mark ${escapeHTML(task.title)} complete">
      <div class="task-info"><div class="task-title">${escapeHTML(task.title)}</div>${task.description ? `<div class="task-description">${escapeHTML(task.description)}</div>` : ''}</div>
      <span class="priority ${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
      <div class="task-actions"><button class="icon-button" data-action="edit" data-id="${task._id}" aria-label="Edit task">✎</button><button class="icon-button" data-action="delete" data-id="${task._id}" aria-label="Delete task">⌫</button></div>
    </article>`).join('');
}

taskForm.addEventListener('submit', async event => {
  event.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  if (!title) return;
  const button = taskForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await apiRequest('/tasks', { method:'POST', body:JSON.stringify({
      title,
      description:document.getElementById('taskDescription').value.trim(),
      priority:document.getElementById('taskPriority').value
    })});
    taskForm.reset();
    document.getElementById('taskPriority').value = 'medium';
    currentFilter = 'all';
    document.querySelectorAll('.filter').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === 'all'));
    showToast('Task added successfully');
    await loadTasks();
  } catch (error) { document.getElementById('formMessage').textContent = error.message; }
  finally { button.disabled = false; }
});

document.querySelector('.filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  currentFilter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(btn => btn.classList.toggle('active', btn === button));
  loadTasks();
});

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadTasks, 250);
});

taskList.addEventListener('change', async event => {
  const checkbox = event.target.closest('[data-action="toggle"]');
  if (!checkbox) return;
  try {
    await apiRequest(`/tasks/${checkbox.dataset.id}`, { method:'PATCH', body:JSON.stringify({ completed:checkbox.checked }) });
    showToast('Task status updated');
    await loadTasks();
  } catch (error) { showToast(error.message); await loadTasks(); }
});

taskList.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'delete') {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try { await apiRequest(`/tasks/${id}`, { method:'DELETE' }); showToast('Task deleted'); await loadTasks(); }
    catch (error) { showToast(error.message); }
  }
  if (action === 'edit') {
    try {
      const result = await apiRequest('/tasks');
      const task = result.data.find(item => item._id === id);
      if (!task) return showToast('Task not found');
      document.getElementById('editId').value = id;
      document.getElementById('editTitle').value = task.title;
      document.getElementById('editDescription').value = task.description || '';
      document.getElementById('editPriority').value = task.priority;
      editDialog.showModal();
    } catch (error) { showToast(error.message); }
  }
});

document.getElementById('editForm').addEventListener('submit', async event => {
  event.preventDefault();
  const id = document.getElementById('editId').value;
  try {
    await apiRequest(`/tasks/${id}`, { method:'PATCH', body:JSON.stringify({
      title:document.getElementById('editTitle').value.trim(),
      description:document.getElementById('editDescription').value.trim(),
      priority:document.getElementById('editPriority').value
    })});
    editDialog.close();
    showToast('Task updated successfully');
    await loadTasks();
  } catch (error) { showToast(error.message); }
});

document.getElementById('closeDialog').addEventListener('click', () => editDialog.close());
document.getElementById('cancelEdit').addEventListener('click', () => editDialog.close());

loadTasks();
