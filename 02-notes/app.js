// ============================================================
// NOTES APPLICATION — app.js
// ============================================================
// ARCHITECTURE: Two-panel layout. Left panel = list of notes.
// Right panel = editor for the selected note.
// State: array of note objects + the id of the active note.
// localStorage persists everything between page refreshes.
// ============================================================

// ── 1. STATE ──────────────────────────────────────────────
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let activeNoteId = null; // ID of the note currently being edited

// ── 2. DOM REFERENCES ─────────────────────────────────────
const newNoteBtn    = document.getElementById('newNoteBtn');
const searchInput   = document.getElementById('searchInput');
const notesList     = document.getElementById('notesList');
const emptyState    = document.getElementById('emptyState');
const noteEditor    = document.getElementById('noteEditor');
const noteTitleInput= document.getElementById('noteTitle');
const noteBodyInput = document.getElementById('noteBody');
const saveNoteBtn   = document.getElementById('saveNoteBtn');
const deleteNoteBtn = document.getElementById('deleteNoteBtn');
const saveStatus    = document.getElementById('saveStatus');

// ── 3. SAVE TO LOCALSTORAGE ───────────────────────────────
function saveToStorage() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

// ── 4. FORMAT DATE ────────────────────────────────────────
// Converts a timestamp (number) into a readable date string
function formatDate(timestamp) {
  const date = new Date(timestamp);
  // toLocaleDateString formats date based on locale
  return date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

// ── 5. RENDER NOTES LIST (left sidebar) ──────────────────
// Renders the list of all notes (filtered by search if active)
function renderList() {
  const query = searchInput.value.toLowerCase().trim();

  // Filter notes by search query (checks title AND body)
  const filtered = notes.filter(note => {
    return (
      note.title.toLowerCase().includes(query) ||
      note.body.toLowerCase().includes(query)
    );
  });

  notesList.innerHTML = '';

  if (filtered.length === 0) {
    notesList.innerHTML = '<li class="empty-list">No notes found</li>';
    return;
  }

  // Render each note as a sidebar list item
  filtered.forEach(note => {
    const li = document.createElement('li');
    li.className = 'note-list-item' + (note.id === activeNoteId ? ' active' : '');
    li.dataset.id = note.id;

    // Show title (or placeholder), a preview of body text, and the date
    const preview = note.body.substring(0, 60) || 'No content';
    const title   = note.title || 'Untitled Note';

    li.innerHTML = `
      <div class="item-title">${escapeHTML(title)}</div>
      <div class="item-preview">${escapeHTML(preview)}</div>
      <div class="item-date">${formatDate(note.updatedAt)}</div>
    `;

    notesList.appendChild(li);
  });
}

// ── 6. OPEN NOTE IN EDITOR ───────────────────────────────
// Called when user clicks a note in the sidebar.
// Loads that note's data into the editor fields.
function openNote(id) {
  activeNoteId = id;

  // Find note object by ID
  const note = notes.find(n => n.id === id);
  if (!note) return;

  // Populate editor inputs
  noteTitleInput.value = note.title;
  noteBodyInput.value  = note.body;
  saveStatus.textContent = '';

  // Show editor panel, hide empty state
  emptyState.classList.add('hidden');
  noteEditor.classList.remove('hidden');

  // Re-render sidebar so active item gets highlighted
  renderList();
}

// ── 7. CREATE NEW NOTE ───────────────────────────────────
function createNote() {
  const newNote = {
    id: Date.now(),     // Unique timestamp ID
    title: '',          // Starts empty — user fills in
    body: '',           // Starts empty
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  // Add to the beginning of the array so newest appears first
  notes.unshift(newNote);
  saveToStorage();

  // Immediately open this new blank note for editing
  openNote(newNote.id);
}

// ── 8. SAVE CURRENT NOTE ─────────────────────────────────
// Reads from editor fields and updates the note in the array
function saveNote() {
  if (activeNoteId === null) return;

  // Find the note by ID and update its content
  const note = notes.find(n => n.id === activeNoteId);
  if (!note) return;

  note.title     = noteTitleInput.value.trim() || 'Untitled Note';
  note.body      = noteBodyInput.value;
  note.updatedAt = Date.now(); // Update timestamp on every save

  saveToStorage();
  renderList();

  // Show a brief "Saved!" confirmation message
  showSavedMessage();
}

// Briefly show "Saved ✓" then fade it out
function showSavedMessage() {
  saveStatus.textContent = 'Saved ✓';
  // clearTimeout ensures we don't stack multiple timeouts if user
  // saves rapidly — we reset the timer each time
  clearTimeout(saveStatus._timer);
  saveStatus._timer = setTimeout(() => {
    saveStatus.textContent = '';
  }, 2000);
}

// ── 9. DELETE NOTE ───────────────────────────────────────
function deleteNote() {
  if (activeNoteId === null) return;

  // Confirm before deleting
  if (!confirm('Delete this note? This cannot be undone.')) return;

  // Remove note from array using filter
  notes = notes.filter(n => n.id !== activeNoteId);
  saveToStorage();

  // After deletion, reset the editor to empty state
  activeNoteId = null;
  emptyState.classList.remove('hidden');
  noteEditor.classList.add('hidden');

  renderList();
}

// ── 10. AUTO-SAVE ON TYPING ──────────────────────────────
// Save automatically while typing (debounced).
// DEBOUNCE PATTERN: Don't save on every single keystroke —
// wait until the user pauses for 800ms before saving.
// This avoids hammering localStorage on every character typed.
let autoSaveTimer = null;

function scheduleAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    saveNote();
  }, 800);
}

noteTitleInput.addEventListener('input', scheduleAutoSave);
noteBodyInput.addEventListener('input', scheduleAutoSave);

// ── 11. EVENT LISTENERS ───────────────────────────────────
newNoteBtn.addEventListener('click', createNote);
saveNoteBtn.addEventListener('click', saveNote);
deleteNoteBtn.addEventListener('click', deleteNote);

// ── 12. SEARCH ───────────────────────────────────────────
searchInput.addEventListener('input', renderList);

// ── 13. EVENT DELEGATION FOR NOTE LIST CLICKS ────────────
// Clicking any note item in the sidebar opens it in the editor
notesList.addEventListener('click', function(e) {
  // .closest() walks up the DOM tree to find the nearest
  // ancestor matching the selector — even if user clicked a
  // child element (like item-title or item-preview)
  const item = e.target.closest('.note-list-item');
  if (item) {
    const id = Number(item.dataset.id);
    openNote(id);
  }
});

// ── 14. SECURITY: ESCAPE HTML ────────────────────────────
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ── 15. KEYBOARD SHORTCUT: Ctrl+S to Save ────────────────
document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault(); // Stop browser's default Save Page dialog
    saveNote();
  }
});

// ── 16. INITIAL RENDER ───────────────────────────────────
renderList();
