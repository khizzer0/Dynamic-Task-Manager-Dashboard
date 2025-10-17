// app.js - Task Manager Dashboard
document.addEventListener('DOMContentLoaded', () => {

  const storageKey = 'khisab_tasks_v1';

  // Helper functions
  const qs = sel => document.querySelector(sel);
  const qsa = sel => document.querySelectorAll(sel);
  const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '';

  const loadTasks = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
  const saveTasks = (tasks) => localStorage.setItem(storageKey, JSON.stringify(tasks));

  let tasks = loadTasks();
  let filterState = { status: 'all', category: 'all', q: '' };

  // Generate unique ID
  const getNewId = () => 't_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

  // Create task card dynamically
  const createCard = (task) => {
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-md-4 col-lg-3';
    col.innerHTML = `
      <div class="card shadow-sm task-card ${task.completed ? 'border-success' : ''}" data-id="${task.id}">
        <div class="card-body">
          <h6 class="card-title d-flex justify-content-between align-items-start">
            <span>${task.title}</span>
            <span class="badge bg-light text-muted">${task.category}</span>
          </h6>
          <p class="small text-muted mb-2">Due: ${task.due ? formatDate(task.due) : '—'}</p>
          <div class="d-flex justify-content-between">
            <div>
              <button class="btn btn-sm btn-outline-success complete-btn">${task.completed ? 'Undo' : 'Complete'}</button>
              <button class="btn btn-sm btn-outline-primary edit-btn">Edit</button>
            </div>
            <button class="btn btn-sm btn-outline-danger delete-btn">Delete</button>
          </div>
        </div>
      </div>
    `;
    return col;
  };

  // Render tasks
  const renderTasks = () => {
    const grid = qs('#tasksGrid');
    grid.innerHTML = '';

    const filtered = tasks.filter(t => {
      if (filterState.status === 'active' && t.completed) return false;
      if (filterState.status === 'completed' && !t.completed) return false;
      if (filterState.category !== 'all' && t.category !== filterState.category) return false;
      if (filterState.q && !t.title.toLowerCase().includes(filterState.q.toLowerCase())) return false;
      return true;
    });

    qs('#emptyState').style.display = filtered.length === 0 ? 'block' : 'none';

    filtered.forEach(t => grid.appendChild(createCard(t)));

    // Add event listeners for card buttons
    qsa('.delete-btn').forEach(btn => btn.addEventListener('click', handleDelete));
    qsa('.complete-btn').forEach(btn => btn.addEventListener('click', handleComplete));
    qsa('.edit-btn').forEach(btn => btn.addEventListener('click', handleEdit));
  };

  // Add Task
  const handleAdd = (e) => {
    e.preventDefault();
    const title = qs('#titleInput').value.trim();
    const category = qs('#categoryInput').value;
    const due = qs('#dueInput').value || null;

    if (!title || !category) {
      alert('Please enter both title and category');
      return;
    }

    const newTask = { id: getNewId(), title, category, due, completed: false, createdAt: new Date().toISOString() };
    tasks.unshift(newTask);
    saveTasks(tasks);
    qs('#taskForm').reset();
    renderTasks();
  };

  // Delete Task
  const handleDelete = (e) => {
    const id = e.target.closest('.task-card').dataset.id;
    if (confirm('Delete this task?')) {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks(tasks);
      renderTasks();
    }
  };

  // Complete Task
  const handleComplete = (e) => {
    const id = e.target.closest('.task-card').dataset.id;
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks(tasks);
    renderTasks();
  };

  // Edit Task
  const handleEdit = (e) => {
    const id = e.target.closest('.task-card').dataset.id;
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    qs('#editId').value = task.id;
    qs('#editTitle').value = task.title;
    qs('#editCategory').value = task.category;
    qs('#editDue').value = task.due || '';

    const modal = new bootstrap.Modal(qs('#editModal'));
    modal.show();
  };

  // Save Edited Task
  qs('#editForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = qs('#editId').value;
    const title = qs('#editTitle').value.trim();
    const category = qs('#editCategory').value;
    const due = qs('#editDue').value || null;

    tasks = tasks.map(t => t.id === id ? { ...t, title, category, due } : t);
    saveTasks(tasks);
    renderTasks();
    bootstrap.Modal.getInstance(qs('#editModal')).hide();
  });

  // Filter buttons
  qsa('.filter-btn').forEach(btn => btn.addEventListener('click', e => {
    qsa('.filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    filterState.status = e.target.dataset.filter;
    renderTasks();
  }));

  // Category Filter
  qs('#categoryFilter').addEventListener('change', e => {
    filterState.category = e.target.value;
    renderTasks();
  });

  // Search Filter
  qs('#searchInput').addEventListener('input', e => {
    filterState.q = e.target.value.trim();
    renderTasks();
  });

  // Clear Search
  qs('#clearSearch').addEventListener('click', () => {
    qs('#searchInput').value = '';
    filterState.q = '';
    renderTasks();
  });

  // Dark/Light Theme Toggle
  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };

  const savedTheme = localStorage.getItem('theme') === 'dark';
  qs('#themeToggle').checked = savedTheme;
  applyTheme(savedTheme);

  qs('#themeToggle').addEventListener('change', e => applyTheme(e.target.checked));

  // Clear All Tasks
  qs('#clearAllBtn').addEventListener('click', () => {
    if (confirm('Clear all tasks?')) {
      tasks = [];
      saveTasks(tasks);
      renderTasks();
    }
  });

  // Initialize
  qs('#taskForm').addEventListener('submit', handleAdd);
  renderTasks();

});
