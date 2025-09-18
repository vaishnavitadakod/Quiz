// Global variables
let quizData = [
    {
        question: "What is the capital of France?",
        options: ["Paris", "London", "Berlin", "Madrid"],
        correct: 0
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correct: 1
    },
    {
        question: "Who wrote 'To Kill a Mockingbird'?",
        options: ["Harper Lee", "J.K. Rowling", "Mark Twain", "Ernest Hemingway"],
        correct: 0
    },
    {
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic", "Indian", "Arctic", "Pacific"],
        correct: 3
    }
];

let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 30;
let userAnswers = [];
let startTime;
let difficulty = 'easy';

function loadQuestion() {
    const question = quizData[currentQuestion];

    document.getElementById('question-text').textContent = question.question;
    document.getElementById('current-question').textContent = currentQuestion + 1;
    document.getElementById('total-questions').textContent = quizData.length;
    document.getElementById('current-score').textContent = score;

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        optionElement.innerHTML = `<span>${option}</span>`;

        // CORRECT: attach click -> call selectAnswer(index)
        optionElement.addEventListener('click', () => selectAnswer(index));

        optionsContainer.appendChild(optionElement);
    });

    updateProgressBar();
}

function selectAnswer(selectedIndex) {
    // stop the timer immediately
    clearInterval(timer);

    const options = document.querySelectorAll('.option');
    const correctIndex = quizData[currentQuestion].correct;

    // prevent any further clicks while revealing answer
    options.forEach(opt => opt.style.pointerEvents = 'none');

    // record user answer (null if timed out / unanswered)
    userAnswers.push({
        questionIndex: currentQuestion,
        selected: selectedIndex >= 0 ? selectedIndex : null,
        correct: correctIndex,
        isCorrect: selectedIndex === correctIndex
    });

    // if the user clicked a valid option, visually mark it as selected
    if (selectedIndex >= 0 && options[selectedIndex]) {
        options[selectedIndex].classList.add('selected');
    }

    // small delay so the "selected" visual shows, then reveal correct/incorrect
    setTimeout(() => {
        if (options[correctIndex]) options[correctIndex].classList.add('correct');

        if (selectedIndex >= 0 && selectedIndex !== correctIndex && options[selectedIndex]) {
            options[selectedIndex].classList.add('incorrect');
        } else if (selectedIndex === correctIndex) {
            score += 10;
            createConfetti();
        }

        // update the score display
        document.getElementById('current-score').textContent = score;

        // move to next question after a short pause
        setTimeout(() => {
            nextQuestion();
        }, 1500);
    }, 500);
}

function startTimer() {
    const timerElement = document.getElementById('timer');

    // initialize UI state
    timerElement.classList.remove('warning');
    timerElement.textContent = `Time: ${timeLeft}s`;

    // make sure any previous timer is cleared
    clearInterval(timer);

    timer = setInterval(() => {
        timeLeft--;
        timerElement.textContent = `Time: ${timeLeft}s`;

        if (timeLeft <= 5) {
            timerElement.classList.add('warning');
        } else {
            timerElement.classList.remove('warning');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            // treat as unanswered (selectIndex = -1) — selectAnswer handles this safely now
            selectAnswer(-1);
        }
    }, 1000);
}

function nextQuestion() {
    currentQuestion++;
    if (currentQuestion < quizData.length) {
        loadQuestion();
        startTimer();
    } else {
        showResults();
    }
}

function updateProgressBar() {
    const progress = ((currentQuestion + 1) / quizData.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
}

function createConfetti() {
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.background = `hsl(${Math.random() * 360}, 100%, 50%)`;
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }
}

function startQuiz() {
    difficulty = document.querySelector('.difficulty-btn.selected').dataset.difficulty;
    timeLeft = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 20 : 15;
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    startTime = Date.now();
    showScreen('quiz-screen');
    loadQuestion();
    startTimer();
}

function showLeaderboard() {
    // Implement leaderboard logic, perhaps local storage
    showScreen('leaderboard-screen');
    // For now, just show a placeholder
    document.getElementById('leaderboard-list').innerHTML = '<p>Leaderboard coming soon!</p>';
}

function restartQuiz() {
    showWelcome();
}

function showWelcome() {
    showScreen('welcome-screen');
}

function showResults() {
    clearInterval(timer);
    showScreen('results-screen');
    const totalTime = Math.floor((Date.now() - startTime) / 1000);
    const correctAnswers = userAnswers.filter(a => a.isCorrect).length;
    const accuracy = Math.round((correctAnswers / quizData.length) * 100);
    document.getElementById('final-score').textContent = score;
    document.getElementById('max-score').textContent = quizData.length * 10;
    document.getElementById('correct-answers').textContent = correctAnswers;
    document.getElementById('accuracy').textContent = accuracy + '%';
    document.getElementById('time-taken').textContent = totalTime + 's';
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });
});
