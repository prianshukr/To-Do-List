let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let timerInterval;
let workDuration = 25 * 60;
let breakDuration = 5 * 60;
let timeLeft = workDuration;
let pomodoroRunning = false;
let onBreak = false;

document.getElementById("task-input").addEventListener("keypress", function (e) {
  if (e.key === "Enter") addTask();
});

document.getElementById("theme-toggle").addEventListener("change", () => {
  document.body.classList.toggle("dark");
});

const quotes = [
  "Do something today your future self will thank you for.",
  "Focus on being productive instead of busy.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Don’t watch the clock; do what it does. Keep going.",
  "Discipline is the bridge between goals and accomplishment.",
];

function updateQuote() {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  document.getElementById("quote-box").textContent = quote;
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  const text = document.getElementById("task-input").value.trim();
  const dueDate = document.getElementById("due-date").value;
  const priority = document.getElementById("priority").value;
  const category = document.getElementById("category").value;
  if (!text) return;

  tasks.push({ text, done: false, dueDate, priority, category });
  document.getElementById("task-input").value = "";
  saveTasks();
  renderTasks();
  updateQuote();
}

function renderTasks() {
  const taskList = document.getElementById("task-list");
  taskList.innerHTML = "";
  const filterCategory = document.getElementById("filter-category").value;
  const sortPriority = document.getElementById("sort-priority").value;

  let filteredTasks = [...tasks];

  if (filterCategory !== "All") {
    filteredTasks = filteredTasks.filter(t => t.category === filterCategory);
  }

  if (sortPriority === "High") {
    const order = { High: 1, Medium: 2, Low: 3 };
    filteredTasks.sort((a, b) => order[a.priority] - order[b.priority]);
  }

  filteredTasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.done ? "completed" : ""}`;
    li.innerHTML = `
      <span>${task.text} 
        <small>(${task.priority}, ${task.category}, ${task.dueDate || "No due date"})</small>
      </span>
      <div class="task-buttons">
        <button onclick="toggleTask(${index})">✔</button>
        <button onclick="editTask(${index})">✏️</button>
        <button onclick="deleteTask(${index})">🗑</button>
      </div>`;
    taskList.appendChild(li);
  });

  updateProgress();
  updateAnalytics();
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  saveTasks();
  renderTasks();
}

function editTask(index) {
  const newText = prompt("Edit your task:", tasks[index].text);
  if (newText) {
    tasks[index].text = newText.trim();
    saveTasks();
    renderTasks();
  }
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

function updateProgress() {
  const completed = tasks.filter(t => t.done).length;
  const percent = tasks.length ? (completed / tasks.length) * 100 : 0;
  document.getElementById("progress-bar").value = percent;
}

function updateAnalytics() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const pending = total - completed;

  document.getElementById("total-tasks").textContent = total;
  document.getElementById("completed-tasks").textContent = completed;
  document.getElementById("pending-tasks").textContent = pending;
}

// Pomodoro Functions
function startPomodoro() {
  if (pomodoroRunning) return;

  const workInput = parseInt(document.getElementById("work-time").value) || 25;
  const breakInput = parseInt(document.getElementById("break-time").value) || 5;

  workDuration = workInput * 60;
  breakDuration = breakInput * 60;
  timeLeft = onBreak ? breakDuration : workDuration;

  pomodoroRunning = true;
  timerInterval = setInterval(() => {
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      pomodoroRunning = false;
      onBreak = !onBreak;
      alert(onBreak ? "Take a break!" : "Back to work!");
      startPomodoro(); // auto restart
    } else {
      timeLeft--;
      updateTimerDisplay();
    }
  }, 1000);
}

function resetPomodoro() {
  clearInterval(timerInterval);
  pomodoroRunning = false;
  onBreak = false;
  const workInput = parseInt(document.getElementById("work-time").value) || 25;
  workDuration = workInput * 60;
  timeLeft = workDuration;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  document.getElementById("timer").textContent =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Task Reminder
function checkReminders() {
  const now = new Date();
  const pendingTasks = tasks.filter(t => !t.done);

  if (pendingTasks.length > 0) {
    const dueTasks = pendingTasks
      .filter(t => t.dueDate && new Date(t.dueDate) <= now)
      .sort((a, b) => a.priority.localeCompare(b.priority));

    const task = dueTasks[0] || pendingTasks[0];
    if (task) {
      showNotification(`Reminder: "${task.text}" (${task.priority})`);
    }
  }
}

function showNotification(message) {
  if (Notification.permission === "granted") {
    new Notification("🛎️ Task Reminder", { body: message });
  }
}

if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

setInterval(checkReminders, 60000); // every 1 minute

// Init
updateQuote();
renderTasks();
updateTimerDisplay();
