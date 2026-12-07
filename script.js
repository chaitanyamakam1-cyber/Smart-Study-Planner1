/* =========================================================
   StudyMate – Smart Student Timetable & Study Planner
   Beginner-friendly JavaScript with LocalStorage persistence
   ========================================================= */

// ---------- Constants & Storage Keys ----------
const STORAGE_KEYS = {
  INITIALIZED: "studymate_initialized",
  TIMETABLE: "studymate_timetable",
  SUBJECTS: "studymate_subjects",
  SESSIONS: "studymate_sessions",
  TASKS: "studymate_tasks",
  EXAMS: "studymate_exams",
  SETTINGS: "studymate_settings",
  POMODORO: "studymate_pomodoro"
};

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

// ---------- Application State ----------
let state = {
  timetable: [],
  subjects: [],
  sessions: [],
  tasks: [],
  exams: [],
  settings: {
    name: "Student",
    weeklyGoalHours: 20
  },
  pomodoro: {
    date: "",
    count: 0
  }
};

// UI State
let currentTimetableView = "daily"; // "daily" or "weekly"
let selectedDay = getTodayDayName();
let currentTaskFilter = "all"; // "all", "pending", "completed"
let confirmCallback = null;

// Timer State
let timerState = {
  mode: "focus",
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  intervalId: null,
  isRunning: false
};

// ---------- Helper Functions ----------

// Get today's date as YYYY-MM-DD in local time
function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Get a date offset from today as YYYY-MM-DD (used for sample data)
function getOffsetDateISO(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Get today's weekday name (e.g., "Monday")
function getTodayDayName() {
  const names = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];
  return names[new Date().getDay()];
}

// Generate a simple unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Escape HTML special characters to prevent broken markup
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Convert "HH:MM" into total minutes for easy comparison
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

// Format "HH:MM" (24h) into readable "h:mm AM/PM"
function formatTime12h(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// Calculate days remaining from today to a YYYY-MM-DD date
function getDaysRemaining(dateStr) {
  const today = new Date(getTodayISO() + "T00:00:00");
  const target = new Date(dateStr + "T00:00:00");
  const diffMs = target - today;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// Show a temporary toast message
function showToast(message, isError = false) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = isError ? "toast error" : "toast";
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Show custom confirmation modal before deleting
function askConfirmation(title, message, onConfirm) {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmMessage").textContent = message;
  confirmCallback = onConfirm;
  document.getElementById("confirmModal").classList.remove("hidden");
}

function closeConfirmModal() {
  document.getElementById("confirmModal").classList.add("hidden");
  confirmCallback = null;
}

// ---------- LocalStorage Load & Save ----------

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error("Failed to parse LocalStorage key:", key, err);
    return fallback;
  }
}

function saveAllState() {
  saveToStorage(STORAGE_KEYS.TIMETABLE, state.timetable);
  saveToStorage(STORAGE_KEYS.SUBJECTS, state.subjects);
  saveToStorage(STORAGE_KEYS.SESSIONS, state.sessions);
  saveToStorage(STORAGE_KEYS.TASKS, state.tasks);
  saveToStorage(STORAGE_KEYS.EXAMS, state.exams);
  saveToStorage(STORAGE_KEYS.SETTINGS, state.settings);
  saveToStorage(STORAGE_KEYS.POMODORO, state.pomodoro);
}

// Populate helpful sample data for first-time users
function loadSampleData() {
  const todayName = getTodayDayName();
  const otherDay = todayName === "Monday" ? "Tuesday" : "Monday";

  state.subjects = [
    { id: "sub1", name: "Data Structures", targetHours: 6, goal: "Master trees & graphs" },
    { id: "sub2", name: "Calculus II", targetHours: 5, goal: "Complete integration sets" },
    { id: "sub3", name: "Physics", targetHours: 4, goal: "Review electromagnetism" },
    { id: "sub4", name: "English Literature", targetHours: 3, goal: "Draft term essay" }
  ];

  state.timetable = [
    {
      id: "tt1",
      subject: "Data Structures",
      day: todayName,
      start: "09:00",
      end: "10:30",
      room: "Room 302 • Prof. Rao"
    },
    {
      id: "tt2",
      subject: "Calculus II",
      day: todayName,
      start: "11:00",
      end: "12:15",
      room: "Hall B • Dr. Mehta"
    },
    {
      id: "tt3",
      subject: "Physics",
      day: otherDay,
      start: "10:00",
      end: "11:30",
      room: "Lab 104 • Prof. Nair"
    },
    {
      id: "tt4",
      subject: "English Literature",
      day: "Wednesday",
      start: "14:00",
      end: "15:15",
      room: "Room 210 • Ms. Kapoor"
    }
  ];

  state.sessions = [
    {
      id: "ses1",
      subject: "Data Structures",
      topic: "Binary Search Trees practice",
      duration: 60,
      date: getTodayISO(),
      completed: true
    },
    {
      id: "ses2",
      subject: "Calculus II",
      topic: "Integration by parts worksheet",
      duration: 45,
      date: getTodayISO(),
      completed: false
    },
    {
      id: "ses3",
      subject: "Physics",
      topic: "Gauss's Law problems",
      duration: 90,
      date: getOffsetDateISO(-1),
      completed: true
    }
  ];

  state.tasks = [
    {
      id: "tsk1",
      title: "Linked List Lab Assignment",
      type: "Assignment",
      subject: "Data Structures",
      dueDate: getOffsetDateISO(2),
      priority: "High",
      completed: false
    },
    {
      id: "tsk2",
      title: "Chapter 5 Problem Set",
      type: "Homework",
      subject: "Calculus II",
      dueDate: getOffsetDateISO(-1), // Overdue example
      priority: "High",
      completed: false
    },
    {
      id: "tsk3",
      title: "Essay Outline Submission",
      type: "Assignment",
      subject: "English Literature",
      dueDate: getTodayISO(),
      priority: "Medium",
      completed: true
    }
  ];

  state.exams = [
    {
      id: "exm1",
      name: "Mid-Term Exam",
      subject: "Data Structures",
      date: getOffsetDateISO(6)
    },
    {
      id: "exm2",
      name: "Calculus Quiz 2",
      subject: "Calculus II",
      date: getOffsetDateISO(12)
    }
  ];

  state.settings = {
    name: "Student",
    weeklyGoalHours: 20
  };

  state.pomodoro = {
    date: getTodayISO(),
    count: 1
  };

  localStorage.setItem(STORAGE_KEYS.INITIALIZED, "true");
  saveAllState();
}

function initializeData() {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!isInitialized) {
    loadSampleData();
  } else {
    state.timetable = loadFromStorage(STORAGE_KEYS.TIMETABLE, []);
    state.subjects = loadFromStorage(STORAGE_KEYS.SUBJECTS, []);
    state.sessions = loadFromStorage(STORAGE_KEYS.SESSIONS, []);
    state.tasks = loadFromStorage(STORAGE_KEYS.TASKS, []);
    state.exams = loadFromStorage(STORAGE_KEYS.EXAMS, []);
    state.settings = loadFromStorage(STORAGE_KEYS.SETTINGS, {
      name: "Student",
      weeklyGoalHours: 20
    });
    state.pomodoro = loadFromStorage(STORAGE_KEYS.POMODORO, {
      date: getTodayISO(),
      count: 0
    });

    // Reset daily Pomodoro count if it's a new day
    if (state.pomodoro.date !== getTodayISO()) {
      state.pomodoro = { date: getTodayISO(), count: 0 };
      saveToStorage(STORAGE_KEYS.POMODORO, state.pomodoro);
    }
  }
}

// ---------- Navigation ----------

function switchSection(sectionName) {
  // Update active nav item
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionName);
  });

  // Show target section
  document.querySelectorAll(".page-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `section-${sectionName}`);
  });

  // Close mobile sidebar if open
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("active");
}

function setupNavigation() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSection(btn.dataset.section);
    });
  });

  // Quick navigation buttons inside pages
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSection(btn.dataset.goto);
    });
  });

  // Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("active");
  });

  overlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
  });
}

// ---------- Calculations ----------

function getCompletedStudyMinutes() {
  const sessionMinutes = state.sessions
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + Number(s.duration || 0), 0);

  // Also include today's completed 25-minute Pomodoro sessions
  const pomodoroMinutes = (state.pomodoro.count || 0) * 25;
  return sessionMinutes + pomodoroMinutes;
}

function getStudyProgressPercentage() {
  const goalHours = Number(state.settings.weeklyGoalHours) || 20;
  const completedHours = getCompletedStudyMinutes() / 60;
  const pct = Math.round((completedHours / goalHours) * 100);
  return Math.min(100, Math.max(0, pct));
}

// ---------- Render All Sections ----------

function renderAll() {
  renderDashboard();
  renderTimetable();
  renderPlanner();
  renderTasks();
  renderExams();
  renderProgress();
  renderSettings();
  renderPomodoroCount();
}

// 1. Render Dashboard
function renderDashboard() {
  const name = state.settings.name || "Student";
  document.getElementById("welcomeHeading").textContent = `Welcome back, ${name}!`;

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  document.getElementById("todayDateText").textContent = todayFormatted;

  const todayName = getTodayDayName();
  const todayClasses = state.timetable
    .filter((item) => item.day === todayName)
    .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

  const pendingTasks = state.tasks.filter((t) => !t.completed).length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const progressPct = getStudyProgressPercentage();

  document.getElementById("statTotalSubjects").textContent = state.subjects.length;
  document.getElementById("statTodayClasses").textContent = todayClasses.length;
  document.getElementById("statPendingTasks").textContent = pendingTasks;
  document.getElementById("statCompletedTasks").textContent = completedTasks;
  document.getElementById("statStudyProgress").textContent = `${progressPct}%`;

  // Update sidebar mini progress
  document.getElementById("sidebarProgressPct").textContent = `${progressPct}%`;
  document.getElementById("sidebarProgressBar").style.width = `${progressPct}%`;

  // Today's timetable preview
  const ttContainer = document.getElementById("dashboardTodayTimetable");
  if (todayClasses.length === 0) {
    ttContainer.innerHTML = `<div class="empty-state"><p>No classes scheduled for ${todayName}. Enjoy your free time!</p></div>`;
  } else {
    ttContainer.innerHTML = `<div class="item-list">
      ${todayClasses
        .map(
          (c) => `
        <div class="list-item">
          <div class="item-left">
            <div>
              <div class="item-title">${escapeHtml(c.subject)}</div>
              <div class="item-meta">
                <span>${formatTime12h(c.start)} – ${formatTime12h(c.end)}</span>
                <span>•</span>
                <span>${escapeHtml(c.room)}</span>
              </div>
            </div>
          </div>
          <span class="badge badge-soft">Today</span>
        </div>`
        )
        .join("")}
    </div>`;
  }

  // Upcoming exams preview
  const examsContainer = document.getElementById("dashboardUpcomingExams");
  const upcomingExams = state.exams
    .filter((ex) => getDaysRemaining(ex.date) >= 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  if (upcomingExams.length === 0) {
    examsContainer.innerHTML = `<div class="empty-state"><p>No upcoming exams. Add one in the Exams tab!</p></div>`;
  } else {
    examsContainer.innerHTML = `<div class="item-list">
      ${upcomingExams
        .map((ex) => {
          const days = getDaysRemaining(ex.date);
          const badgeText = days === 0 ? "Today!" : days === 1 ? "1 day left" : `${days} days left`;
          const badgeClass = days <= 3 ? "badge-high" : "badge-soft";
          return `
          <div class="list-item">
            <div>
              <div class="item-title">${escapeHtml(ex.name)}</div>
              <div class="item-meta">
                <span>${escapeHtml(ex.subject)}</span>
                <span>•</span>
                <span>${ex.date}</span>
              </div>
            </div>
            <span class="badge ${badgeClass}">${badgeText}</span>
          </div>`;
        })
        .join("")}
    </div>`;
  }
}

// 2. Render Timetable Maker
function renderTimetable() {
  const daySelector = document.getElementById("dailyDaySelector");
  const container = document.getElementById("timetableContainer");
  const titleEl = document.getElementById("timetableDisplayTitle");
  const todayName = getTodayDayName();

  // Render day pills for daily view
  daySelector.classList.toggle("hidden", currentTimetableView === "weekly");
  daySelector.innerHTML = DAYS_OF_WEEK.map((day) => {
    const isToday = day === todayName;
    const isActive = day === selectedDay;
    return `<button type="button" class="day-pill ${isActive ? "active" : ""} ${
      isToday ? "is-today" : ""
    }" data-day="${day}">${day.slice(0, 3)}${isToday ? " (Today)" : ""}</button>`;
  }).join("");

  daySelector.querySelectorAll(".day-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      selectedDay = pill.dataset.day;
      renderTimetable();
    });
  });

  if (currentTimetableView === "daily") {
    titleEl.textContent = `${selectedDay} Schedule${selectedDay === todayName ? " (Today)" : ""}`;
    const dayClasses = state.timetable
      .filter((item) => item.day === selectedDay)
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    if (dayClasses.length === 0) {
      container.innerHTML = `<div class="empty-state"><p>No classes scheduled for ${selectedDay}. Use the form to add one.</p></div>`;
      return;
    }

    container.innerHTML = `<div class="item-list">
      ${dayClasses
        .map(
          (item) => `
        <div class="list-item">
          <div>
            <div class="item-title">${escapeHtml(item.subject)}</div>
            <div class="item-meta">
              <span>${formatTime12h(item.start)} – ${formatTime12h(item.end)}</span>
              <span>•</span>
              <span>${escapeHtml(item.room)}</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn btn-sm btn-outline" onclick="editTimetableEntry('${item.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteTimetableEntry('${item.id}')">Delete</button>
          </div>
        </div>`
        )
        .join("")}
    </div>`;
  } else {
    titleEl.textContent = "Weekly Timetable";
    if (state.timetable.length === 0) {
      container.innerHTML = `<div class="empty-state"><p>Your weekly timetable is empty. Add your first class!</p></div>`;
      return;
    }

    container.innerHTML = `<div class="weekly-grid">
      ${DAYS_OF_WEEK.map((day) => {
        const isToday = day === todayName;
        const dayItems = state.timetable
          .filter((item) => item.day === day)
          .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

        return `
        <div class="day-column ${isToday ? "today-highlight" : ""}">
          <div class="day-column-header">
            <span>${day}</span>
            ${isToday ? '<span class="badge badge-today">Today</span>' : ""}
          </div>
          ${
            dayItems.length === 0
              ? `<p class="muted-text">No classes</p>`
              : dayItems
                  .map(
                    (item) => `
              <div class="class-chip">
                <div class="class-chip-time">${formatTime12h(item.start)} – ${formatTime12h(item.end)}</div>
                <div class="class-chip-title">${escapeHtml(item.subject)}</div>
                <div class="class-chip-room">${escapeHtml(item.room)}</div>
                <div class="class-chip-actions">
                  <button class="btn-link" onclick="editTimetableEntry('${item.id}')">Edit</button>
                  <button class="btn-link" style="color: var(--danger)" onclick="deleteTimetableEntry('${item.id}')">Delete</button>
                </div>
              </div>`
                  )
                  .join("")
          }
        </div>`;
      }).join("")}
    </div>`;
  }
}

// Timetable Form Handlers
function setupTimetableHandlers() {
  document.getElementById("btnDailyView").addEventListener("click", () => {
    currentTimetableView = "daily";
    document.getElementById("btnDailyView").classList.add("active");
    document.getElementById("btnWeeklyView").classList.remove("active");
    renderTimetable();
  });

  document.getElementById("btnWeeklyView").addEventListener("click", () => {
    currentTimetableView = "weekly";
    document.getElementById("btnWeeklyView").classList.add("active");
    document.getElementById("btnDailyView").classList.remove("active");
    renderTimetable();
  });

  document.getElementById("ttCancelEditBtn").addEventListener("click", resetTimetableForm);

  document.getElementById("timetableForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("ttError");
    errorEl.textContent = "";

    const id = document.getElementById("ttEntryId").value;
    const subject = document.getElementById("ttSubject").value.trim();
    const day = document.getElementById("ttDay").value;
    const start = document.getElementById("ttStart").value;
    const end = document.getElementById("ttEnd").value;
    const room = document.getElementById("ttRoom").value.trim();

    if (!subject || !day || !start || !end || !room) {
      errorEl.textContent = "Please fill in all required fields.";
      return;
    }

    const startMin = timeToMinutes(start);
    const endMin = timeToMinutes(end);
    if (endMin <= startMin) {
      errorEl.textContent = "End time must be after start time.";
      return;
    }

    // Check for overlapping classes on the same day
    const hasOverlap = state.timetable.some((entry) => {
      if (entry.id === id) return false; // Ignore self when editing
      if (entry.day !== day) return false;
      const eStart = timeToMinutes(entry.start);
      const eEnd = timeToMinutes(entry.end);
      return startMin < eEnd && endMin > eStart;
    });

    if (hasOverlap) {
      errorEl.textContent = `This time overlaps with an existing class on ${day}.`;
      return;
    }

    if (id) {
      // Update existing entry
      const index = state.timetable.findIndex((item) => item.id === id);
      if (index !== -1) {
        state.timetable[index] = { id, subject, day, start, end, room };
        showToast("Timetable entry updated!");
      }
    } else {
      // Add new entry
      state.timetable.push({
        id: generateId(),
        subject,
        day,
        start,
        end,
        room
      });
      showToast("Class added to timetable!");
    }

    selectedDay = day;
    saveToStorage(STORAGE_KEYS.TIMETABLE, state.timetable);
    resetTimetableForm();
    renderAll();
  });
}

function resetTimetableForm() {
  document.getElementById("timetableForm").reset();
  document.getElementById("ttEntryId").value = "";
  document.getElementById("ttError").textContent = "";
  document.getElementById("timetableFormTitle").textContent = "Add Class";
  document.getElementById("ttSubmitBtn").textContent = "Add to Timetable";
  document.getElementById("ttCancelEditBtn").classList.add("hidden");
}

window.editTimetableEntry = function (id) {
  const entry = state.timetable.find((item) => item.id === id);
  if (!entry) return;

  document.getElementById("ttEntryId").value = entry.id;
  document.getElementById("ttSubject").value = entry.subject;
  document.getElementById("ttDay").value = entry.day;
  document.getElementById("ttStart").value = entry.start;
  document.getElementById("ttEnd").value = entry.end;
  document.getElementById("ttRoom").value = entry.room;

  document.getElementById("timetableFormTitle").textContent = "Edit Class";
  document.getElementById("ttSubmitBtn").textContent = "Update Class";
  document.getElementById("ttCancelEditBtn").classList.remove("hidden");
  document.getElementById("ttError").textContent = "";
};

window.deleteTimetableEntry = function (id) {
  askConfirmation(
    "Delete Class",
    "Are you sure you want to remove this class from your timetable?",
    () => {
      state.timetable = state.timetable.filter((item) => item.id !== id);
      saveToStorage(STORAGE_KEYS.TIMETABLE, state.timetable);
      renderAll();
      showToast("Class removed from timetable.");
    }
  );
};

// 3. Render Study Planner
function renderPlanner() {
  const totalHours = (getCompletedStudyMinutes() / 60).toFixed(1);
  document.getElementById("totalStudyHoursBadge").textContent = `${totalHours} hrs`;

  // Populate subject dropdown for session form
  const sessSubjectSelect = document.getElementById("sessSubject");
  if (state.subjects.length === 0) {
    sessSubjectSelect.innerHTML = `<option value="">Add a subject first</option>`;
  } else {
    sessSubjectSelect.innerHTML = state.subjects
      .map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`)
      .join("");
  }

  // Render Subjects List
  const subjectsList = document.getElementById("subjectsList");
  if (state.subjects.length === 0) {
    subjectsList.innerHTML = `<div class="empty-state"><p>No subjects added yet. Add your first subject above!</p></div>`;
  } else {
    subjectsList.innerHTML = `<div class="item-list">
      ${state.subjects
        .map(
          (sub) => `
        <div class="list-item">
          <div>
            <div class="item-title">${escapeHtml(sub.name)}</div>
            <div class="item-meta">
              <span>Goal: ${sub.targetHours} hrs/week</span>
              ${sub.goal ? `<span>• ${escapeHtml(sub.goal)}</span>` : ""}
            </div>
          </div>
          <button class="btn btn-sm btn-danger" onclick="deleteSubject('${sub.id}')">Delete</button>
        </div>`
        )
        .join("")}
    </div>`;
  }

  // Render Study Sessions List
  const sessionsList = document.getElementById("sessionsList");
  if (state.sessions.length === 0) {
    sessionsList.innerHTML = `<div class="empty-state"><p>No study sessions scheduled yet.</p></div>`;
  } else {
    const sortedSessions = [...state.sessions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    sessionsList.innerHTML = `<div class="item-list">
      ${sortedSessions
        .map(
          (ses) => `
        <div class="list-item ${ses.completed ? "is-completed" : ""}">
          <div class="item-left">
            <input type="checkbox" class="checkbox-input" ${
              ses.completed ? "checked" : ""
            } onchange="toggleSessionComplete('${ses.id}')" aria-label="Mark session completed" />
            <div>
              <div class="item-title">${escapeHtml(ses.topic)}</div>
              <div class="item-meta">
                <span>${escapeHtml(ses.subject)}</span>
                <span>•</span>
                <span>${ses.duration} mins</span>
                <span>•</span>
                <span>${ses.date}</span>
              </div>
            </div>
          </div>
          <button class="btn btn-sm btn-danger" onclick="deleteSession('${ses.id}')">Delete</button>
        </div>`
        )
        .join("")}
    </div>`;
  }
}

function setupPlannerHandlers() {
  // Default session date to today
  document.getElementById("sessDate").value = getTodayISO();

  document.getElementById("subjectForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("subError");
    errorEl.textContent = "";

    const name = document.getElementById("subName").value.trim();
    const targetHours = Number(document.getElementById("subTargetHours").value);
    const goal = document.getElementById("subGoalText").value.trim();

    if (!name || !targetHours || targetHours <= 0) {
      errorEl.textContent = "Please enter a subject name and valid target hours.";
      return;
    }

    const exists = state.subjects.some(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      errorEl.textContent = "This subject already exists.";
      return;
    }

    state.subjects.push({ id: generateId(), name, targetHours, goal });
    saveToStorage(STORAGE_KEYS.SUBJECTS, state.subjects);
    document.getElementById("subjectForm").reset();
    document.getElementById("subTargetHours").value = 5;
    renderAll();
    showToast("Subject added!");
  });

  document.getElementById("sessionForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("sessError");
    errorEl.textContent = "";

    const subject = document.getElementById("sessSubject").value;
    const duration = Number(document.getElementById("sessDuration").value);
    const topic = document.getElementById("sessTopic").value.trim();
    const date = document.getElementById("sessDate").value;

    if (!subject) {
      errorEl.textContent = "Please add a subject first.";
      return;
    }
    if (!topic || !date || !duration || duration < 10) {
      errorEl.textContent = "Please enter a valid topic, date, and duration (min 10 mins).";
      return;
    }

    state.sessions.push({
      id: generateId(),
      subject,
      topic,
      duration,
      date,
      completed: false
    });

    saveToStorage(STORAGE_KEYS.SESSIONS, state.sessions);
    document.getElementById("sessionForm").reset();
    document.getElementById("sessDuration").value = 60;
    document.getElementById("sessDate").value = getTodayISO();
    renderAll();
    showToast("Study session scheduled!");
  });
}

window.deleteSubject = function (id) {
  askConfirmation(
    "Delete Subject",
    "Are you sure you want to delete this subject?",
    () => {
      state.subjects = state.subjects.filter((s) => s.id !== id);
      saveToStorage(STORAGE_KEYS.SUBJECTS, state.subjects);
      renderAll();
      showToast("Subject deleted.");
    }
  );
};

window.toggleSessionComplete = function (id) {
  const ses = state.sessions.find((s) => s.id === id);
  if (!ses) return;
  ses.completed = !ses.completed;
  saveToStorage(STORAGE_KEYS.SESSIONS, state.sessions);
  renderAll();
  showToast(ses.completed ? "Study session completed!" : "Session marked incomplete.");
};

window.deleteSession = function (id) {
  askConfirmation(
    "Delete Study Session",
    "Are you sure you want to delete this study session?",
    () => {
      state.sessions = state.sessions.filter((s) => s.id !== id);
      saveToStorage(STORAGE_KEYS.SESSIONS, state.sessions);
      renderAll();
      showToast("Study session deleted.");
    }
  );
};

// 4. Render Task Manager
function renderTasks() {
  const tasksList = document.getElementById("tasksList");
  const todayISO = getTodayISO();

  let filtered = state.tasks;
  if (currentTaskFilter === "pending") {
    filtered = state.tasks.filter((t) => !t.completed);
  } else if (currentTaskFilter === "completed") {
    filtered = state.tasks.filter((t) => t.completed);
  }

  // Sort: incomplete first, then by due date
  filtered = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  document.getElementById("taskCountBadge").textContent = `${filtered.length} task${
    filtered.length === 1 ? "" : "s"
  }`;

  if (filtered.length === 0) {
    tasksList.innerHTML = `<div class="empty-state"><p>No ${
      currentTaskFilter === "all" ? "" : currentTaskFilter + " "
    }tasks found.</p></div>`;
    return;
  }

  tasksList.innerHTML = `<div class="item-list">
    ${filtered
      .map((task) => {
        const isOverdue = !task.completed && task.dueDate < todayISO;
        const priorityClass = `badge-${task.priority.toLowerCase()}`;
        return `
        <div class="list-item ${task.completed ? "is-completed" : ""} ${
          isOverdue ? "is-overdue" : ""
        }">
          <div class="item-left">
            <input type="checkbox" class="checkbox-input" ${
              task.completed ? "checked" : ""
            } onchange="toggleTaskComplete('${task.id}')" aria-label="Mark task completed" />
            <div>
              <div class="item-title">${escapeHtml(task.title)}</div>
              <div class="item-meta">
                <span>${escapeHtml(task.type)}</span>
                <span>•</span>
                <span>${escapeHtml(task.subject)}</span>
                <span>•</span>
                <span>Due: ${task.dueDate}</span>
              </div>
            </div>
          </div>
          <div class="item-actions">
            ${isOverdue ? '<span class="badge badge-overdue">Overdue</span>' : ""}
            <span class="badge ${priorityClass}">${task.priority}</span>
            <button class="btn btn-sm btn-danger" onclick="deleteTask('${task.id}')">Delete</button>
          </div>
        </div>`;
      })
      .join("")}
  </div>`;
}

function setupTaskHandlers() {
  document.getElementById("taskDue").value = getTodayISO();

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTaskFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTasks();
    });
  });

  document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("taskError");
    errorEl.textContent = "";

    const title = document.getElementById("taskTitle").value.trim();
    const type = document.getElementById("taskType").value;
    const subject = document.getElementById("taskSubject").value.trim();
    const dueDate = document.getElementById("taskDue").value;
    const priority = document.getElementById("taskPriority").value;

    if (!title || !subject || !dueDate) {
      errorEl.textContent = "Please fill in the task title, subject, and due date.";
      return;
    }

    state.tasks.push({
      id: generateId(),
      title,
      type,
      subject,
      dueDate,
      priority,
      completed: false
    });

    saveToStorage(STORAGE_KEYS.TASKS, state.tasks);
    document.getElementById("taskForm").reset();
    document.getElementById("taskDue").value = getTodayISO();
    document.getElementById("taskPriority").value = "Medium";
    renderAll();
    showToast("Task added successfully!");
  });
}

window.toggleTaskComplete = function (id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveToStorage(STORAGE_KEYS.TASKS, state.tasks);
  renderAll();
  showToast(task.completed ? "Task completed! Great job!" : "Task marked pending.");
};

window.deleteTask = function (id) {
  askConfirmation(
    "Delete Task",
    "Are you sure you want to delete this task?",
    () => {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveToStorage(STORAGE_KEYS.TASKS, state.tasks);
      renderAll();
      showToast("Task deleted.");
    }
  );
};

// 5. Render Exam Countdown
function renderExams() {
  const examsList = document.getElementById("examsList");
  if (state.exams.length === 0) {
    examsList.innerHTML = `<div class="empty-state"><p>No exams added yet. Add your upcoming exams to start counting down!</p></div>`;
    return;
  }

  const sorted = [...state.exams].sort((a, b) => new Date(a.date) - new Date(b.date));
  examsList.innerHTML = `<div class="item-list">
    ${sorted
      .map((ex) => {
        const days = getDaysRemaining(ex.date);
        let badgeText = `${days} days left`;
        let badgeClass = "badge-soft";
        if (days < 0) {
          badgeText = "Passed";
          badgeClass = "badge-low";
        } else if (days === 0) {
          badgeText = "Today!";
          badgeClass = "badge-high";
        } else if (days === 1) {
          badgeText = "1 day left";
          badgeClass = "badge-high";
        } else if (days <= 3) {
          badgeClass = "badge-high";
        }

        return `
        <div class="list-item">
          <div>
            <div class="item-title">${escapeHtml(ex.name)}</div>
            <div class="item-meta">
              <span>${escapeHtml(ex.subject)}</span>
              <span>•</span>
              <span>Date: ${ex.date}</span>
            </div>
          </div>
          <div class="item-actions">
            <span class="badge ${badgeClass}">${badgeText}</span>
            <button class="btn btn-sm btn-danger" onclick="deleteExam('${ex.id}')">Delete</button>
          </div>
        </div>`;
      })
      .join("")}
  </div>`;
}

function setupExamHandlers() {
  document.getElementById("examDate").value = getOffsetDateISO(7);

  document.getElementById("examForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("examError");
    errorEl.textContent = "";

    const name = document.getElementById("examName").value.trim();
    const subject = document.getElementById("examSubject").value.trim();
    const date = document.getElementById("examDate").value;

    if (!name || !subject || !date) {
      errorEl.textContent = "Please fill in all exam details.";
      return;
    }

    state.exams.push({ id: generateId(), name, subject, date });
    saveToStorage(STORAGE_KEYS.EXAMS, state.exams);
    document.getElementById("examForm").reset();
    document.getElementById("examDate").value = getOffsetDateISO(7);
    renderAll();
    showToast("Exam added to countdown!");
  });
}

window.deleteExam = function (id) {
  askConfirmation(
    "Delete Exam",
    "Are you sure you want to remove this exam?",
    () => {
      state.exams = state.exams.filter((e) => e.id !== id);
      saveToStorage(STORAGE_KEYS.EXAMS, state.exams);
      renderAll();
      showToast("Exam removed.");
    }
  );
};

// 6. Focus Timer (Pomodoro)
function updateTimerDisplay() {
  const mins = Math.floor(timerState.remainingSeconds / 60);
  const secs = timerState.remainingSeconds % 60;
  document.getElementById("timerClock").textContent = `${String(mins).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}`;

  // Update SVG progress ring
  const circumference = 2 * Math.PI * 98; // r = 98
  const ratio = timerState.remainingSeconds / timerState.totalSeconds;
  const offset = circumference * (1 - ratio);
  document.getElementById("timerRingProgress").style.strokeDashoffset = offset;
}

function renderPomodoroCount() {
  document.getElementById("pomodoroCount").textContent = state.pomodoro.count || 0;
}

function setupTimerHandlers() {
  const startBtn = document.getElementById("timerStartBtn");
  const pauseBtn = document.getElementById("timerPauseBtn");
  const resetBtn = document.getElementById("timerResetBtn");

  // Mode buttons (25m Focus, 5m Short Break, 15m Long Break)
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      pauseTimer();
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const minutes = Number(btn.dataset.minutes);
      timerState.mode = btn.dataset.mode;
      timerState.totalSeconds = minutes * 60;
      timerState.remainingSeconds = minutes * 60;

      const labels = {
        focus: "Focus Session",
        short: "Short Break",
        long: "Long Break"
      };
      document.getElementById("timerModeLabel").textContent = labels[timerState.mode];
      updateTimerDisplay();
    });
  });

  function startTimer() {
    if (timerState.isRunning) return;
    timerState.isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;

    timerState.intervalId = setInterval(() => {
      if (timerState.remainingSeconds > 0) {
        timerState.remainingSeconds -= 1;
        updateTimerDisplay();
      } else {
        pauseTimer();
        if (timerState.mode === "focus") {
          state.pomodoro.date = getTodayISO();
          state.pomodoro.count = (state.pomodoro.count || 0) + 1;
          saveToStorage(STORAGE_KEYS.POMODORO, state.pomodoro);
          renderAll();
          showToast("Focus session complete! Time for a break.");
        } else {
          showToast("Break finished! Ready to focus again?");
        }
      }
    }, 1000);
  }

  function pauseTimer() {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
  }

  function resetTimer() {
    pauseTimer();
    timerState.remainingSeconds = timerState.totalSeconds;
    updateTimerDisplay();
  }

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  resetBtn.addEventListener("click", resetTimer);

  updateTimerDisplay();
}

// 7. Render Progress Tracker
function renderProgress() {
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const taskRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const completedAssignments = state.tasks.filter(
    (t) => t.completed && t.type === "Assignment"
  ).length;
  const weeklyHours = (getCompletedStudyMinutes() / 60).toFixed(1);

  document.getElementById("progTaskRate").textContent = `${taskRate}%`;
  document.getElementById("progWeeklyHours").textContent = `${weeklyHours} hrs`;
  document.getElementById("progCompletedAssignments").textContent = completedAssignments;

  // Weekly Study Hours Bar Chart (Mon - Sun)
  const hoursByDay = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
    Sun: 0
  };
  const shortDayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  state.sessions
    .filter((s) => s.completed)
    .forEach((s) => {
      const d = new Date(s.date + "T00:00:00");
      const label = shortDayNames[d.getDay()];
      if (hoursByDay[label] !== undefined) {
        hoursByDay[label] += Number(s.duration || 0) / 60;
      }
    });

  // Include today's Pomodoro minutes in today's bar
  const todayShort = shortDayNames[new Date().getDay()];
  hoursByDay[todayShort] += ((state.pomodoro.count || 0) * 25) / 60;

  const maxHours = Math.max(2, ...Object.values(hoursByDay));
  const chartContainer = document.getElementById("weeklyHoursChart");
  const orderedDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  chartContainer.innerHTML = orderedDays
    .map((day) => {
      const hrs = hoursByDay[day];
      const heightPct = Math.round((hrs / maxHours) * 100);
      return `
      <div class="bar-col">
        <span class="bar-value">${hrs.toFixed(1)}h</span>
        <div class="bar-track">
          <div class="bar-fill" style="height: ${heightPct}%"></div>
        </div>
        <span class="bar-label">${day}</span>
      </div>`;
    })
    .join("");

  // Subject-wise Progress Bars
  const subjectProgressEl = document.getElementById("subjectProgressChart");
  if (state.subjects.length === 0) {
    subjectProgressEl.innerHTML = `<div class="empty-state"><p>Add subjects in the Study Planner to see subject-wise progress.</p></div>`;
  } else {
    subjectProgressEl.innerHTML = state.subjects
      .map((sub) => {
        const doneMinutes = state.sessions
          .filter((s) => s.completed && s.subject === sub.name)
          .reduce((sum, s) => sum + Number(s.duration || 0), 0);
        const doneHours = doneMinutes / 60;
        const pct = Math.min(100, Math.round((doneHours / sub.targetHours) * 100));

        return `
        <div class="subject-progress-row">
          <div class="subject-progress-top">
            <strong>${escapeHtml(sub.name)}</strong>
            <span>${doneHours.toFixed(1)} / ${sub.targetHours} hrs (${pct}%)</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>`;
      })
      .join("");
  }
}

// 8. Settings
function renderSettings() {
  document.getElementById("settingName").value = state.settings.name || "Student";
  document.getElementById("settingWeeklyGoal").value = state.settings.weeklyGoalHours || 20;
}

function setupSettingsHandlers() {
  document.getElementById("settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("settingsError");
    errorEl.textContent = "";

    const name = document.getElementById("settingName").value.trim();
    const weeklyGoalHours = Number(document.getElementById("settingWeeklyGoal").value);

    if (!name || !weeklyGoalHours || weeklyGoalHours <= 0) {
      errorEl.textContent = "Please enter a valid name and weekly goal.";
      return;
    }

    state.settings = { name, weeklyGoalHours };
    saveToStorage(STORAGE_KEYS.SETTINGS, state.settings);
    renderAll();
    showToast("Settings saved!");
  });

  document.getElementById("btnLoadSample").addEventListener("click", () => {
    askConfirmation(
      "Load Sample Data",
      "This will replace your current data with sample classes, tasks, and exams. Continue?",
      () => {
        loadSampleData();
        renderAll();
        showToast("Sample data loaded!");
      }
    );
  });

  document.getElementById("btnClearData").addEventListener("click", () => {
    askConfirmation(
      "Clear All Data",
      "Are you sure you want to delete all timetable entries, tasks, subjects, and exams? This cannot be undone.",
      () => {
        state.timetable = [];
        state.subjects = [];
        state.sessions = [];
        state.tasks = [];
        state.exams = [];
        state.pomodoro = { date: getTodayISO(), count: 0 };
        saveAllState();
        renderAll();
        showToast("All data cleared.");
      }
    );
  });
}

// ---------- Modal & App Initialization ----------

function setupModalHandlers() {
  document.getElementById("confirmCancelBtn").addEventListener("click", closeConfirmModal);
  document.getElementById("confirmOkBtn").addEventListener("click", () => {
    if (typeof confirmCallback === "function") {
      confirmCallback();
    }
    closeConfirmModal();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeData();
  setupNavigation();
  setupTimetableHandlers();
  setupPlannerHandlers();
  setupTaskHandlers();
  setupExamHandlers();
  setupTimerHandlers();
  setupSettingsHandlers();
  setupModalHandlers();
  renderAll();
});
