// ==========================================================================
//   BetterCalc - Modern Calculator JavaScript
//   Enhanced with Windows 11 features and responsive design
// ==========================================================================

// ==========================================================================
//   State Management
// ==========================================================================

const state = {
    expression: '',
    result: '0',
    history: [],
    isHistoryVisible: true,
    theme: 'system',
    alwaysOnTop: false,
    memory: 0,
    lastResult: '0'
};

// ==========================================================================
//   DOM Elements
// ==========================================================================

const dom = {
    // Display elements
    expression: document.getElementById('expression'),
    result: document.getElementById('result'),
    
    // Calculator elements
    calculatorGrid: document.querySelector('.keypad-container'),
    calculatorButtons: null, // Will be populated after DOM loads
    
    // History elements
    historyPanel: document.getElementById('history-panel'),
    historyList: document.getElementById('history-list'),
    clearHistory: document.getElementById('clear-history'),
    historyToggle: document.getElementById('history-toggle'),
    historySearch: document.getElementById('history-search'),
    
    // Settings elements
    settingsButton: document.getElementById('settings-button'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettings: document.getElementById('close-settings'),
    themeSelect: document.getElementById('theme-select'),
    alwaysOnTopToggle: document.getElementById('always-on-top'),
    
    // App container for responsive queries
    appContainer: document.querySelector('.app-container')
};

// ==========================================================================
//   Enhanced Calculator Functions
// ==========================================================================

function formatNumber(num) {
    // Enhanced number formatting with locale support
    if (isNaN(num)) return 'Error';
    
    const number = parseFloat(num);
    if (!isFinite(number)) return 'Error';
    
    // Handle very large or very small numbers with scientific notation
    if (Math.abs(number) >= 1e15 || (Math.abs(number) < 1e-6 && number !== 0)) {
        return number.toExponential(8);
    }
    
    // Format with appropriate decimal places
    const str = number.toString();
    if (str.length > 12) {
        return number.toPrecision(10);
    }
    
    return str;
}

function copyToClipboard(text) {
    // Modern clipboard API with fallback
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied to clipboard');
        }).catch(() => {
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showToast('Copied to clipboard');
    } catch (error) {
        console.error('Copy failed:', error);
    }
    
    document.body.removeChild(textArea);
}

function showToast(message) {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.className = 'toast-notification';
    
    document.body.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    // Remove after delay
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 2000);
}

function formatTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    
    // Calculate time differences
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    // Return appropriate time ago string
    if (seconds < 60) {
        return 'Just now';
    } else if (minutes < 60) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (hours < 24) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
}

// ==========================================================================
//   Display Functions
// ==========================================================================

function renderDisplay() {
    // Add updating animation to result
    dom.result.classList.add('updating');
    
    // Format and display the result
    const formattedResult = formatNumber(state.result);
    
    // Handle error state
    if (formattedResult === 'Error') {
        dom.result.classList.add('error');
        setTimeout(() => dom.result.classList.remove('error'), 500);
    } else {
        dom.result.classList.remove('error');
    }
    
    dom.result.textContent = formattedResult;
    
    // Remove updating animation after a short delay
    setTimeout(() => dom.result.classList.remove('updating'), 150);
    
    // Render expression with syntax highlighting
    renderExpressionWithHighlight();
    
    // Adjust font sizes for responsive display
    adjustDisplayFontSize();
}

function renderExpressionWithHighlight() {
    const expression = state.expression || '';
    
    // Add typing animation
    dom.expression.classList.add('typing');
    setTimeout(() => dom.expression.classList.remove('typing'), 100);
    
    // Clear previous content
    dom.expression.innerHTML = '';
    
    if (!expression) {
        dom.expression.classList.remove('active');
        return;
    }
    
    // Add active state for cursor
    dom.expression.classList.add('active');
    
    // Enhanced parenthesis matching and highlighting
    const matches = findParenthesisMatches(expression);
    const tokens = tokenizeExpression(expression);
    
    tokens.forEach((token, index) => {
        const span = document.createElement('span');
        span.textContent = token.value;
        
        // Add appropriate classes based on token type
        if (token.type === 'operator') {
            span.classList.add('expression-operator');
            // Add new class for entry animation
            if (index === tokens.length - 1) {
                span.classList.add('new');
                setTimeout(() => span.classList.remove('new'), 200);
            }
        } else if (token.type === 'number') {
            span.classList.add('expression-number');
            // Add new class for entry animation
            if (index === tokens.length - 1) {
                span.classList.add('new');
                setTimeout(() => span.classList.remove('new'), 200);
            }
        } else if (token.type === 'parenthesis') {
            span.classList.add('expression-parenthesis');
            if (matches.has(token.index)) {
                span.classList.add('parenthesis-match');
            }
        }
        
        dom.expression.appendChild(span);
    });
    
    // Remove active cursor after a delay if no more input
    clearTimeout(window.expressionTimeout);
    window.expressionTimeout = setTimeout(() => {
        dom.expression.classList.remove('active');
    }, 1500);
}

function tokenizeExpression(expression) {
    const tokens = [];
    const operatorRegex = /[+\-*/÷×−]/;
    const numberRegex = /[0-9.]/;
    
    for (let i = 0; i < expression.length; i++) {
        const char = expression[i];
        const token = { value: char, index: i };
        
        if (operatorRegex.test(char)) {
            token.type = 'operator';
        } else if (numberRegex.test(char)) {
            token.type = 'number';
        } else if (char === '(' || char === ')') {
            token.type = 'parenthesis';
        } else {
            token.type = 'other';
        }
        
        tokens.push(token);
    }
    
    return tokens;
}

function findParenthesisMatches(expression) {
    const matches = new Set();
    const stack = [];
    
    for (let i = 0; i < expression.length; i++) {
        const char = expression[i];
        
        if (char === '(') {
            stack.push(i);
        } else if (char === ')') {
            if (stack.length > 0) {
                const openIndex = stack.pop();
                matches.add(openIndex);
                matches.add(i);
            }
        }
    }
    
    return matches;
}

function adjustDisplayFontSize() {
    // Reset to default sizes
    dom.expression.style.fontSize = '';
    dom.result.style.fontSize = '';
    
    const container = document.querySelector('.display-content');
    const maxWidth = container.clientWidth - 32;
    
    // Adjust result font size
    let resultSize = parseFloat(getComputedStyle(dom.result).fontSize);
    while (dom.result.scrollWidth > maxWidth && resultSize > 24) {
        resultSize -= 2;
        dom.result.style.fontSize = `${resultSize}px`;
    }
    
    // Adjust expression font size
    let expressionSize = parseFloat(getComputedStyle(dom.expression).fontSize);
    while (dom.expression.scrollWidth > maxWidth && expressionSize > 14) {
        expressionSize -= 1;
        dom.expression.style.fontSize = `${expressionSize}px`;
    }
}

// ==========================================================================
//   History Management
// ==========================================================================

function renderHistory() {
    // Clear with fade out animation for existing items
    const existingItems = dom.historyList.querySelectorAll('.history-item');
    if (existingItems.length > 0) {
        existingItems.forEach((item, index) => {
            item.style.animation = `historyItemSlideOut 0.2s ease-in-out forwards`;
            setTimeout(() => {
                if (item.parentNode) item.remove();
            }, 200);
        });
        
        // Wait for animation to complete before showing new content
        setTimeout(() => {
            renderHistoryContent();
        }, 250);
    } else {
        renderHistoryContent();
    }
}

function renderHistoryContent() {
    dom.historyList.innerHTML = '';
    
    if (state.history.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'history-empty';
        emptyState.innerHTML = `
            <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                <path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/>
            </svg>
            <p class="history-empty-title">No history yet</p>
            <p>Your calculations will appear here</p>
        `;
        emptyState.style.opacity = '0';
        emptyState.style.animation = 'historyItemSlideIn 0.4s ease-out forwards';
        dom.historyList.appendChild(emptyState);
        return;
    }
    
    state.history.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-expression">${item.expression} =</div>
            <div class="history-result">${formatNumber(item.result)}</div>
            <div class="history-timestamp">${formatTimeAgo(item.timestamp)}</div>
        `;
        
        // Add click handlers with enhanced feedback
        historyItem.addEventListener('click', () => {
            // Add selection animation
            historyItem.style.transform = 'scale(0.95)';
            setTimeout(() => {
                historyItem.style.transform = '';
            }, 100);
            
            state.expression = item.result.toString();
            state.result = item.result.toString();
            renderDisplay();
        });
        
        // Add context menu for copy
        historyItem.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            copyToClipboard(`${item.expression} = ${item.result}`);
        });
        
        dom.historyList.appendChild(historyItem);
    });
}

// Add slide out animation keyframes
const slideOutKeyframes = `
@keyframes historyItemSlideOut {
    0% {
        opacity: 1;
        transform: translateX(0) scale(1);
    }
    100% {
        opacity: 0;
        transform: translateX(-20px) scale(0.95);
    }
}
`;

// Inject the keyframes if they don't exist
if (!document.querySelector('#history-animations')) {
    const style = document.createElement('style');
    style.id = 'history-animations';
    style.textContent = slideOutKeyframes;
    document.head.appendChild(style);
}

function addToHistory(expression, result) {
    state.history.unshift({ expression, result, timestamp: Date.now() });
    if (state.history.length > 100) {
        state.history = state.history.slice(0, 100);
    }
    renderHistory();
}

function clearHistory() {
    state.history = [];
    renderHistory();
}

function filterHistory() {
    const searchTerm = dom.historySearch?.value.toLowerCase() || '';
    
    if (!searchTerm) {
        // If search term is empty, render all history items
        renderHistory();
        return;
    }
    
    // Filter history items based on search term
    const filteredHistory = state.history.filter(item => {
        return (
            item.expression.toLowerCase().includes(searchTerm) ||
            formatNumber(item.result).toLowerCase().includes(searchTerm)
        );
    });
    
    // Render filtered history items
    dom.historyList.innerHTML = '';
    
    if (filteredHistory.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'history-empty';
        emptyState.innerHTML = `
            <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                <path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/>
            </svg>
            <p class="history-empty-title">No matching history items</p>
            <p>Try a different search term</p>
        `;
        dom.historyList.appendChild(emptyState);
        return;
    }
    
    filteredHistory.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-expression">${item.expression} =</div>
            <div class="history-result">${formatNumber(item.result)}</div>
            <div class="history-timestamp">${formatTimeAgo(item.timestamp)}</div>
        `;
        
        // Add click handlers
        historyItem.addEventListener('click', () => {
            state.expression = item.result.toString();
            state.result = item.result.toString();
            renderDisplay();
        });
        
        // Add context menu for copy
        historyItem.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            copyToClipboard(`${item.expression} = ${item.result}`);
        });
        
        dom.historyList.appendChild(historyItem);
    });
}

// ==========================================================================
//   Calculator Logic
// ==========================================================================

async function handleButtonClick(event) {
    const button = event.target.closest('.calc-button');
    if (!button) return;
    
    // Add visual feedback with enhanced animations
    button.classList.add('pressed');
    
    // Add loading state for async operations
    if (button.dataset.type === 'equals') {
        button.classList.add('loading');
    }
    
    const { value, type } = button.dataset;
    await handleInput(value, type);
    
    // Remove loading state
    button.classList.remove('loading');
    
    // Remove pressed state with appropriate timing
    const animationDuration = type === 'equals' ? 140 : 140;
    setTimeout(() => button.classList.remove('pressed'), animationDuration);
}

async function handleInput(value, type) {
    switch (type) {
        case 'number':
            handleNumberInput(value);
            break;
        case 'operator':
            handleOperatorInput(value);
            break;
        case 'clear':
            handleClearInput(value);
            break;
        case 'equals':
            await calculate();
            break;
        case 'memory':
            handleMemoryFunction(value);
            break;
    }
    renderDisplay();
}

function handleNumberInput(value) {
    // Clear result if starting a new calculation after equals
    if (state.result !== '0' && state.expression === state.result) {
        state.expression = '';
    }
    
    // Handle decimal point logic
    if (value === '.') {
        const lastNumber = getLastNumber(state.expression);
        if (lastNumber && lastNumber.includes('.')) {
            return; // Don't add multiple decimal points
        }
        if (state.expression === '' || /[+\-*/÷×−()]$/.test(state.expression)) {
            state.expression += '0.';
            return;
        }
    }
    
    state.expression += value;
}

function handleOperatorInput(value) {
    if (state.expression === '') {
        if (value === '-' || value === '−') {
            state.expression = '-';
        }
        return;
    }
    
    // Replace last operator if one exists
    if (/[+\-*/÷×−]$/.test(state.expression)) {
        state.expression = state.expression.slice(0, -1) + value;
    } else {
        state.expression += value;
    }
}

function handleClearInput(value) {
    if (value === 'AC') {
        state.expression = '';
        state.result = '0';
    } else if (value === 'C') {
        if (state.expression.length > 0) {
            state.expression = state.expression.slice(0, -1);
        }
        if (state.expression === '') {
            state.result = '0';
        }
    }
}

function getLastNumber(expression) {
    const match = expression.match(/(\d*\.?\d*)$/);
    return match ? match[1] : '';
}

async function calculate() {
    if (!state.expression) return;
    
    try {
        // Normalize operators for mathjs
        const normalizedExpression = state.expression
            .replace(/÷/g, '/')
            .replace(/×/g, '*')
            .replace(/−/g, '-');
            
        const response = await window.electronAPI.calculate(normalizedExpression);
        
        if (response.success) {
            const newResult = response.result.toString();
            addToHistory(state.expression, response.result);
            state.lastResult = newResult;
            state.result = newResult;
            state.expression = newResult;
        } else {
            state.result = 'Error';
        }
    } catch (error) {
        state.result = 'Error';
        console.error('Calculation error:', error);
    }
}

function handleMemoryFunction(value) {
    const currentResult = parseFloat(state.result);
    
    switch (value) {
        case 'M+':
            if (!isNaN(currentResult)) {
                state.memory += currentResult;
                showToast(`Memory: ${formatNumber(state.memory)}`);
            }
            break;
        case 'M-':
            if (!isNaN(currentResult)) {
                state.memory -= currentResult;
                showToast(`Memory: ${formatNumber(state.memory)}`);
            }
            break;
        case 'MR':
            state.expression = state.memory.toString();
            state.result = state.memory.toString();
            break;
        case 'MC':
            state.memory = 0;
            showToast('Memory cleared');
            break;
    }
}

// ==========================================================================
//   Keyboard Support
// ==========================================================================

async function handleKeyboardEvent(event) {
    if (isInputFocused()) return;
    
    const key = event.key;
    const keyMappings = {
        '0': { value: '0', type: 'number' },
        '1': { value: '1', type: 'number' },
        '2': { value: '2', type: 'number' },
        '3': { value: '3', type: 'number' },
        '4': { value: '4', type: 'number' },
        '5': { value: '5', type: 'number' },
        '6': { value: '6', type: 'number' },
        '7': { value: '7', type: 'number' },
        '8': { value: '8', type: 'number' },
        '9': { value: '9', type: 'number' },
        '.': { value: '.', type: 'number' },
        '+': { value: '+', type: 'operator' },
        '-': { value: '-', type: 'operator' },
        '*': { value: '*', type: 'operator' },
        '/': { value: '/', type: 'operator' },
        '(': { value: '(', type: 'number' },
        ')': { value: ')', type: 'number' },
        'Enter': { value: '=', type: 'equals' },
        '=': { value: '=', type: 'equals' },
        'Escape': { value: 'AC', type: 'clear' },
        'Backspace': { value: 'C', type: 'clear' },
        'Delete': { value: 'AC', type: 'clear' }
    };
    
    // Handle Ctrl+C for copy
    if (event.ctrlKey && key === 'c') {
        event.preventDefault();
        copyToClipboard(state.result);
        return;
    }
    
    // Handle Ctrl+V for paste
    if (event.ctrlKey && key === 'v') {
        event.preventDefault();
        pasteFromClipboard();
        return;
    }
    
    const mapping = keyMappings[key];
    if (mapping) {
        event.preventDefault();
        await handleInput(mapping.value, mapping.type);
        
        // Highlight corresponding button
        highlightButton(mapping.value);
    }
}

function highlightButton(value) {
    const button = document.querySelector(`[data-value="${value}"]`);
    if (button) {
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 150);
    }
}

function isInputFocused() {
    const activeElement = document.activeElement;
    return activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.tagName === 'SELECT' ||
        activeElement.contentEditable === 'true'
    );
}

async function pasteFromClipboard() {
    try {
        const text = await navigator.clipboard.readText();
        const cleanText = text.replace(/[^0-9+\-*/().]/g, '');
        if (cleanText) {
            state.expression = cleanText;
            renderDisplay();
        }
    } catch (error) {
        console.error('Paste failed:', error);
    }
}

// ==========================================================================
//   History Panel Management
// ==========================================================================

function toggleHistoryPanel() {
    const isNarrowScreen = dom.appContainer.offsetWidth <= 600;
    
    state.isHistoryVisible = !state.isHistoryVisible;
    
    // Add sliding animations
    if (state.isHistoryVisible) {
        dom.historyPanel.classList.add('sliding-in');
        setTimeout(() => dom.historyPanel.classList.remove('sliding-in'), 400);
    } else {
        dom.historyPanel.classList.add('sliding-out');
        setTimeout(() => dom.historyPanel.classList.remove('sliding-out'), 400);
    }
    
    if (isNarrowScreen) {
        // Mobile animation - slide in/out
        if (state.isHistoryVisible) {
            dom.historyPanel.classList.add('mobile-visible');
            dom.historyPanel.classList.remove('desktop-hidden');
        } else {
            dom.historyPanel.classList.remove('mobile-visible');
        }
    } else {
        // Desktop animation - grid collapse
        if (state.isHistoryVisible) {
            // Show history panel
            dom.appContainer.classList.remove('history-hidden');
        } else {
            // Hide history panel
            dom.appContainer.classList.add('history-hidden');
        }
    }
    
    // Update button icon
    updateHistoryToggleIcon();
}

function updateHistoryToggleIcon() {
    const icon = dom.historyToggle?.querySelector('svg');
    if (icon) {
        if (state.isHistoryVisible) {
            // Show close/hide icon when history is visible (to indicate "click to hide")
            icon.innerHTML = '<path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>';
        } else {
            // Show history icon (clock) when history is hidden (to indicate "click to show")
            icon.innerHTML = '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M8 4a.5.5 0 0 0-1 0v3.5H4.5a.5.5 0 0 0 0 1H8a.5.5 0 0 0 .5-.5V4z"/>';
        }
    }
}

function handleResponsiveLayout() {
    const isNarrowScreen = dom.appContainer.offsetWidth <= 600;
    
    if (!isNarrowScreen) {
        // Switching to desktop mode - clean up mobile classes
        dom.historyPanel.classList.remove('mobile-visible');
        
        // Apply grid classes based on current state
        if (state.isHistoryVisible) {
            dom.appContainer.classList.remove('history-hidden');
        } else {
            dom.appContainer.classList.add('history-hidden');
        }
    } else {
        // Switching to mobile mode - clean up desktop classes
        dom.appContainer.classList.remove('history-hidden');
        
        // Apply mobile classes based on current state
        if (state.isHistoryVisible) {
            dom.historyPanel.classList.add('mobile-visible');
        } else {
            dom.historyPanel.classList.remove('mobile-visible');
        }
    }
    
    // Update history toggle icon
    updateHistoryToggleIcon();
}

// ==========================================================================
//   Settings Management
// ==========================================================================

function toggleSettingsModal(show) {
    dom.settingsModal.hidden = !show;
    if (show) {
        dom.themeSelect.value = state.theme;
        dom.alwaysOnTopToggle.checked = state.alwaysOnTop;
    }
}

function applyTheme() {
    const theme = state.theme === 'system' ? getSystemTheme() : state.theme;
    
    // Add theme switching animation
    document.body.classList.add('theme-switching');
    
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme stylesheet
    const themeLink = document.getElementById('theme-link');
    if (themeLink) {
        themeLink.href = `themes/${theme}.css`;
    }
    
    // Remove theme switching class after animation
    setTimeout(() => {
        document.body.classList.remove('theme-switching');
    }, 600);
}

function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// ==========================================================================
//   Initialization
// ==========================================================================

function setupEventListeners() {
    // Calculator button clicks
    dom.calculatorGrid.addEventListener('click', handleButtonClick);
    
    // History controls
    dom.clearHistory.addEventListener('click', clearHistory);
    dom.historyToggle?.addEventListener('click', toggleHistoryPanel);
    
    // History search
    dom.historySearch?.addEventListener('input', filterHistory);
    
    // Settings controls
    dom.settingsButton.addEventListener('click', () => toggleSettingsModal(true));
    dom.closeSettings.addEventListener('click', () => toggleSettingsModal(false));
    dom.settingsModal.addEventListener('click', (e) => {
        if (e.target === dom.settingsModal) {
            toggleSettingsModal(false);
        }
    });
    
    // Theme and settings changes
    dom.themeSelect.addEventListener('change', (e) => {
        state.theme = e.target.value;
        applyTheme();
        localStorage.setItem('calculator-theme', state.theme);
    });
    
    dom.alwaysOnTopToggle.addEventListener('change', (e) => {
        state.alwaysOnTop = e.target.checked;
        localStorage.setItem('calculator-always-on-top', state.alwaysOnTop);
        if (window.electronAPI?.toggleAlwaysOnTop) {
            window.electronAPI.toggleAlwaysOnTop(state.alwaysOnTop);
        }
    });
    
    // System theme change detection
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.theme === 'system') {
            applyTheme();
        }
    });
    
    // Keyboard support
    document.addEventListener('keydown', handleKeyboardEvent);
    
    // Window resize handling
    window.addEventListener('resize', () => {
        adjustDisplayFontSize();
        handleResponsiveLayout();
    });
    
    // Copy result on double-click
    dom.result.addEventListener('dblclick', () => {
        copyToClipboard(state.result);
    });
}

function loadSettings() {
    // Load saved settings
    const savedTheme = localStorage.getItem('calculator-theme');
    if (savedTheme) {
        state.theme = savedTheme;
    }
    
    const savedAlwaysOnTop = localStorage.getItem('calculator-always-on-top');
    if (savedAlwaysOnTop !== null) {
        state.alwaysOnTop = savedAlwaysOnTop === 'true';
    }
    
    // Load history
    const savedHistory = localStorage.getItem('calculator-history');
    if (savedHistory) {
        try {
            state.history = JSON.parse(savedHistory);
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    }
}

function saveSettings() {
    // Auto-save settings and history
    localStorage.setItem('calculator-theme', state.theme);
    localStorage.setItem('calculator-always-on-top', state.alwaysOnTop);
    localStorage.setItem('calculator-history', JSON.stringify(state.history.slice(0, 50)));
}

function init() {
    // Load settings first
    loadSettings();
    
    // Set initial history visibility state
    state.isHistoryVisible = true; // Start with history visible
    
    // Render initial state
    renderDisplay();
    renderHistory();
    applyTheme();
    handleResponsiveLayout();
    
    // Setup all event listeners
    setupEventListeners();
    
    // Auto-save periodically
    setInterval(saveSettings, 30000); // Save every 30 seconds
    
    // Save on window unload
    window.addEventListener('beforeunload', saveSettings);
    
    console.log('BetterCalc initialized successfully');
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}