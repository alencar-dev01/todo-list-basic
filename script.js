const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const filterBtns = document.querySelectorAll('.filter-btn');
const deleteModal = document.getElementById('delete-modal');
const confirmDelete = document.getElementById('confirm-delete');
const cancelDelete = document.getElementById('cancel-delete');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let taskToDelete = null;

renderTasks();
updateProgress();

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

function addTask() {
  const taskText = taskInput.value.trim();
  const priority = prioritySelect.value;
  if (taskText === '') return alert('Digite uma tarefa válida!');
  
  const task = { id: Date.now(), text: taskText, completed: false, priority };
  tasks.push(task);
  saveTasks();
  renderTasks();
  updateProgress();
  taskInput.value = '';
}

function renderTasks() {
  taskList.innerHTML = '';
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'pending') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });
  
  filteredTasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-priority', task.priority);
    li.innerHTML = `
      <span class="task-text" ondblclick="editTask(${task.id})">${task.text}</span>
      <span class="priority">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
      <button class="delete-btn" onclick="showDeleteModal(${task.id})">Deletar</button>
    `;
    taskList.appendChild(li);
    setTimeout(() => {
      li.style.opacity = '1';
      li.style.transform = 'translateY(0)';
    }, index * 100);
  });
  updateCount();
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const taskText = document.querySelector(`.task-item[data-priority="${task.priority}"] .task-text`);
  taskText.contentEditable = true;
  taskText.classList.add('editing');
  taskText.focus();
  
  taskText.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      task.text = taskText.textContent.trim();
      taskText.contentEditable = false;
      taskText.classList.remove('editing');
      saveTasks();
      renderTasks();
    }
  });
  
  taskText.addEventListener('blur', () => {
    taskText.contentEditable = false;
    taskText.classList.remove('editing');
  });
}

function showDeleteModal(id) {
  taskToDelete = id;
  deleteModal.style.display = 'flex';
}

confirmDelete.addEventListener('click', () => {
  if (taskToDelete) {
    tasks = tasks.filter(task => task.id !== taskToDelete);
    saveTasks();
    renderTasks();
    updateProgress();
  }
  deleteModal.style.display = 'none';
  taskToDelete = null;
});

cancelDelete.addEventListener('click', () => {
  deleteModal.style.display = 'none';
  taskToDelete = null;
});

taskList.addEventListener('click', (e) => {
  if (e.target.classList.contains('task-text') && !e.target.classList.contains('editing')) {
    const taskId = Array.from(e.target.parentElement.children).find(el => el.classList.contains('task-text')).textContent;
    const task = tasks.find(t => t.text === taskId);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      updateProgress();
    }
  }
});

function updateCount() {
  const pending = tasks.filter(task => !task.completed).length;
  const total = tasks.length;
  taskCount.textContent = `Tarefas pendentes: ${pending} | Total: ${total}`;
}

function updateProgress() {
  const completed = tasks.filter(task => task.completed).length;
  const total = tasks.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}% Concluído`;
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}