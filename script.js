// Quantum Quiz Application JavaScript

class QuantumQuiz {
    constructor() {
        this.currentPage = 'dashboard';
        this.quizData = this.loadQuizData();
        this.userStats = this.loadUserStats();
        this.timer = null;
        this.focusTime = 25 * 60; // 25 minutes in seconds
        this.quizTimer = 0;
        this.currentQuestion = 0;
        this.score = 0;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
        this.showHintBubble();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchPage(e.target.closest('[data-page]').dataset.page);
            });
        });

        // Quiz interactions
        document.querySelectorAll('.quiz-card .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.quiz-card');
                const quizTitle = card.querySelector('.card-title').textContent;
                this.startQuiz(quizTitle);
            });
        });

        // Quiz options
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectOption(e.target);
            });
        });

        // Quiz controls
        document.querySelectorAll('.quiz-controls .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (btn.textContent === 'Next') {
                    this.nextQuestion();
                } else if (btn.textContent === 'Previous') {
                    this.previousQuestion();
                }
            });
        });

        // Focus mode controls
        document.querySelectorAll('.focus-controls .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (btn.textContent.includes('Start')) {
                    this.startFocusSession();
                } else if (btn.textContent.includes('Customize')) {
                    this.showTimerModal();
                }
            });
        });

        // Modal close
        document.querySelector('.modal-close')?.addEventListener('click', () => {
            this.closeModal();
        });

        // Click outside modal to close
        document.querySelector('.modal')?.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    switchPage(pageId) {
        // Update active states
        document.querySelectorAll('[data-page]').forEach(el => {
            el.classList.remove('active');
        });
        document.querySelectorAll(`[data-page="${pageId}"]`).forEach(el => {
            el.classList.add('active');
        });

        // Switch page content
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');

        this.currentPage = pageId;
        this.updateUI();
    }

    updateUI() {
        // Update progress bars
        this.animateProgressBars();

        // Update analytics if on analytics page
        if (this.currentPage === 'analytics') {
            this.updateAnalytics();
        }

        // Update leaderboard if on leaderboard page
        if (this.currentPage === 'leaderboard') {
            this.updateLeaderboard();
        }
    }

    animateProgressBars() {
        document.querySelectorAll('.progress-fill').forEach(fill => {
            const width = fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = width;
            }, 100);
        });

        document.querySelectorAll('.bar-fill').forEach(fill => {
            const width = fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = width;
            }, 100);
        });
    }

    startQuiz(quizTitle) {
        this.currentQuestion = 0;
        this.score = 0;
        this.quizTimer = 0;

        // Load quiz questions
        const quiz = this.quizData.find(q => q.title === quizTitle);
        if (quiz) {
            this.currentQuiz = quiz;
            this.displayQuestion();
            this.startQuizTimer();
            this.switchPage('quiz');
        }
    }

    displayQuestion() {
        const question = this.currentQuiz.questions[this.currentQuestion];
        const questionContainer = document.querySelector('.question-container');

        questionContainer.innerHTML = `
            <p class="question-text">${question.text}</p>
            <div class="options-container">
                ${question.options.map((option, index) => `
                    <div class="option" data-index="${index}">${option}</div>
                `).join('')}
            </div>
        `;

        // Update question counter
        document.querySelector('.question-counter').textContent =
            `Question ${this.currentQuestion + 1} of ${this.currentQuiz.questions.length}`;

        // Re-attach event listeners
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectOption(e.target);
            });
        });
    }

    selectOption(optionElement) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(opt => {
            opt.classList.remove('selected');
        });

        // Select current option
        optionElement.classList.add('selected');

        // Store answer
        const answerIndex = parseInt(optionElement.dataset.index);
        this.currentQuiz.questions[this.currentQuestion].userAnswer = answerIndex;
    }

    nextQuestion() {
        if (this.currentQuestion < this.currentQuiz.questions.length - 1) {
            this.currentQuestion++;
            this.displayQuestion();
        } else {
            this.finishQuiz();
        }
    }

    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.displayQuestion();
        }
    }

    startQuizTimer() {
        this.quizTimer = 0;
        this.timer = setInterval(() => {
            this.quizTimer++;
            const minutes = Math.floor(this.quizTimer / 60);
            const seconds = this.quizTimer % 60;
            const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            document.querySelector('.timer span:last-child').textContent = timeString;
        }, 1000);
    }

    finishQuiz() {
        clearInterval(this.timer);

        // Calculate score
        this.score = this.currentQuiz.questions.reduce((total, question) => {
            return total + (question.userAnswer === question.correct ? 1 : 0);
        }, 0);

        const percentage = Math.round((this.score / this.currentQuiz.questions.length) * 100);

        // Update results page
        this.updateResultsPage(percentage);
        this.switchPage('results');
    }

    updateResultsPage(percentage) {
        // Update score circle
        const scoreCircle = document.querySelector('.score-progress');
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - (percentage / 100) * circumference;
        scoreCircle.style.strokeDashoffset = offset;

        document.querySelector('.score-value').textContent = `${percentage}%`;

        // Update details
        document.querySelectorAll('.result-card')[0].querySelector('.result-value').textContent =
            `${this.score}/${this.currentQuiz.questions.length}`;
        document.querySelectorAll('.result-card')[1].querySelector('.result-value').textContent =
            `${Math.floor(this.quizTimer / 60)}:${(this.quizTimer % 60).toString().padStart(2, '0')}`;
    }

    startFocusSession() {
        this.focusTime = 25 * 60; // Reset to 25 minutes
        this.updateFocusTimer();
        this.timer = setInterval(() => {
            this.focusTime--;
            this.updateFocusTimer();

            if (this.focusTime <= 0) {
                this.endFocusSession();
            }
        }, 1000);

        // Update UI
        document.querySelector('.focus-controls .btn:first-child').textContent = 'Pause Session';
        document.querySelector('.timer-label').textContent = 'Focus Session Active';
    }

    updateFocusTimer() {
        const minutes = Math.floor(this.focusTime / 60);
        const seconds = this.focusTime % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        document.querySelector('.timer-display').textContent = timeString;

        // Update progress circle
        const progress = document.querySelector('.timer-progress');
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - ((25 * 60 - this.focusTime) / (25 * 60)) * circumference;
        progress.style.strokeDashoffset = offset;

        // Color changes for urgency
        const timerElement = document.querySelector('.timer');
        timerElement.classList.remove('warning', 'danger');

        if (this.focusTime <= 300) { // Last 5 minutes
            timerElement.classList.add('warning');
        }
        if (this.focusTime <= 60) { // Last minute
            timerElement.classList.add('danger');
        }
    }

    endFocusSession() {
        clearInterval(this.timer);
        document.querySelector('.timer-display').textContent = '00:00';
        document.querySelector('.timer-label').textContent = 'Session Complete!';
        document.querySelector('.focus-controls .btn:first-child').textContent = 'Start New Session';

        // Show confetti
        this.showConfetti();
    }

    showTimerModal() {
        const modal = document.getElementById('settings-modal');
        modal.querySelector('.modal-title').textContent = 'Customize Timer';
        modal.querySelector('p').textContent = 'Timer customization options would go here...';
        modal.classList.add('active');
    }

    closeModal() {
        document.querySelector('.modal').classList.remove('active');
    }

    updateAnalytics() {
        // Animate bars
        setTimeout(() => {
            document.querySelectorAll('.bar-fill').forEach(fill => {
                fill.style.width = fill.parentElement.nextElementSibling.textContent;
            });
        }, 500);
    }

    updateLeaderboard() {
        // Leaderboard is static for demo
    }

    showHintBubble() {
        setTimeout(() => {
            const hint = document.getElementById('hint-bubble');
            hint.style.display = 'block';
            setTimeout(() => {
                hint.style.display = 'none';
            }, 5000);
        }, 3000);
    }

    showConfetti() {
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.background = `hsl(${Math.random() * 360}, 100%, 50%)`;
            document.body.appendChild(confetti);

            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }
    }

    loadQuizData() {
        return [
            {
                title: 'JavaScript Fundamentals',
                questions: [
                    {
                        text: 'What is the correct way to declare a variable in JavaScript that can be reassigned?',
                        options: ['const myVar = \'value\';', 'let myVar = \'value\';', 'var myVar = \'value\';', 'static myVar = \'value\';'],
                        correct: 1
                    },
                    {
                        text: 'Which of the following is NOT a JavaScript data type?',
                        options: ['string', 'boolean', 'integer', 'undefined'],
                        correct: 2
                    },
                    {
                        text: 'What does the === operator do in JavaScript?',
                        options: ['Assigns a value', 'Compares values and types', 'Compares values only', 'Creates an object'],
                        correct: 1
                    }
                ]
            },
            {
                title: 'React Advanced Patterns',
                questions: [
                    {
                        text: 'What is the purpose of React.memo?',
                        options: ['To create a new component', 'To optimize re-renders', 'To handle state', 'To manage props'],
                        correct: 1
                    }
                ]
            },
            {
                title: 'Data Structures & Algorithms',
                questions: [
                    {
                        text: 'What is the time complexity of binary search?',
                        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
                        correct: 1
                    }
                ]
            },
            {
                title: 'CSS Grid & Flexbox',
                questions: [
                    {
                        text: 'Which CSS property is used to create a flex container?',
                        options: ['display: grid', 'display: flex', 'display: block', 'display: inline'],
                        correct: 1
                    }
                ]
            }
        ];
    }

    loadUserStats() {
        return {
            completedQuizzes: 24,
            bestScore: 98,
            totalTime: 2 * 60 + 34, // 2 hours 34 minutes in minutes
            level: 35,
            points: 2547
        };
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new QuantumQuiz();
});
