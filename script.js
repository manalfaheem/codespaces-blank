// =====================
// Sample Text Data
// =====================
const sampleTexts = [
    "The quick brown fox jumps over the lazy dog. This pangram contains every letter of the English alphabet.",
    "Coding is the art of talking to another person about what you want the computer to do.",
    "JavaScript is a versatile programming language that powers interactive web experiences.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The only way to do great work is to love what you do. Keep pushing your limits every single day.",
    "Practice makes perfect. Consistency is key to improving your typing speed and accuracy.",
    "Modern web development requires a deep understanding of HTML, CSS, and JavaScript fundamentals.",
    "Type fast, type accurately, and watch your skills improve with every single test you take.",
    "Learning to code opens doors to countless career opportunities in the technology industry.",
    "Typing speed tests are an excellent way to measure and improve your keyboard proficiency skills.",
    "The internet has changed the way we communicate, work, and learn in the modern world today.",
    "Every expert was once a beginner who refused to give up on their goals and dreams.",
    "Focus on the process, not the outcome. Success comes to those who are consistent and dedicated.",
    "The future belongs to those who believe in the beauty of their dreams and aspirations.",
    "Improve your typing skills by practicing regularly and challenging yourself each day."
];

// =====================
// DOM Elements
// =====================
const textDisplay = document.getElementById('textDisplay');
const typingInput = document.getElementById('typingInput');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const timerDisplay = document.getElementById('timer');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const mistakesDisplay = document.getElementById('mistakes');
const themeBtn = document.getElementById('themeBtn');
const statusMessage = document.getElementById('statusMessage');
const progressFill = document.getElementById('progressFill');
const mistakeSound = document.getElementById('mistakeSound');

// =====================
// Game State Variables
// =====================
let currentText = '';
let timeLeft = 60;
let testActive = false;
let testStarted = false;
let timerInterval = null;
let startTime = null;
let mistakeCount = 0;

// =====================
// Theme Management
// =====================
function initTheme() {
    // Check if user has a saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeButton();
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    updateThemeButton();
}

function updateThemeButton() {
    const isDarkMode = document.body.classList.contains('dark-mode');
    themeBtn.textContent = isDarkMode ? '☀️' : '🌙';
}

// =====================
// Text Generation & Display
// =====================
function generateRandomText() {
    const randomIndex = Math.floor(Math.random() * sampleTexts.length);
    return sampleTexts[randomIndex];
}

function displayText() {
    textDisplay.innerHTML = '';
    currentText.forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char;
        span.id = `char-${index}`;
        textDisplay.appendChild(span);
    });
}

function updateTextDisplay() {
    const userInput = typingInput.value;
    
    for (let i = 0; i < currentText.length; i++) {
        const charElement = document.getElementById(`char-${i}`);
        if (!charElement) continue;

        // Remove all classes first
        charElement.classList.remove('correct', 'incorrect', 'current');

        if (i < userInput.length) {
            // Character has been typed
            if (userInput[i] === currentText[i]) {
                charElement.classList.add('correct');
            } else {
                charElement.classList.add('incorrect');
            }
        } else if (i === userInput.length) {
            // Current character being typed
            charElement.classList.add('current');
        }
    }
}

// =====================
// Statistics Calculations
// =====================
function calculateWPM() {
    if (!startTime) return 0;
    
    const timeElapsed = (Date.now() - startTime) / 1000 / 60; // Convert to minutes
    const userInput = typingInput.value;
    const words = userInput.trim().split(/\s+/).length;
    
    if (timeElapsed === 0) return 0;
    return Math.round(words / timeElapsed);
}

function calculateAccuracy() {
    const userInput = typingInput.value;
    
    if (userInput.length === 0) return 100;
    
    let correctChars = 0;
    for (let i = 0; i < userInput.length && i < currentText.length; i++) {
        if (userInput[i] === currentText[i]) {
            correctChars++;
        }
    }
    
    const accuracy = (correctChars / userInput.length) * 100;
    return Math.round(accuracy);
}

function calculateMistakes() {
    const userInput = typingInput.value;
    let mistakes = 0;
    
    for (let i = 0; i < userInput.length && i < currentText.length; i++) {
        if (userInput[i] !== currentText[i]) {
            mistakes++;
        }
    }
    
    return mistakes;
}

function updateStats() {
    const wpm = calculateWPM();
    const accuracy = calculateAccuracy();
    const mistakes = calculateMistakes();
    
    wpmDisplay.textContent = wpm;
    accuracyDisplay.textContent = accuracy + '%';
    mistakesDisplay.textContent = mistakes;
    
    // Update progress bar (based on characters typed)
    const progress = (typingInput.value.length / currentText.length) * 100;
    progressFill.style.width = Math.min(progress, 100) + '%';
}

// =====================
// Timer Management
// =====================
function startTimer() {
    testActive = true;
    testStarted = true;
    startTime = Date.now();
    startBtn.disabled = true;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        updateStats();
        
        if (timeLeft <= 0) {
            endTest();
        }
    }, 1000);
}

function updateTimerDisplay() {
    timerDisplay.textContent = timeLeft + 's';
    
    // Change timer color as time runs out
    if (timeLeft <= 10) {
        timerDisplay.parentElement.style.background = 
            'linear-gradient(135deg, #f56565, #c53030)';
    }
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        testActive = false;
    }
}

function resetTimer() {
    timeLeft = 60;
    updateTimerDisplay();
    timerDisplay.parentElement.style.background = 
        'linear-gradient(135deg, #667eea, #764ba2)';
}

// =====================
// Test Control Functions
// =====================
function startTest() {
    // Reset state
    typingInput.value = '';
    mistakeCount = 0;
    startTime = null;
    resetTimer();
    
    // Generate new text
    currentText = generateRandomText();
    displayText();
    textDisplay.classList.add('active');
    
    // Enable input and start timer
    typingInput.disabled = false;
    typingInput.focus();
    progressFill.style.width = '0%';
    
    clearStatusMessage();
    startTimer();
}

function endTest() {
    stopTimer();
    testActive = false;
    typingInput.disabled = true;
    
    // Show final results
    const wpm = calculateWPM();
    const accuracy = calculateAccuracy();
    
    showStatusMessage(
        `Test Complete! Final WPM: ${wpm} | Accuracy: ${accuracy}%`,
        'success'
    );
}

function resetTest() {
    // Stop timer and reset state
    stopTimer();
    testActive = false;
    testStarted = false;
    
    // Clear input and stats
    typingInput.value = '';
    typingInput.disabled = true;
    typingInput.focus();
    resetTimer();
    
    // Reset display and stats
    textDisplay.textContent = 'Click "Start" to begin the typing test...';
    textDisplay.classList.remove('active');
    wpmDisplay.textContent = '0';
    accuracyDisplay.textContent = '100%';
    mistakesDisplay.textContent = '0';
    progressFill.style.width = '0%';
    
    // Enable start button
    startBtn.disabled = false;
    clearStatusMessage();
}

// =====================
// Status Messages
// =====================
function showStatusMessage(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
}

function clearStatusMessage() {
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
}

// =====================
// Sound Effects
// =====================
function playMistakeSound() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 400;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Fallback: silent if Web Audio API fails
    }
}

function triggerMistakeAnimation() {
    textDisplay.classList.add('shake');
    setTimeout(() => {
        textDisplay.classList.remove('shake');
    }, 300);
}

// =====================
// Event Listeners
// =====================
startBtn.addEventListener('click', startTest);

resetBtn.addEventListener('click', resetTest);

themeBtn.addEventListener('click', toggleTheme);

typingInput.addEventListener('input', (e) => {
    if (!testActive) return;
    
    // Start timer on first character if not started
    if (!testStarted) {
        startTimer();
    }
    
    updateTextDisplay();
    updateStats();
    
    // Check for mistakes
    const userInput = e.target.value;
    const currentMistakes = calculateMistakes();
    
    if (currentMistakes > mistakeCount) {
        playMistakeSound();
        triggerMistakeAnimation();
        mistakeCount = currentMistakes;
    }
    
    // Check if user has completed the text
    if (userInput.length === currentText.length && calculateAccuracy() === 100) {
        showStatusMessage('Perfect! You typed the text with 100% accuracy!', 'success');
        endTest();
    } else if (userInput.length > currentText.length) {
        showStatusMessage('⚠️ You have typed more than the target text!', 'error');
    }
});

// Prevent paste in typing input
typingInput.addEventListener('paste', (e) => {
    e.preventDefault();
    showStatusMessage('⚠️ Pasting is not allowed in this test!', 'error');
});

// =====================
// Initialize Application
// =====================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    resetTest();
});

// =====================
// Keyboard Shortcuts
// =====================
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter to start test
    if (e.ctrlKey && e.key === 'Enter') {
        if (startBtn.disabled) {
            resetTest();
        } else {
            startTest();
        }
    }
});
