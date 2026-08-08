// ===============================
// DATA
// ===============================

let sessions = JSON.parse(localStorage.getItem("sessions")) || [];

let goals = JSON.parse(localStorage.getItem("goals")) || [
    {
        id: Date.now(),
        text: "Study Java",
        completed: false
    },
    {
        id: Date.now() + 1,
        text: "Practice DSA",
        completed: false
    }
];


// ===============================
// ELEMENTS
// ===============================

const studyForm = document.getElementById("studyForm");
const history = document.getElementById("history");
const progressList = document.getElementById("progressList");
const goalList = document.getElementById("goalList");

const todayHours = document.getElementById("todayHours");
const weekHours = document.getElementById("weekHours");
const streak = document.getElementById("streak");


// ===============================
// SAVE DATA
// ===============================

function saveData() {

    localStorage.setItem(
        "sessions",
        JSON.stringify(sessions)
    );

    localStorage.setItem(
        "goals",
        JSON.stringify(goals)
    );
}


// ===============================
// DATE
// ===============================

function getToday() {

    const date = new Date();

    return date.toISOString().split("T")[0];
}


// ===============================
// FORMAT TIME
// ===============================

function formatTime(minutes) {

    const hours = Math.floor(minutes / 60);

    const mins = minutes % 60;

    return `${hours}h ${mins}m`;
}


// ===============================
// ADD STUDY SESSION
// ===============================

studyForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const subject =
        document.getElementById("subject").value;

    const hours =
        Number(document.getElementById("hours").value);

    const minutes =
        Number(document.getElementById("minutes").value);

    const date =
        document.getElementById("studyDate").value;

    const totalMinutes =
        (hours * 60) + minutes;


    if (totalMinutes <= 0) {

        alert("Study time must be greater than 0!");

        return;
    }


    const session = {

        id: Date.now(),

        subject: subject,

        minutes: totalMinutes,

        date: date

    };


    sessions.push(session);

    saveData();

    studyForm.reset();

    renderAll();

});


// ===============================
// HISTORY
// ===============================

function renderHistory() {

    history.innerHTML = "";

    if (sessions.length === 0) {

        history.innerHTML =
            "<p>No study sessions yet.</p>";

        return;
    }


    const sorted =
        [...sessions].sort(
            (a, b) => b.id - a.id
        );


    sorted.forEach(session => {

        const div =
            document.createElement("div");

        div.className = "history-item";


        div.innerHTML = `

            <div>
                <strong>${session.subject}</strong>
                <br>
                ${session.date}
                <br>
                ${formatTime(session.minutes)}
            </div>

            <button
                class="delete-btn"
                onclick="deleteSession(${session.id})">
                Delete
            </button>

        `;


        history.appendChild(div);

    });

}


// ===============================
// DELETE SESSION
// ===============================

function deleteSession(id) {

    sessions =
        sessions.filter(
            session => session.id !== id
        );

    saveData();

    renderAll();
}


// ===============================
// TODAY'S HOURS
// ===============================

function calculateToday() {

    const today = getToday();

    return sessions
        .filter(session => session.date === today)
        .reduce(
            (total, session) =>
                total + session.minutes,
            0
        );
}


// ===============================
// WEEK HOURS
// ===============================

function calculateWeek() {

    const now = new Date();

    const weekAgo =
        new Date();

    weekAgo.setDate(
        now.getDate() - 7
    );


    return sessions
        .filter(session => {

            const date =
                new Date(session.date);

            return date >= weekAgo &&
                   date <= now;

        })
        .reduce(
            (total, session) =>
                total + session.minutes,
            0
        );
}


// ===============================
// DASHBOARD
// ===============================

function updateDashboard() {

    const today =
        calculateToday();

    const week =
        calculateWeek();


    todayHours.textContent =
        formatTime(today);


    weekHours.textContent =
        (week / 60).toFixed(1) + "h";


    calculateStreak();
}


// ===============================
// STREAK
// ===============================

function calculateStreak() {

    if (sessions.length === 0) {

        streak.textContent = 0;

        return;
    }


    const dates =
        [...new Set(
            sessions.map(
                session => session.date
            )
        )].sort().reverse();


    let currentStreak = 0;

    let currentDate =
        new Date();


    for (let i = 0; i < dates.length; i++) {

        const expected =
            currentDate
            .toISOString()
            .split("T")[0];


        if (dates[i] === expected) {

            currentStreak++;

            currentDate.setDate(
                currentDate.getDate() - 1
            );

        } else {

            break;
        }
    }


    streak.textContent =
        currentStreak;
}


// ===============================
// SUBJECT PROGRESS
// ===============================

function renderProgress() {

    progressList.innerHTML = "";


    const subjectData = {};


    sessions.forEach(session => {

        if (!subjectData[session.subject]) {

            subjectData[session.subject] = 0;
        }

        subjectData[session.subject]
            += session.minutes;

    });


    const subjects =
        Object.keys(subjectData);


    if (subjects.length === 0) {

        progressList.innerHTML =
            "<p>No subject data yet.</p>";

        return;
    }


    const target =
        10 * 60;


    subjects.forEach(subject => {

        const minutes =
            subjectData[subject];


        const percentage =
            Math.min(
                (minutes / target) * 100,
                100
            );


        const div =
            document.createElement("div");

        div.className =
            "progress-item";


        div.innerHTML = `

            <div class="progress-header">

                <strong>
                    ${subject}
                </strong>

                <span>
                    ${formatTime(minutes)}
                </span>

            </div>

            <div class="progress-bar">

                <div
                    class="progress-fill"
                    style="width:${percentage}%">
                </div>

            </div>

        `;


        progressList.appendChild(div);

    });

}


// ===============================
// GOALS
// ===============================

function renderGoals() {

    goalList.innerHTML = "";


    goals.forEach(goal => {

        const div =
            document.createElement("div");

        div.className =
            "goal " +
            (goal.completed
                ? "completed"
                : "");


        div.innerHTML = `

            <div class="goal-left">

                <input
                    type="checkbox"
                    ${goal.completed ? "checked" : ""}
                    onchange="toggleGoal(${goal.id})">

                <span>
                    ${goal.text}
                </span>

            </div>

            <button
                class="delete-btn"
                onclick="deleteGoal(${goal.id})">
                Delete
            </button>

        `;


        goalList.appendChild(div);

    });

}


// ===============================
// ADD GOAL
// ===============================

document
    .getElementById("addGoalBtn")
    .addEventListener(
        "click",
        function() {

            const text =
                prompt(
                    "Enter your study goal:"
                );


            if (!text) return;


            goals.push({

                id: Date.now(),

                text: text,

                completed: false

            });


            saveData();

            renderGoals();

        }
    );


// ===============================
// TOGGLE GOAL
// ===============================

function toggleGoal(id) {

    const goal =
        goals.find(
            goal => goal.id === id
        );


    if (goal) {

        goal.completed =
            !goal.completed;

        saveData();

        renderGoals();

    }
}


// ===============================
// DELETE GOAL
// ===============================

function deleteGoal(id) {

    goals =
        goals.filter(
            goal => goal.id !== id
        );

    saveData();

    renderGoals();
}


// ===============================
// CLEAR ALL
// ===============================

document
    .getElementById("clearBtn")
    .addEventListener(
        "click",
        function() {

            if (
                confirm(
                    "Delete all study history?"
                )
            ) {

                sessions = [];

                saveData();

                renderAll();
            }

        }
    );


// ===============================
// DARK MODE
// ===============================

document
    .getElementById("themeBtn")
    .addEventListener(
        "click",
        function() {

            document.body
                .classList
                .toggle("dark");


            if (
                document.body
                    .classList
                    .contains("dark")
            ) {

                this.textContent = "☀️";

            } else {

                this.textContent = "🌙";

            }

        }
    );


// ===============================
// STUDY TIMER
// ===============================

let timerSeconds = 0;

let timerInterval = null;


const timerDisplay =
    document.getElementById("timer");


function updateTimer() {

    const hours =
        Math.floor(
            timerSeconds / 3600
        );

    const minutes =
        Math.floor(
            (timerSeconds % 3600) / 60
        );

    const seconds =
        timerSeconds % 60;


    timerDisplay.textContent =

        String(hours).padStart(2, "0")
        + ":" +

        String(minutes).padStart(2, "0")
        + ":" +

        String(seconds).padStart(2, "0");

}


// START

document
    .getElementById("startBtn")
    .addEventListener(
        "click",
        function() {

            if (timerInterval) return;


            timerInterval =
                setInterval(
                    function() {

                        timerSeconds++;

                        updateTimer();

                    },
                    1000
                );

        }
    );


// PAUSE

document
    .getElementById("pauseBtn")
    .addEventListener(
        "click",
        function() {

            clearInterval(
                timerInterval
            );

            timerInterval = null;

        }
    );


// RESET

document
    .getElementById("resetBtn")
    .addEventListener(
        "click",
        function() {

            clearInterval(
                timerInterval
            );

            timerInterval = null;

            timerSeconds = 0;

            updateTimer();

        }
    );


// ===============================
// RENDER EVERYTHING
// ===============================

function renderAll() {

    renderHistory();

    renderProgress();

    renderGoals();

    updateDashboard();

}


// INITIAL LOAD

renderAll();

updateTimer();