// ============================================================
// TO-DO LIST APPLICATION — app.js
// ============================================================
// CORE CONCEPT: We maintain a "tasks" array as our single
// source of truth. Every time the array changes, we re-render
// the entire UI from that array. This is the same pattern
// React uses — state drives the view.
// ============================================================

// ── 1. STATE ──────────────────────────────────────────────
// Our application "state" — the data our app depends on.
// We load from localStorage if it exists, otherwise start empty.
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Current filter: 'all' | 'active' | 'completed'
let currentFilter = 'all';

// ── 2. DOM REFERENCES ─────────────────────────────────────
// We grab all DOM elements once at the top and store them.
// This avoids calling getElementById() over and over inside
// functions — it's more performant and cleaner.
const taskInput     = document.getElementById('taskInput');
const addBtn        = document.getElementById('addBtn');
const taskList      = document.getElementById('taskList');
const errorMsg      = document.getElementById('errorMsg');
const taskCount     = document.getElementById('taskCount');
const clearBtn      = document.getElementById('clearCompleted');
const filterBtns    = document.querySelectorAll('.filter-btn');

// ── 3. SAVE TO LOCALSTORAGE ───────────────────────────────
// Called every time tasks array changes.
// localStorage only stores strings, so we use JSON.stringify.
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ── 4. RENDER FUNCTION ────────────────────────────────────
// This function reads the tasks array and builds the DOM.
// KEY INTERVIEW CONCEPT: We always re-render from state.
// We never manually update individual elements — we wipe and
// rebuild. This is simpler and avoids bugs from stale state.
function render() {
  // Filter tasks based on current filter selection
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active')    return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true; // 'all' — return everything
  });

  // Clear the current list before re-rendering
  taskList.innerHTML = '';

  // Show empty state if no tasks match the filter
  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<li class="empty-state">No tasks here!</li>';
  }

  // Loop through filtered tasks and create a DOM element for each
  filteredTasks.forEach(task => {
    // Create the <li> element
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');

    // Use innerHTML to build the inner structure of each task row.
    // We pass task.id to data attributes so event handlers can
    // identify WHICH task was clicked (see event delegation below).
    li.innerHTML = `
      <input
        type="checkbox"
        ${task.completed ? 'checked' : ''}
        data-id="${task.id}"
        aria-label="Mark task complete"
      />
      <span class="task-text">${escapeHTML(task.text)}</span>
      <button class="delete-btn" data-id="${task.id}" aria-label="Delete task">✕</button>
    `;

    taskList.appendChild(li);
  });

  // Update the footer count — count only ACTIVE (incomplete) tasks
  const activeCount = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
}

// ── 5. ADD TASK ───────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim(); // .trim() removes leading/trailing spaces

  // Validation: prevent empty tasks
  if (!text) {
    errorMsg.classList.remove('hidden'); // Show error
    taskInput.focus();                   // Return focus to input
    return;                              // Exit function early
  }

  // Hide error if it was showing
  errorMsg.classList.add('hidden');

  // Create new task object
  // Date.now() gives a unique number based on current timestamp
  // — good enough as a unique ID for small apps
  const newTask = {
    id: Date.now(),       // Unique identifier
    text: text,           // The task text
    completed: false      // New tasks start as incomplete
  };

  // Add to our tasks array (mutating state)
  tasks.push(newTask);

  // Persist to localStorage
  saveTasks();

  // Re-render the UI to show the new task
  render();

  // Clear the input field and return focus
  taskInput.value = '';
  taskInput.focus();
}

// ── 6. TOGGLE TASK COMPLETE ───────────────────────────────
function toggleTask(id) {
  // Find the task in the array by id and flip its completed status
  // Array.find() returns the first element that matches the condition
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed; // Toggle true/false
    saveTasks();
    render();
  }
}

// ── 7. DELETE TASK ────────────────────────────────────────
function deleteTask(id) {
  // Array.filter() returns a NEW array excluding the deleted task.
  // We replace tasks with this new array.
  // KEY: We never mutate with splice here because filter is cleaner
  // and creates a new array (immutable style).
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

// ── 8. CLEAR COMPLETED ───────────────────────────────────
function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
}

// ── 9. EVENT DELEGATION ON TASK LIST ─────────────────────
// IMPORTANT PATTERN: Instead of attaching click events to each
// individual task button (which would break when tasks are added
// dynamically), we attach ONE listener to the parent <ul>.
// When any child is clicked, the event "bubbles up" to the ul.
// We then check what was actually clicked using event.target.

taskList.addEventListener('click', function(event) {
  const target = event.target;

  // Check if a DELETE button was clicked
  if (target.classList.contains('delete-btn')) {
    const id = Number(target.dataset.id); // data-id is a string, convert to number
    deleteTask(id);
  }

  // Check if a CHECKBOX was clicked
  if (target.type === 'checkbox') {
    const id = Number(target.dataset.id);
    toggleTask(id);
  }
});

// ── 10. ADD BUTTON CLICK ──────────────────────────────────
addBtn.addEventListener('click', addTask);

// ── 11. ENTER KEY TO ADD TASK ─────────────────────────────
// Listen for "keydown" events on the input.
// When the user presses Enter, call addTask().
taskInput.addEventListener('keydown', function(event) {
  if (event.key === 'Enter') {
    addTask();
  }
});

// Hide error message when user starts typing
taskInput.addEventListener('input', function() {
  if (taskInput.value.trim()) {
    errorMsg.classList.add('hidden');
  }
});

// ── 12. FILTER BUTTONS ───────────────────────────────────
// querySelectorAll returns a NodeList — we use forEach to loop
filterBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    // Remove 'active' class from all filter buttons
    filterBtns.forEach(b => b.classList.remove('active'));

    // Add 'active' class to the clicked button
    btn.classList.add('active');

    // Update the current filter state
    currentFilter = btn.dataset.filter;

    // Re-render with the new filter applied
    render();
  });
});

// ── 13. CLEAR COMPLETED BUTTON ───────────────────────────
clearBtn.addEventListener('click', clearCompleted);

// ── 14. SECURITY: ESCAPE HTML ────────────────────────────
// IMPORTANT: When inserting user input into innerHTML, always
// escape it first to prevent XSS (Cross-Site Scripting) attacks.
// For example, a user could type <script>alert('hacked')</script>
// as a task. escapeHTML converts dangerous characters to safe ones.
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ── 15. INITIAL RENDER ───────────────────────────────────
// When the page first loads, render any tasks from localStorage
render();
