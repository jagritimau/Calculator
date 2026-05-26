let currentInput = "0";
let expression = "";
let history = [];
let shouldResetDisplay = false;

const currentDisplay = document.getElementById('currentDisplay');
const expressionDisplay = document.getElementById('expressionDisplay');
const keypadContainer = document.getElementById('keypadContainer');
const themeToggle = document.getElementById('themeToggle');
const historyToggle = document.getElementById('historyToggle');
const historyDrawer = document.getElementById('historyDrawer');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Premium Feedback Chirp Audio API Setup
const audioCtx = new(window.AudioContext || window.webkitAudioContext)();

function playClickSound() {
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {}
}

function createRipple(e, element) {
    const circle = document.createElement('span');
    const diameter = Math.max(element.clientWidth, element.clientHeight);
    const radius = diameter / 2;
    const rect = element.getBoundingClientRect();
    const x = (e.clientX ? e.clientX : rect.left + rect.width / 2) - rect.left;
    const y = (e.clientY ? e.clientY : rect.top + rect.height / 2) - rect.top;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${x - radius}px`;
    circle.style.top = `${y - radius}px`;
    circle.classList.add('ripple');

    const existingRipple = element.querySelector('.ripple');
    if (existingRipple) existingRipple.remove();
    element.appendChild(circle);
}

function updateDisplay() {
    currentDisplay.textContent = currentInput;
    expressionDisplay.textContent = expression;
}

function appendNum(num) {
    if (currentInput === "0" || shouldResetDisplay) {
        currentInput = num;
        shouldResetDisplay = false;
    } else {
        if (num === '.' && currentInput.includes('.')) return;
        currentInput += num;
    }
    updateDisplay();
}

function appendOperator(op) {
    if (shouldResetDisplay) shouldResetDisplay = false;
    if (currentInput === "0" && expression === "") {
        if (op === '-') currentInput = '-';
        updateDisplay();
        return;
    }
    expression += currentInput + " " + op + " ";
    currentInput = "0";
    updateDisplay();
}

function clearAll() {
    currentInput = "0";
    expression = "";
    shouldResetDisplay = false;
    updateDisplay();
}

function performCalculation() {
    if (expression === "") return;
    let fullExpr = expression + currentInput;
    try {
        let sanitizedExpr = fullExpr.replace(/×/g, '*').replace(/÷/g, '/');
        let result = Function('"use strict";return (' + sanitizedExpr + ')')();

        result = Number.isInteger(result) ? result.toString() : parseFloat(result.toFixed(6)).toString();

        history.unshift({ expr: fullExpr, res: result });
        renderHistory();

        expression = fullExpr + " =";
        currentInput = result;
        shouldResetDisplay = true;
        updateDisplay();
    } catch (error) {
        currentInput = "Error";
        shouldResetDisplay = true;
        updateDisplay();
    }
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = `<li class="no-history">No history available</li>`;
        return;
    }
    historyList.innerHTML = history.map((item, index) => `
        <li class="history-item" data-index="${index}">
            <div class="hist-expr">${item.expr}</div>
            <div class="hist-res">${item.res}</div>
        </li>
    `).join('');
}

// Global Event Listeners Matrix
keypadContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    playClickSound();
    createRipple(e, btn);

    const action = btn.dataset.action;
    const val = btn.dataset.val;

    if (action === 'num') appendNum(val);
    if (action === 'operator') appendOperator(val);
    if (action === 'clear') clearAll();
    if (action === 'calculate') performCalculation();
});

themeToggle.addEventListener('click', () => document.body.classList.toggle('light-theme'));
historyToggle.addEventListener('click', () => historyDrawer.classList.toggle('open'));
clearHistoryBtn.addEventListener('click', () => { history = [];
    renderHistory(); });

historyList.addEventListener('click', (e) => {
    const item = e.target.closest('.history-item');
    if (!item) return;
    currentInput = history[item.dataset.index].res;
    expression = "";
    shouldResetDisplay = false;
    updateDisplay();
});

window.addEventListener('keydown', (e) => {
    let key = e.key;
    let btnElement = null;

    if (!isNaN(key) || key === '.') {
        appendNum(key);
        btnElement = document.querySelector(`[data-val="${key}"]`);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
        btnElement = document.querySelector(`[data-val="${key}"]`);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        performCalculation();
        btnElement = document.querySelector('.equal');
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearAll();
        btnElement = document.querySelector('.clear');
    } else if (key === 'Backspace') {
        currentInput = (currentInput.length > 1 && !shouldResetDisplay) ? currentInput.slice(0, -1) : "0";
        updateDisplay();
    }

    if (btnElement) {
        playClickSound();
        createRipple(e, btnElement);
        btnElement.style.transform = "scale(0.95)";
        setTimeout(() => btnElement.style.transform = "", 100);
    }
});