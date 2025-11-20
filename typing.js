const textDisplay = document.querySelector('#textDisplay');
const typingArea = document.querySelector('#typingArea');
const timerDisplay = document.querySelector('#timer');
const wpmDisplay = document.querySelector("#wpm");
const accuracyDisplay = document.querySelector('#accuracy');
const bestWPMDisplay = document.querySelector('#bestWPM');
const startBtn = document.querySelector("#startBtn");
const resetBtn = document.querySelector('#resetBtn');
const timeslot = document.querySelectorAll(".timeslot");
const lastTestDisplay = document.querySelector("#lastTest");
const fastStartDisplay = document.querySelector("#fastStart");
const trying=document.querySelector(".trying");

const testTexts = [
    "The quick brown fox jumps over the lazy dog. Practice makes perfect when learning to type faster.",
    "Technology has revolutionized the way we communicate and work in the modern digital era.",
    "Typing speed is an essential skill for anyone working with computers in today's workplace."
];

let currentText = "";
let time = 60;
let timeLeft = time;
let timerInterval = null;
let startTime = null;
let isTestActive = false;
let bestWPM = 0;
let wpm = 0;
let first = false;

let firstFiveStart = null;
let fiveCharTimeSaved = false;
let inactivityTimer = null;

function webLoad() {
    onLoad();
    displayContent();
}

function onLoad() {
    const temp = sessionStorage.getItem('highWPM');
    bestWPM = temp ? parseInt(temp) : 0;

    // 7. "Last Test: 78 WPM"
    const last = sessionStorage.getItem("lastWPM");
    lastTestDisplay.textContent = last ? `Last Test: ${last} WPM` : "Last Test: —";

    // 8. "Fastest Start"
    const fs = sessionStorage.getItem("fastStart");
    fastStartDisplay.textContent = fs ? `Fastest Start: ${fs} ms` : "Fastest Start: —";

    wpmDisplay.style.fontWeight = 'normal';
    accuracyDisplay.style.color = 'white';
    bestWPMDisplay.style.color = 'white';
    timerDisplay.style.color = "white";

    trying.style.display="none";
}

function displayContent() {
    timerDisplay.textContent = timeLeft;
    bestWPMDisplay.textContent = bestWPM;
}

webLoad();

// 3. "Keep Typing!" When Paused
function resetInactivityTimer() {
    if (inactivityTimer) {
        clearTimeout(inactivityTimer);
        trying.style.display="none";
    }

    inactivityTimer = setTimeout(() => {
        if (isTestActive) {
            trying.style.display="block";
        }
    }, 3000);
}

function endGame() {
    resetBtn.disabled = false;
    clearInterval(timerInterval);

    // 3. "Keep Typing!" When Paused
    clearTimeout(inactivityTimer);
    inactivityTimer = null;

    startBtn.disabled = false;
    typingArea.disabled = true;
    typingArea.value = "";
    isTestActive = false;

    if (wpm > bestWPM) {  // 5. "New Personal Best!"
        bestWPM = wpm;
        sessionStorage.setItem('highWPM', bestWPM);
        bestWPMDisplay.style.color = 'red';
        bestWPMDisplay.style.fontWeight = 'bold';
        alert(`New High Score: ${wpm} WPM!`);
    } else {
        alert(`Your Score: ${wpm} WPM`);
    }

    sessionStorage.setItem("lastWPM", wpm); // 7. "Last Test: 78 WPM"
    lastTestDisplay.textContent = `Last Test: ${wpm} WPM`;

    wpm = 0;
    timeLeft = time;
    wpmDisplay.textContent = 0;
    accuracyDisplay.textContent = 100;
    textDisplay.textContent = 'Click "Start Test" to begin typing!';
    displayContent();

    timeslot.forEach(slot => slot.style.pointerEvents = "auto");
}

function startGame() {
    first = false;
    fiveCharTimeSaved = false;
    firstFiveStart = null;

    // 3. "Keep Typing!" When Paused
    clearTimeout(inactivityTimer);
    inactivityTimer = null;

    timeslot.forEach(slot => slot.style.pointerEvents = "none");
    resetBtn.disabled = true;
    typingArea.disabled = false;
    typingArea.value = '';
    typingArea.setAttribute('placeholder', "Start Typing...");
    startTime = null;
    isTestActive = true;
    timeLeft = time;

    currentText = testTexts[Math.floor(Math.random() * testTexts.length)];
    textDisplay.textContent = currentText;

    timerInterval = setInterval(() => {
        timeLeft--;

        // 6. "Time Running Out!" at 10 Seconds
        if (timeLeft <= 10) {
            timerDisplay.style.color = 'red';
            timerDisplay.style.fontSize = '2.2em';
        } else {
            timerDisplay.style.color = 'white';
            timerDisplay.style.fontSize = '32px';
        }

        if (timeLeft <= 0) {
            endGame();
        }

        displayContent();
    }, 1000);
}

function updateStatus() {
    const typed = typingArea.value;
    const minutes = (Date.now() - startTime) / 1000 / 60;
    const words = typed.trim().split(/\s+/).filter(w => w.length > 0);
    wpm = minutes > 0 ? Math.floor(words.length / minutes) : 0;
    wpmDisplay.textContent = wpm;

    if (wpm > 100) {
        wpmDisplay.style.fontWeight = 'bold'; // 1. "Lightning Fast!" When WPM > 100
    } else {
        wpmDisplay.style.fontWeight = 'normal';
    }

    let correctChars = 0;
    for (let i = 0; i < typed.length; i++) {
        if (currentText[i] === typed[i]) correctChars++;
    }

    const accuracy = typed.length ? Math.floor((correctChars / typed.length) * 100) : 0;
    accuracyDisplay.textContent = accuracy;

    if (accuracy == 100) {
        accuracyDisplay.style.color = 'green'; // 2. "Perfect!" on 100% Accuracy
    } else {
        accuracyDisplay.style.color = 'white';
    }
}

function highlight() {
    const typed = typingArea.value;
    let highText = '';

    for (let i = 0; i < currentText.length; i++) {

        if (i < typed.length) {
            if (currentText[i] === typed[i]) {
                highText += `<span class='correct'>${currentText[i]}</span>`;
            } else {
                highText += `<span class='incorrect'>${currentText[i]}</span>`;
            }
        } else {
            highText += currentText[i];
        }

        // 4. "First Word!" on First Space
        if (!first) {
            if (currentText[i] === " ") {
                wpmDisplay.style.fontWeight = 'bold';
                setTimeout(() => {
                    wpmDisplay.style.fontWeight = 'normal';
                }, 1000);
                first = true;
            }
        }
    }

    textDisplay.innerHTML = highText;
}

function typeControl() {

    if (startTime == null) {
        startTime = Date.now();
        firstFiveStart = Date.now(); // 8. "Fastest Start"
    }

    resetInactivityTimer();

    // 8. "Fastest Start"
    if (typingArea.value.length >= 5 && !fiveCharTimeSaved) {
        const delta = Date.now() - firstFiveStart;
        sessionStorage.setItem("fastStart", delta);
        fastStartDisplay.textContent = `Fastest Start: ${delta} ms`;
        fiveCharTimeSaved = true;
    }

    updateStatus();
    highlight();
}

startBtn.addEventListener('click', startGame);

typingArea.addEventListener('input', typeControl);

resetBtn.addEventListener('click', () => {
    sessionStorage.clear();
    bestWPM = 0;
    lastTestDisplay.textContent = "Last Test: —";
    fastStartDisplay.textContent = "Fastest Start: —";
    displayContent();
});

timeslot.forEach(x => {
    x.addEventListener('click', () => {
        time = x.textContent;
        timeLeft = time;
        displayContent();
    });
});
