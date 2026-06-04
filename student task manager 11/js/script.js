// ==========================================
// DB SYSTEM & SCHEMA MIGRATION
// ==========================================
function getTasks() {
    let raw = localStorage.getItem("tasks");
    if (!raw) return [];
    
    try {
        let parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed;
        } else {
            // Migration script for old database structure keyed by date
            let migrated = [];
            Object.keys(parsed).forEach(date => {
                parsed[date].forEach(t => {
                    migrated.push({
                        id: Date.now() + Math.random(),
                        text: t.text,
                        date: date,
                        time: "23:59",
                        category: "Personal",
                        priority: "Medium",
                        status: t.status || "pending"
                    });
                });
            });
            localStorage.setItem("tasks", JSON.stringify(migrated));
            return migrated;
        }
    } catch (e) {
        console.error("Database corruption detected. Initializing clean array.", e);
        return [];
    }
}

function saveTasks(tasksList) {
    localStorage.setItem("tasks", JSON.stringify(tasksList));
}

// ==========================================
// REGISTRATION PORTAL & SWITCHER
// ==========================================
function showForm(type, event) {
    if (event) event.preventDefault();

    // Clear messages
    const errorEl = document.getElementById("error");
    const successEl = document.getElementById("success-msg");
    if (errorEl) errorEl.innerText = "";
    if (successEl) successEl.innerText = "";

    // Hide forms
    const fl = document.getElementById("form-login");
    const fr = document.getElementById("form-register");
    const ff = document.getElementById("form-forgot");
    
    if (fl) fl.classList.add("d-none");
    if (fr) fr.classList.add("d-none");
    if (ff) ff.classList.add("d-none");

    // Reset tab links
    const tabs = ["login", "register", "forgot"];
    tabs.forEach(t => {
        const el = document.getElementById("tab-" + t);
        if (el) {
            el.classList.remove("active");
            el.style.color = "#CCC";
            el.style.borderBottom = "none";
        }
    });

    // Show active
    const activeForm = document.getElementById("form-" + type);
    if (activeForm) activeForm.classList.remove("d-none");
    
    const activeTab = document.getElementById("tab-" + type);
    if (activeTab) {
        activeTab.classList.add("active");
        activeTab.style.color = "#FFD700";
        activeTab.style.borderBottom = "2px solid #FFD700";
    }
}

function login() {
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;
    const errorEl = document.getElementById("error");
    if (errorEl) errorEl.innerText = "";

    let loginSuccess = false;

    if (user === "student" && pass === "12345") {
        loginSuccess = true;
    } else {
        const storedUser = localStorage.getItem("user_acc_" + user);
        if (storedUser) {
            const userData = JSON.parse(storedUser);
            if (userData.password === pass) {
                loginSuccess = true;
            }
        }
    }

    if (loginSuccess) {
        const overlay = document.getElementById("welcome-overlay");
        if (overlay) overlay.classList.remove("d-none");

        localStorage.setItem("loggedIn", "true");

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 2000);
    } else {
        if (errorEl) errorEl.innerText = "Invalid credentials. Try again.";
    }
}

function register() {
    const user = document.getElementById("reg-username").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const pass = document.getElementById("reg-password").value;
    const confirmPass = document.getElementById("reg-confirm-password").value;

    const errorEl = document.getElementById("error");
    const successEl = document.getElementById("success-msg");
    if (errorEl) errorEl.innerText = "";
    if (successEl) successEl.innerText = "";

    if (!user || !email || !pass) {
        if (errorEl) errorEl.innerText = "Please fill out all fields.";
        return;
    }

    if (user.toLowerCase() === "student" || localStorage.getItem("user_acc_" + user)) {
        if (errorEl) errorEl.innerText = "Avatar name is already registered.";
        return;
    }

    if (pass !== confirmPass) {
        if (errorEl) errorEl.innerText = "Passwords do not match.";
        return;
    }

    const newUser = { email: email, password: pass };
    localStorage.setItem("user_acc_" + user, JSON.stringify(newUser));

    document.getElementById("reg-username").value = "";
    document.getElementById("reg-email").value = "";
    document.getElementById("reg-password").value = "";
    document.getElementById("reg-confirm-password").value = "";

    if (successEl) successEl.innerText = "Avatar created! Redirecting to login...";
    
    setTimeout(() => {
        showForm("login");
        const userField = document.getElementById("username");
        if (userField) userField.value = user;
    }, 1500);
}

function forgotPassword() {
    const email = document.getElementById("forgot-email").value.trim();
    const errorEl = document.getElementById("error");
    const successEl = document.getElementById("success-msg");
    if (errorEl) errorEl.innerText = "";
    if (successEl) successEl.innerText = "";

    if (!email) {
        if (errorEl) errorEl.innerText = "Please enter your registered email.";
        return;
    }

    if (email.toLowerCase() === "student@oasis.com") {
        if (successEl) successEl.innerText = "DECRYPTION SUCCESS! Demo passcode is '12345'.";
        return;
    }

    let matchedUser = null;
    let matchedPass = null;

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith("user_acc_")) {
            const userData = JSON.parse(localStorage.getItem(key));
            if (userData.email === email) {
                matchedUser = key.substring(9);
                matchedPass = userData.password;
                break;
            }
        }
    }

    if (matchedUser) {
        if (successEl) successEl.innerText = `DECRYPTION SUCCESS!\nPasscode for Avatar '${matchedUser}' is: "${matchedPass}"`;
    } else {
        if (errorEl) errorEl.innerText = "Email address not linked to any registered avatar.";
    }
}

function logout() {
    localStorage.removeItem("loggedIn");
    window.location.href = "index.html";
}

// ==========================================
// LEVEL & EXPERIENCE (XP) ENGINE
// ==========================================
function getXP() {
    return parseInt(localStorage.getItem("userXP") || "0", 10);
}

function addXP(amount) {
    let currentXP = getXP();
    let oldLevel = Math.floor(currentXP / 1000) + 1;
    let newXP = currentXP + amount;
    let newLevel = Math.floor(newXP / 1000) + 1;

    localStorage.setItem("userXP", newXP.toString());

    if (newLevel > oldLevel) {
        // Level up trigger!
        triggerLevelUp(newLevel);
    }
    updateLevelIndicators();
}

function updateLevelIndicators() {
    const xp = getXP();
    const level = Math.floor(xp / 1000) + 1;
    const progress = xp % 1000;

    const levelBadge = document.getElementById("levelBadge");
    if (levelBadge) {
        levelBadge.innerText = "Level " + level;
    }

    const xpProgressBar = document.getElementById("xp-progress-bar");
    if (xpProgressBar) {
        xpProgressBar.style.width = (progress / 10) + "%";
    }

    const xpProgressText = document.getElementById("xp-progress-text");
    if (xpProgressText) {
        xpProgressText.innerText = `${progress} / 1000 XP`;
    }
}

function triggerLevelUp(levelNum) {
    // Play synthesis chord chime (degree student Web Audio)
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioCtx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.frequency.setValueAtTime(freq, now + i * 0.1);
            gain.gain.setValueAtTime(0.1, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.4);
        });
    } catch(e) {
        console.log("Audio block", e);
    }

    // Explode Confetti
    confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 }
    });

    alert(`🏆 LEVEL UP! You reached Level ${levelNum}! Keep up the academic grind.`);
}

// ==========================================
// REAL-TIME MALAYSIA CLOCK
// ==========================================
function updateClock() {
    const clockElement = document.getElementById("clock");
    if (clockElement) {
        const now = new Date();
        const options = {
            timeZone: 'Asia/Kuala_Lumpur',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        };
        const timeString = now.toLocaleTimeString('en-US', options);
        clockElement.innerText = "MYT: " + timeString;
    }
}
setInterval(updateClock, 1000);
updateClock();

// ==========================================
// PRODUCTIVITY POMODORO TIMER
// ==========================================
let timerInterval = null;
let timeLeft = 25 * 60; // 25 mins
let timerRunning = false;
let timerMode = 'work';

function updateTimerDisplay() {
    const display = document.getElementById("pomodoro-timer-display");
    if (!display) return;
    
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    display.innerText = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function setTimerMode(mode) {
    if (timerRunning) {
        clearInterval(timerInterval);
        timerRunning = false;
        const toggleBtn = document.getElementById("timer-toggle-btn");
        if (toggleBtn) toggleBtn.innerHTML = `<i class="fas fa-play me-1"></i> Start`;
    }

    timerMode = mode;
    
    const workBtn = document.getElementById("pomo-work-btn");
    const breakBtn = document.getElementById("pomo-break-btn");
    const statusBadge = document.getElementById("timer-status-badge");

    if (mode === 'work') {
        timeLeft = 25 * 60;
        if (workBtn) workBtn.classList.add("active");
        if (breakBtn) breakBtn.classList.remove("active");
        if (statusBadge) {
            statusBadge.innerText = "WORK";
            statusBadge.className = "badge bg-info text-dark font-monospace";
        }
    } else {
        timeLeft = 5 * 60;
        if (workBtn) workBtn.classList.remove("active");
        if (breakBtn) breakBtn.classList.add("active");
        if (statusBadge) {
            statusBadge.innerText = "BREAK";
            statusBadge.className = "badge bg-success font-monospace";
        }
    }
    updateTimerDisplay();
}

function toggleTimer() {
    const toggleBtn = document.getElementById("timer-toggle-btn");
    
    if (timerRunning) {
        // Pause
        clearInterval(timerInterval);
        timerRunning = false;
        if (toggleBtn) toggleBtn.innerHTML = `<i class="fas fa-play me-1"></i> Start`;
    } else {
        // Start
        timerRunning = true;
        if (toggleBtn) toggleBtn.innerHTML = `<i class="fas fa-pause me-1"></i> Pause`;
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerRunning = false;
                if (toggleBtn) toggleBtn.innerHTML = `<i class="fas fa-play me-1"></i> Start`;
                
                // Focus session complete triggers sound & award
                handleTimerCompletion();
            }
        }, 1000);
    }
}

function resetTimer() {
    setTimerMode(timerMode);
}

function handleTimerCompletion() {
    // Play synth success chime
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880.00, now); // A5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
    } catch(e) { }

    confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
    });

    if (timerMode === 'work') {
        let count = parseInt(localStorage.getItem("focusSessionsCount") || "0", 10);
        count++;
        localStorage.setItem("focusSessionsCount", count.toString());

        addXP(100);
        alert("🎯 Focus Session Complete! +100 XP awarded to your user account. Take a break.");
        checkAchievements();
    } else {
        alert("☕ Break Complete! Get back to the task list.");
    }
    
    resetTimer();
    updateKPIs();
}

// ==========================================
// STATS & KPI CALCULATION ENGINE
// ==========================================
function updateKPIs() {
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === "done").length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const focusCount = localStorage.getItem("focusSessionsCount") || "0";

    const kpiTotal = document.getElementById("kpi-total-tasks");
    const kpiCompleted = document.getElementById("kpi-completed-tasks");
    const kpiRate = document.getElementById("kpi-completion-rate");
    const kpiFocus = document.getElementById("kpi-focus-hours");

    if (kpiTotal) kpiTotal.innerText = total;
    if (kpiCompleted) kpiCompleted.innerText = completed;
    if (kpiRate) kpiRate.innerText = rate + "%";
    if (kpiFocus) kpiFocus.innerText = focusCount;
}

// ==========================================
// ANALYTICS CHARTING (CHART.JS BINDINGS)
// ==========================================
let analyticsChartInstance = null;

function renderAnalyticsChart() {
    const canvasEl = document.getElementById("degreeAnalyticsChart");
    if (!canvasEl) return;

    const tasks = getTasks();
    const categories = ["Assignment", "Study", "Project", "Exam", "Personal"];
    
    // Group completed and pending counts by category
    const completedData = [0, 0, 0, 0, 0];
    const pendingData = [0, 0, 0, 0, 0];

    tasks.forEach(t => {
        const catIdx = categories.indexOf(t.category);
        if (catIdx !== -1) {
            if (t.status === "done") {
                completedData[catIdx]++;
            } else {
                pendingData[catIdx]++;
            }
        }
    });

    if (analyticsChartInstance) {
        analyticsChartInstance.destroy();
    }

    analyticsChartInstance = new Chart(canvasEl, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [
                {
                    label: 'Completed Tasks',
                    data: completedData,
                    backgroundColor: 'rgba(0, 255, 136, 0.4)',
                    borderColor: '#00ff88',
                    borderWidth: 2,
                    borderRadius: 4
                },
                {
                    label: 'Pending Tasks',
                    data: pendingData,
                    backgroundColor: 'rgba(255, 193, 7, 0.4)',
                    borderColor: '#ffc107',
                    borderWidth: 2,
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#FFD700' }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.08)' },
                    ticks: { color: '#FFF' }
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.08)' },
                    ticks: { 
                        color: '#FFF',
                        stepSize: 1,
                        beginAtZero: true
                    }
                }
            }
        }
    });
}

// ==========================================
// TASKS CRUD & DYNAMIC RENDER WORKSPACE
// ==========================================
function addTask() {
    const textInput = document.getElementById("taskText");
    const dateInput = document.getElementById("taskDate");
    const timeInput = document.getElementById("taskTime");
    const catInput = document.getElementById("taskCategory");
    const priInput = document.getElementById("taskPriority");

    if (!textInput || !dateInput || !timeInput) return;

    const text = textInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const category = catInput.value;
    const priority = priInput.value;

    if (!text || !date || !time) {
        alert("Please enter task details, date and time target.");
        return;
    }

    let tasks = getTasks();
    tasks.push({
        id: Date.now() + Math.random(),
        text: text,
        date: date,
        time: time,
        category: category,
        priority: priority,
        status: "pending"
    });

    saveTasks(tasks);
    
    // Clear description
    textInput.value = "";

    // Confetti firecrackers
    confetti({
        particleCount: 15,
        spread: 30,
        origin: { y: 0.8 }
    });

    if (window.location.pathname.includes("task.html")) {
        loadTaskList();
    } else {
        showTodayTasks();
        updateKPIs();
        renderAnalyticsChart();
    }
}

// Search, Filter, Sort State
let isSortDateAsc = true;

function loadTaskList() {
    const list = document.getElementById("taskList");
    if (!list) return;
    list.innerHTML = "";

    let tasks = getTasks();

    // Sync task count
    const badgeCount = document.getElementById("taskCountBadge");
    if (badgeCount) badgeCount.innerText = tasks.length + " tasks";

    // Grab values
    const query = (document.getElementById("searchKeyword")?.value || "").toLowerCase();
    const catFilter = document.getElementById("filterCategory")?.value || "All";
    const priFilter = document.getElementById("filterPriority")?.value || "All";
    const statusFilter = document.getElementById("filterStatus")?.value || "All";

    // Filtering logic
    let filtered = tasks.filter(t => {
        const textMatch = t.text.toLowerCase().includes(query);
        const catMatch = catFilter === "All" || t.category === catFilter;
        const priMatch = priFilter === "All" || t.priority === priFilter;
        const statusMatch = statusFilter === "All" || t.status === statusFilter;
        return textMatch && catMatch && priMatch && statusMatch;
    });

    // Sorting logic (Date & Time)
    filtered.sort((a, b) => {
        let valA = new Date(a.date + "T" + a.time);
        let valB = new Date(b.date + "T" + b.time);
        return isSortDateAsc ? valA - valB : valB - valA;
    });

    if (filtered.length === 0) {
        list.innerHTML = `<li class="list-group-item text-muted bg-transparent border-secondary border-opacity-25 py-3 text-center">No tasks found matching filter settings.</li>`;
        return;
    }

    filtered.forEach(task => {
        const li = document.createElement("li");
        li.className = "list-group-item d-flex flex-wrap justify-content-between align-items-center bg-transparent text-light border-secondary border-opacity-25 py-3";
        
        let priorityClass = "priority-medium";
        if (task.priority === "High") priorityClass = "priority-high";
        else if (task.priority === "Low") priorityClass = "priority-low";

        const isChecked = task.status === "done";
        
        li.innerHTML = `
            <div class="d-flex align-items-center gap-3">
                <input class="task-item-checkbox" type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleTaskStatus(${task.id})">
                <div class="${isChecked ? 'task-done opacity-50' : ''}">
                    <strong style="font-size: 1.05rem; color: #FFF;">${task.text}</strong>
                    <div class="mt-1 d-flex flex-wrap gap-2 align-items-center">
                        <span class="category-badge">${task.category}</span>
                        <span class="priority-badge ${priorityClass}">${task.priority}</span>
                        <small class="text-secondary font-monospace"><i class="far fa-clock me-1"></i>Due: ${task.date} [${task.time}]</small>
                    </div>
                </div>
            </div>
            <div class="mt-2 mt-sm-0">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
        list.appendChild(li);
    });
}

function filterTasks() {
    loadTaskList();
}

function toggleSortDate() {
    isSortDateAsc = !isSortDateAsc;
    const icon = document.getElementById("sort-date-icon");
    if (icon) {
        icon.innerHTML = isSortDateAsc 
            ? `<i class="fas fa-sort-amount-down me-1"></i>` 
            : `<i class="fas fa-sort-amount-up me-1"></i>`;
    }
    loadTaskList();
}

function toggleTaskStatus(id) {
    let tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (task.status !== "done") {
        task.status = "done";
        // Calculate awards
        let xpAward = 150; // Medium
        if (task.priority === "High") xpAward = 300;
        else if (task.priority === "Low") xpAward = 50;

        addXP(xpAward);
        
        confetti({
            particleCount: 60,
            spread: 50,
            origin: { y: 0.6 }
        });
    } else {
        task.status = "pending";
    }

    saveTasks(tasks);
    
    if (window.location.pathname.includes("task.html")) {
        loadTaskList();
    } else {
        showTodayTasks();
        updateKPIs();
        renderAnalyticsChart();
    }
    checkAchievements();
}

function deleteTask(id) {
    let tasks = getTasks();
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(tasks);
    loadTaskList();
}

function showTodayTasks() {
    const list = document.getElementById("todayTasks");
    if (!list) return;
    list.innerHTML = "";

    const today = new Date().toISOString().split("T")[0];
    const tasks = getTasks();
    const todays = tasks.filter(t => t.date === today);

    if (todays.length === 0) {
        list.innerHTML = `<li class="list-group-item text-muted bg-transparent border-0 py-3 text-center">No tasks scheduled for today. Complete other goals or click Planner to schedule new items!</li>`;
        return;
    }

    todays.forEach(task => {
        const li = document.createElement("li");
        li.className = "list-group-item bg-transparent text-light border-secondary border-opacity-25 d-flex justify-content-between align-items-center py-3";
        const isDone = task.status === "done";
        
        let priorityClass = "priority-medium";
        if (task.priority === "High") priorityClass = "priority-high";
        else if (task.priority === "Low") priorityClass = "priority-low";

        li.innerHTML = `
            <div class="${isDone ? 'task-done opacity-50' : ''}">
                <strong style="color: #FFF;">${task.text}</strong>
                <div class="mt-1">
                    <span class="category-badge py-0" style="font-size:0.65rem;">${task.category}</span>
                    <span class="priority-badge py-0 ${priorityClass}" style="font-size:0.65rem;">${task.priority}</span>
                    <small class="text-secondary font-monospace ms-2" style="font-size:0.7rem;"><i class="far fa-clock"></i> ${task.time}</small>
                </div>
            </div>
            <span class="badge ${isDone ? 'bg-success' : 'bg-warning text-dark'} font-monospace text-uppercase" style="font-size:0.7rem;">
                ${isDone ? 'Done' : 'Pending'}
            </span>
        `;
        list.appendChild(li);
    });
}

// ==========================================
// ACHIEVEMENT & BADGES ENGINE
// ==========================================
function checkAchievements() {
    const tasks = getTasks();
    const completedCount = tasks.filter(t => t.status === "done").length;
    const focusCount = parseInt(localStorage.getItem("focusSessionsCount") || "0", 10);
    const exported = localStorage.getItem("exportedDB") === "true";
    const highPriDone = tasks.some(t => t.status === "done" && t.priority === "High");

    let badgePioneer = false;
    let badgeSlayer = false;
    let badgeFocus = false;
    let badgeOverachieve = false;
    let badgeArchitect = false;

    if (completedCount >= 1) badgePioneer = true;
    if (completedCount >= 5) badgeSlayer = true;
    if (focusCount >= 1) badgeFocus = true;
    if (highPriDone) badgeOverachieve = true;
    if (exported) badgeArchitect = true;

    // Toggle DOM classes
    toggleBadgeClass("badge-first-task", badgePioneer);
    toggleBadgeClass("badge-task-slayer", badgeSlayer);
    toggleBadgeClass("badge-focus-champion", badgeFocus);
    toggleBadgeClass("badge-early-bird", badgeOverachieve);
    toggleBadgeClass("badge-data-expert", badgeArchitect);

    // Update Counter
    let count = [badgePioneer, badgeSlayer, badgeFocus, badgeOverachieve, badgeArchitect].filter(Boolean).length;
    const badgeCounter = document.getElementById("badge-count");
    if (badgeCounter) badgeCounter.innerText = `${count} / 5`;
}

function toggleBadgeClass(id, unlock) {
    const el = document.getElementById(id);
    if (!el) return;
    if (unlock) {
        el.classList.add("unlocked");
    } else {
        el.classList.remove("unlocked");
    }
}

// ==========================================
// DATA ENGINEERING PORTABILITY BACKUPS
// ==========================================
function exportDatabase() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(getTasks(), null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "oasis_tasks_backup.json");
    dlAnchorElem.click();

    localStorage.setItem("exportedDB", "true");
    
    confetti({
        particleCount: 30,
        spread: 40,
        origin: { y: 0.8 }
    });

    alert("💾 Database backup successfully exported as JSON file!");
    checkAchievements();
}

function importDatabase(event) {
    const input = event.target;
    const reader = new FileReader();
    
    reader.onload = function() {
        try {
            const imported = JSON.parse(reader.result);
            if (Array.isArray(imported)) {
                // Quick schema validation
                const isValid = imported.every(item => item.id && item.text && item.date && item.category && item.priority && item.status);
                if (isValid) {
                    saveTasks(imported);
                    alert("✅ Database backup restored successfully! Database reloaded.");
                    window.location.reload();
                } else {
                    alert("❌ Validation Error: JSON structure is missing task attributes.");
                }
            } else {
                alert("❌ Validation Error: Backup should be a valid JSON array.");
            }
        } catch(e) {
            alert("❌ Parsing Error: File content is not a valid JSON structure.");
        }
    };
    reader.readAsText(input.files[0]);
}

function clearDatabase() {
    if (confirm("⚠️ WARNING: Are you sure you want to clear your task registry database? All scores, XP and focus timer sessions will be formatted.")) {
        if (confirm("🚨 DOUBLE CONFIRMATION REQUIRED: This action cannot be reversed. Clear database?")) {
            localStorage.removeItem("tasks");
            localStorage.setItem("userXP", "0");
            localStorage.setItem("focusSessionsCount", "0");
            localStorage.removeItem("exportedDB");
            alert("🛠️ Data core defragmented! Database formatted to factory settings.");
            window.location.reload();
        }
    }
}

// ==========================================
// DOM READY INITIALIZATIONS
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Determine page view
    const isDashboard = !!document.getElementById("degreeAnalyticsChart");
    const isPlanner = !!document.getElementById("taskList");

    // Init custom local account defaults on login front home
    if (document.getElementById("form-login")) {
        // Pre-setup forms
        showForm("login");
    }

    // Set Date input default to today in planner
    const datePicker = document.getElementById("taskDate");
    if (datePicker && !datePicker.value) {
        datePicker.value = new Date().toISOString().split("T")[0];
    }

    // Load dynamic contents
    updateLevelIndicators();

    if (isDashboard) {
        updateKPIs();
        renderAnalyticsChart();
        showTodayTasks();
        checkAchievements();
        updateTimerDisplay();
    }

    if (isPlanner) {
        loadTaskList();
    }
});
