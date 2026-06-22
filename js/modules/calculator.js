/* ==========================================================================
   Calculator Logic Module
   Handles all calculator operations and input processing
   ========================================================================== */

import { state, updateState, resetState, addToHistory, getState } from './state.js';
import { updateDisplay } from './display.js';
import { renderHistory } from './history.js';
import { showToast } from './toast.js';
import { decimalToRational, rationalToDecimal } from './utils.js';
import { scientificCalculations } from './scientificMode.js';
import { mathematicalConstants, getConstant, getAllConstants } from './constants.js';

export const initCalculator = () => {
  const keypad = document.querySelector('.keypad');
  keypad?.addEventListener('click', handleButtonClick);
  
  // Add keyboard support
  document.addEventListener('keydown', handleKeyboardInput);
  
  // Add paste support
  document.addEventListener('paste', handlePaste);
  
  // Add scientific mode toggle support
  const scientificToggle = document.querySelector('[data-action="toggle-scientific"]');
  scientificToggle?.addEventListener('click', toggleScientificMode);
  
  // Add shift mode toggle support
  const shiftToggle = document.querySelector('[data-action="toggle-shift"]');
  shiftToggle?.addEventListener('click', toggleShiftMode);
  
  // Add angle mode toggle support
  const angleToggle = document.querySelector('[data-action="toggle-angle"]');
  angleToggle?.addEventListener('click', toggleAngleMode);
  
  // Restore scientific mode state from localStorage
  restoreScientificModeState();
};

const handleButtonClick = async (event) => {
  const button = event.target.closest('.btn');
  if (!button) return;
  
  // Add visual feedback
  button.classList.add('btn--pressed');
  
  // Add loading state for calculation
  if (button.dataset.type === 'equals') {
    button.classList.add('btn--loading');
  }
  
  const { value, type } = button.dataset;
  
  // Use shift value if in shift mode and shift value exists
  let actualValue = value;
  if (state.isShiftMode && button.dataset.shiftValue && type === 'function') {
    actualValue = button.dataset.shiftValue;
  }
  
  
  await handleInput(actualValue, type);
  
  // Remove loading state
  button.classList.remove('btn--loading');
  
  // Remove pressed state
  setTimeout(() => {
    button.classList.remove('btn--pressed');
  }, 150);
};

const handleInput = async (value, type) => {
  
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
    case 'function':
      handleFunctionInput(value);
      break;
  }
  
  updateDisplay();
  saveToLocalStorage();
};

const handleNumberInput = (value) => {
  // If we just calculated and user enters a number, start fresh calculation
  if (state.hasCalculated && state.expression === state.result) {
    updateState({
      expression: value,
      hasCalculated: false,
      calculatedExpression: ''
    });
    return;
  }
  
  // Handle decimal point logic
  if (value === '.') {
    const lastNumber = getLastNumber(state.expression);
    if (lastNumber && lastNumber.includes('.')) {
      return; // Don't add multiple decimal points
    }
    if (state.expression === '' || /[+\-*/÷×−()]$/.test(state.expression)) {
      updateState({ expression: state.expression + '0.' });
      return;
    }
  }
  
  updateState({ expression: state.expression + value });
};

const handleOperatorInput = (value) => {
  // If we just calculated and user enters an operator, continue with the result
  if (state.hasCalculated && state.expression === state.result) {
    updateState({
      expression: state.result + value,
      hasCalculated: false,
      calculatedExpression: ''
    });
    return;
  }
  
  if (state.expression === '') {
    if (value === '-' || value === '−') {
      updateState({ expression: '-' });
    }
    return;
  }
  
  // Replace last operator if one exists
  if (/[+\-*/÷×−]$/.test(state.expression)) {
    const newExpression = state.expression.slice(0, -1) + value;
    updateState({ expression: newExpression });
  } else {
    updateState({ expression: state.expression + value });
  }
};

const handleClearInput = (value) => {
  if (value === 'AC') {
    resetState();
  } else if (value === 'C') {
    if (state.expression.length > 0) {
      const newExpression = state.expression.slice(0, -1);
      updateState({ expression: newExpression });
      
      if (newExpression === '') {
        updateState({ result: '0' });
      }
    }
  }
};

const calculate = async () => {
  if (!state.expression) return;


  try {
    // Normalize operators for evaluation
    let normalizedExpression = state.expression
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-')
      .replace(/%/g, '/100')
      .replace(/\^/g, '**') // Handle power operator
      .replace(/π/g, 'Math.PI') // Replace pi symbol
      .replace(/mod/g, '%') // Replace mod with %
      .replace(/10\^/g, '10**') // Handle 10^x cases
      .replace(/(^|[^a-zA-Z])e([^a-zA-Z]|$)/g, '$1Math.E$2'); // Replace standalone 'e' only when not part of a word

    // Handle implicit multiplication: number followed by opening parenthesis
    // Examples: 9(50) -> 9*(50), 2.5(3+4) -> 2.5*(3+4)
    normalizedExpression = normalizedExpression.replace(/(\d)(\()/g, '$1*$2');
    
    // Handle implicit multiplication: closing parenthesis followed by opening parenthesis
    // Examples: (2+3)(4+5) -> (2+3)*(4+5)
    normalizedExpression = normalizedExpression.replace(/(\))(\()/g, '$1*$2');
    
    // Handle implicit multiplication: closing parenthesis followed by number
    // Examples: (2+3)4 -> (2+3)*4
    normalizedExpression = normalizedExpression.replace(/(\))(\d)/g, '$1*$2');


    // Auto-close parentheses
    const openParenCount = (normalizedExpression.match(/\(/g) || []).length;
    const closeParenCount = (normalizedExpression.match(/\)/g) || []).length;
    if (openParenCount > closeParenCount) {
      normalizedExpression += ')'.repeat(openParenCount - closeParenCount);
    }

    // Handle factorial
    normalizedExpression = normalizedExpression.replace(/(\d+\.?\d*)!/g, 'factorial($1)');

    const evaluateExpression = (expression) => {
      try {
        // Handle infix notation for nthroot and logx first
        let infixProcessed = expression;
        
        // Convert "root nthroot number" to "nthroot(number, root)" 
        infixProcessed = infixProcessed.replace(/(\d+\.?\d*)\s+nthroot\s+(\d+\.?\d*)/g, 'nthroot($2, $1)');
        
        // Convert "base logx number" to "logx(base, number)"  
        infixProcessed = infixProcessed.replace(/(\d+\.?\d*)\s+logx\s+(\d+\.?\d*)/g, 'logx($1, $2)');
        
        // Replace function calls
        const functionReplaced = infixProcessed.replace(/(sin|cos|tan|asin|acos|atan|ln|log|exp|sqrt|cbrt|abs|floor|ceil|round|factorial|log10|reciprocal|nthroot|logx)\(([^)]+)\)/g, (match, func, arg) => {
          return `scientific.${func}(${arg})`
        });
        
        // NOW replace constants - after function names are protected
        // Only replace constants when they appear as standalone symbols
        let constantsReplaced = functionReplaced;
        
        // Get all constants (predefined and custom)
        const allConstants = getAllConstants();
        
        // Process each constant
        allConstants.forEach(constant => {
          const symbol = constant.symbol;
          
          // Only replace single character symbols when they appear standalone (word boundaries)
          if (symbol.length === 1 && /^[a-zA-Z]$/.test(symbol)) {
            // Use word boundaries to only replace standalone letters
            const regex = new RegExp(`\\b${symbol}\\b`, 'g');
            constantsReplaced = constantsReplaced.replace(regex, constant.value.toString());
          } else {
            // For multi-character symbols like π, √2, etc., replace normally
            const escapedSymbol = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapedSymbol, 'g');
            constantsReplaced = constantsReplaced.replace(regex, constant.value.toString());
          }
        });
        
        const funcBody = `
          const {
            pow, mod, sin, cos, tan, asin, acos, atan,
            log, ln, exp, sqrt, cbrt, abs, factorial,
            floor, ceil, round, log10, reciprocal, nthroot
          } = scientific;
          
          // Shadowing for safety
          const window = undefined;
          const document = undefined;
          
          return ${constantsReplaced};
        `;
        
        const func = new Function('scientific', 'Math', funcBody);
        return func(scientificCalculations, Math);
      } catch (e) {
        console.error("Evaluation error:", e);
        return 'Error';
      }
    };

    const result = evaluateExpression(normalizedExpression);

    const roundToPrecision = (num, precision = 12) => {
        if (typeof num !== 'number' || isNaN(num)) return num;
        if (Number.isInteger(num)) return num;
        return parseFloat(num.toPrecision(precision));
    }

    if (result !== 'Error' && typeof result !== 'undefined') {
      const roundedResult = roundToPrecision(result);
      let newResult = roundedResult.toString();
      let calculatedExpr = state.expression; // Store the original expression

      if (state.isRationalFormat) {
        newResult = decimalToRational(newResult);
      }

      addToHistory(state.expression, roundedResult);
      updateState({
        lastResult: newResult,
        result: newResult,
        expression: newResult, // Main display shows result
        calculatedExpression: calculatedExpr, // Sub display shows original expression
        hasCalculated: true
      });
      renderHistory();
      updateDisplay(); // Update display after calculation
    } else {
      updateState({ result: 'Error' });
      updateDisplay(); // Update display to show error
    }
  } catch (error) {
    updateState({ result: 'Error' });
    updateDisplay(); // Update display to show error
    console.error('Calculation error:', error);
  }
};

const handleFunctionInput = (value) => {
  
  // Handle shift toggle
  if (value === 'shift') {
    const newShiftMode = !state.isShiftMode;
    updateState({ isShiftMode: newShiftMode });
    updateShiftButtonUI(newShiftMode);
    return;
  }
  
  // Special handling for functions that operate on the previous result
  const unaryFunctions = ['sqrt', 'reciprocal', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
                          'ln', 'log', 'exp', 'cbrt', 'abs', 'factorial', 'floor', 'ceil',
                          'square', 'x^2', 'x^3'];
  
  // If we just calculated and user enters a unary function, apply it to the result
  if (state.hasCalculated && state.expression === state.result && unaryFunctions.includes(value)) {
    let functionText = '';
    
    // Handle postfix operations differently
    if (['factorial', 'square', 'x^2', 'x^3'].includes(value)) {
      switch (value) {
        case 'factorial':
          functionText = state.result + '!';
          break;
        case 'square':
        case 'x^2':
          functionText = state.result + '^2';
          break;
        case 'x^3':
          functionText = state.result + '^3';
          break;
      }
    } else {
      // Prefix functions
      switch (value) {
        case 'sqrt':
          functionText = 'sqrt(' + state.result + ')';
          break;
        case 'reciprocal':
          functionText = 'reciprocal(' + state.result + ')';
          break;
        case 'sin':
          functionText = 'sin(' + state.result + ')';
          break;
        case 'cos':
          functionText = 'cos(' + state.result + ')';
          break;
        case 'tan':
          functionText = 'tan(' + state.result + ')';
          break;
        case 'asin':
          functionText = 'asin(' + state.result + ')';
          break;
        case 'acos':
          functionText = 'acos(' + state.result + ')';
          break;
        case 'atan':
          functionText = 'atan(' + state.result + ')';
          break;
        case 'ln':
          functionText = 'ln(' + state.result + ')';
          break;
        case 'log':
          functionText = 'log(' + state.result + ')';
          break;
        case 'exp':
          functionText = 'exp(' + state.result + ')';
          break;
        case 'cbrt':
          functionText = 'cbrt(' + state.result + ')';
          break;
        case 'abs':
          functionText = 'abs(' + state.result + ')';
          break;
        case 'floor':
          functionText = 'floor(' + state.result + ')';
          break;
        case 'ceil':
          functionText = 'ceil(' + state.result + ')';
          break;
      }
    }
    
    updateState({
      expression: functionText,
      hasCalculated: false,
      calculatedExpression: ''
    });
    return;
  }
  
  // If we just calculated and user enters a binary function, continue with the result
  if (state.hasCalculated && state.expression === state.result &&
      !unaryFunctions.includes(value) && value !== 'rational') {
    updateState({
      expression: state.result,
      hasCalculated: false,
      calculatedExpression: ''
    });
  }
  
  let functionText = '';
  
  switch (value) {
    case 'sqrt':
      functionText = 'sqrt(';
      break;
      
    case 'square':
      // For square, we need to handle it differently since it's a postfix operation
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        // If there's an expression and it doesn't end with an operator or opening parenthesis
        functionText = '^2';
      } else {
        // If expression is empty or ends with operator, we'll add it after the number
        functionText = '^2';
      }
      break;
      
    case 'rational':
      // Toggle between decimal and rational format
      const newRationalFormat = !state.isRationalFormat;
      updateState({ isRationalFormat: newRationalFormat });
      
      // Convert the current result between formats
      if (state.result && state.result !== '0' && state.result !== 'Error') {
        let newResult;
        let newExpression;
        
        if (newRationalFormat) {
          // Switching to rational format
          newResult = decimalToRational(state.result);
          newExpression = "Converted Expression";
        } else {
          // Switching back to decimal format
          newResult = rationalToDecimal(state.result);
          newExpression = newResult;
        }
        
        updateState({
          result: newResult,
          expression: newExpression
        });
      }
      return; // Don't add anything to the expression
      
    case 'reciprocal':
      functionText = 'reciprocal(';
      break;
      
    // Scientific functions
    case 'sin':
      functionText = 'sin(';
      break;
    case 'cos':
      functionText = 'cos(';
      break;
    case 'tan':
      functionText = 'tan(';
      break;
    case 'asin':
      functionText = 'asin(';
      break;
    case 'acos':
      functionText = 'acos(';
      break;
    case 'atan':
      functionText = 'atan(';
      break;
    case 'ln':
      functionText = 'ln(';
      break;
    case 'log':
      functionText = 'log(';
      break;
    case 'exp':
      functionText = 'exp(';
      break;
    case 'pow':
      functionText = '^(';
      break;
    case 'cbrt':
      functionText = 'cbrt(';
      break;
    case 'nthroot':
      // More intuitive: root [nthroot] number -> becomes nthroot(number, root)
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        functionText = ' nthroot ';
      } else {
        functionText = 'nthroot(';
      }
      break;
    case 'abs':
      functionText = 'abs(';
      break;
    case 'factorial':
      // Factorial is a postfix operation
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        functionText = '!';
      } else {
        functionText = '!';
      }
      break;
    case 'mod':
      functionText = ' mod ';
      break;
    case 'pi':
      functionText = 'π';
      break;
      
    // Additional shift functions
    case '10^x':
      functionText = '10^(';
      break;
    case 'x^2':
      // For square, we need to handle it differently since it's a postfix operation
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        functionText = '^2';
      } else {
        functionText = '^2';
      }
      break;
    case 'x^3':
      // For cube, we need to handle it differently since it's a postfix operation
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        functionText = '^3';
      } else {
        functionText = '^3';
      }
      break;
    case 'floor':
      functionText = 'floor(';
      break;
    case 'ceil':
      functionText = 'ceil(';
      break;
    case 'e':
      functionText = 'e';
      break;
    case 'logx':
      // More intuitive: base [logx] number -> becomes logx(base, number)  
      if (state.expression && !/[+\-*/÷×−(]$/.test(state.expression)) {
        functionText = ' logx ';
      } else {
        functionText = 'logx(';
      }
      break;
      
    default:
      return;
  }
  
  
  // Add the function to the expression
  updateState({ expression: state.expression + functionText });
};

// Update shift button UI to show active state
const updateShiftButtonUI = (isActive) => {
  // Update the display control shift button
  const displayShiftButton = document.querySelector('[data-action="toggle-shift"]');
  if (displayShiftButton) {
    if (isActive) {
      displayShiftButton.classList.add('display__control-btn--active');
    } else {
      displayShiftButton.classList.remove('display__control-btn--active');
    }
  }
  
  // Update all scientific buttons to show shift values
  updateScientificButtonLabels(isActive);
};

// Symbol mapping for shift mode display
const shiftSymbolMapping = {
  'asin': 'sin⁻¹',
  'acos': 'cos⁻¹', 
  'atan': 'tan⁻¹',
  'exp': 'eˣ',
  'logx': 'logₓ',
  'nthroot': 'ⁿ√x',
  'abs': '|x|',
  'percent': '%',
  'rand': '⚃'
};

// Update scientific button labels based on shift state
const updateScientificButtonLabels = (isShiftMode) => {
  const scientificButtons = document.querySelectorAll('.keypad__layout--scientific .btn[data-shift-value]');
  
  scientificButtons.forEach(button => {
    const shiftValue = button.dataset.shiftValue;
    const originalValue = button.dataset.value;
    
    // Add subtle animation class
    button.classList.add('btn--text-changing');
    
    // Change text at the midpoint of the subtle animation
    setTimeout(() => {
      if (isShiftMode) {
        // Store original text if not already stored
        if (!button.dataset.originalText) {
          button.dataset.originalText = button.textContent;
        }
        button.textContent = shiftSymbolMapping[shiftValue] || shiftValue;
      } else {
        // Restore original text
        if (button.dataset.originalText) {
          button.textContent = button.dataset.originalText;
        }
      }
    }, 75); // Half of the fast animation duration (150ms)
    
    // Remove animation class after animation completes
    setTimeout(() => {
      button.classList.remove('btn--text-changing');
    }, 150); // Full fast animation duration
  });
};

const handlePaste = async (event) => {
  if (isInputFocused()) return;
  
  event.preventDefault();
  
  try {
    const pastedText = event.clipboardData.getData('text');
    
    // Clean and validate the pasted text
    const cleanedText = pastedText.trim();
    if (!cleanedText) return;
    
    // Check if pasted text contains an equals sign
    const hasEquals = cleanedText.includes('=');
    let expressionToPaste = cleanedText;
    
    if (hasEquals) {
      // Split on equals and take only the part before it
      expressionToPaste = cleanedText.split('=')[0].trim();
    }
    
    // Only allow numbers, operators, parentheses, decimal points, and power operator
    const validCharacters = /^[0-9+\-*/÷×−().π e√²³!%^ ]*$/;
    if (!validCharacters.test(expressionToPaste)) {
      showToast({ message: 'Invalid characters in clipboard', type: 'error' });
      return;
    }
    
    // Clear result if starting new calculation after equals
    if (state.result !== '0' && state.expression === state.result) {
      updateState({ expression: '' });
    }
    
    // Replace clipboard operators with internal representations
    let processedText = expressionToPaste
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-')
      .replace(/\s+/g, ''); // Remove spaces
    
    // Add the processed text to current expression
    updateState({ expression: state.expression + processedText });
    
    // If original text had equals, auto-calculate immediately
    if (hasEquals) {
      try {
        await calculate();
      } catch (error) {
        console.error('Auto-calculate error:', error);
      }
    } else {
      // Only update display if we're not calculating
      updateDisplay();
    }
    
    saveToLocalStorage();
    showToast({ message: 'Pasted from clipboard', type: 'success' });
  } catch (error) {
    console.error('Paste error:', error);
    showToast({ message: 'Failed to paste', type: 'error' });
  }
};

const handleKeyboardInput = async (event) => {
  if (isInputFocused()) return;
  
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
    '^': { value: '^', type: 'operator' },
    '(': { value: '(', type: 'number' },
    ')': { value: ')', type: 'number' },
    'Enter': { value: '=', type: 'equals' },
    '=': { value: '=', type: 'equals' },
    'Escape': { value: 'AC', type: 'clear' },
    'Backspace': { value: 'C', type: 'clear' },
    'Delete': { value: 'AC', type: 'clear' },
    // Scientific function shortcuts
    'l': { value: 'log', type: 'function' },
    'n': { value: 'ln', type: 'function' },
    'e': { value: 'exp', type: 'function' },
    'r': { value: 'reciprocal', type: 'function' },
    's': { value: 'sin', type: 'function' },
    'c': { value: 'cos', type: 'function' },
    't': { value: 'tan', type: 'function' },
    'q': { value: 'sqrt', type: 'function' }
  };
  
  // Handle Ctrl+C for copy
  if (event.ctrlKey && event.key === 'c') {
    event.preventDefault();
    navigator.clipboard?.writeText(state.result);
    showToast({ message: 'Copied to clipboard', type: 'success' });
    return;
  }
  
  const mapping = keyMappings[event.key];
  if (mapping) {
    event.preventDefault();
    await handleInput(mapping.value, mapping.type);
    
    // Highlight corresponding button
    highlightButton(mapping.value);
  }
};

const highlightButton = (value) => {
  const button = document.querySelector(`[data-value="${value}"]`);
  if (button) {
    button.classList.add('btn--pressed');
    setTimeout(() => {
      button.classList.remove('btn--pressed');
    }, 150);
  }
};

const isInputFocused = () => {
  const activeElement = document.activeElement;
  return activeElement && (
    activeElement.tagName === 'INPUT' ||
    activeElement.tagName === 'TEXTAREA' ||
    activeElement.tagName === 'SELECT' ||
    activeElement.contentEditable === 'true' ||
    activeElement.classList.contains('display__expression-input')
  );
};

const getLastNumber = (expression) => {
  const match = expression.match(/(\d*\.?\d*)$/);
  return match ? match[1] : '';
};

const saveToLocalStorage = () => {
  try {
    localStorage.setItem('calculator-state', JSON.stringify({
      theme: state.theme,
      alwaysOnTop: state.alwaysOnTop,
      history: state.history.slice(0, 50),
      isScientificMode: state.isScientificMode,
      isShiftMode: state.isShiftMode
    }));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

// Restore Scientific Mode State Function
const restoreScientificModeState = () => {
  // Try to restore state from localStorage
  try {
    const savedState = localStorage.getItem('calculator-state');
    if (savedState) {
      const parsedState = JSON.parse(savedState);
      
      // Update state with saved values
      if (parsedState.isScientificMode !== undefined) {
        updateState({ isScientificMode: parsedState.isScientificMode });
      }
      
      if (parsedState.isShiftMode !== undefined) {
        updateState({ isShiftMode: parsedState.isShiftMode });
      }
    }
  } catch (error) {
    console.error('Failed to restore state from localStorage:', error);
  }
  
  // This function is called after settings are loaded
  // The state.isScientificMode should already be updated by settings.js
  if (state.isScientificMode) {
    const standardLayout = document.querySelector('.keypad__layout--standard');
    const scientificLayout = document.querySelector('.keypad__layout--scientific');
    const toggleBtn = document.querySelector('[data-action="toggle-scientific"]');
    const shiftBtn = document.querySelector('[data-action="toggle-shift"]');
    const angleBtn = document.querySelector('[data-action="toggle-angle"]');
    const scientificGroup = document.querySelector('.display__scientific-group');
    
    // Switch to scientific mode without triggering toggle animation
    standardLayout.style.display = 'none';
    scientificLayout.style.display = 'flex';
    scientificLayout.style.flexDirection = 'column';
    scientificLayout.style.gap = 'var(--space-4)';
    toggleBtn?.classList.add('display__control-btn--active');
    
    // Show scientific group and buttons immediately (no animation on restore)
    scientificGroup?.classList.add('display__scientific-group--active');
    shiftBtn.style.display = 'flex';
    shiftBtn.classList.add('display__control-btn--visible');
    angleBtn.style.display = 'flex';
    angleBtn.classList.add('display__control-btn--visible');
    
    // Update shift button UI if shift mode was active
    if (state.isShiftMode) {
      updateShiftButtonUI(true);
    }
  }
};

// Scientific Mode Toggle Function
const toggleScientificMode = () => {
  const newScientificMode = !state.isScientificMode;
  updateState({ isScientificMode: newScientificMode });
  
  const standardLayout = document.querySelector('.keypad__layout--standard');
  const scientificLayout = document.querySelector('.keypad__layout--scientific');
  const toggleBtn = document.querySelector('[data-action="toggle-scientific"]');
  const shiftBtn = document.querySelector('[data-action="toggle-shift"]');
  const angleBtn = document.querySelector('[data-action="toggle-angle"]');
  const scientificGroup = document.querySelector('.display__scientific-group');
  
  if (newScientificMode) {
    // Switch to scientific mode
    standardLayout.style.display = 'none';
    scientificLayout.style.display = 'flex';
    scientificLayout.style.flexDirection = 'column';
    scientificLayout.style.gap = 'var(--space-4)';
    toggleBtn?.classList.add('display__control-btn--active');
    
    // Animate the scientific group box
    scientificGroup?.classList.add('display__scientific-group--active');
    
    // Show shift button and trigger animation
    shiftBtn.style.display = 'flex';
    // Force reflow to ensure initial state is rendered
    shiftBtn.offsetHeight;
    setTimeout(() => {
      shiftBtn.classList.add('display__control-btn--visible');
    }, 100);
    
    // Show angle button and trigger animation
    angleBtn.style.display = 'flex';
    // Force reflow to ensure initial state is rendered
    angleBtn.offsetHeight;
    setTimeout(() => {
      angleBtn.classList.add('display__control-btn--visible');
    }, 200);
    
    // Close other panels when scientific mode is opened
    const constantsSidebar = document.querySelector('.constants-sidebar');
    if (constantsSidebar?.classList.contains('constants-sidebar--visible')) {
      const constantsToggle = document.querySelector('[data-action="toggle-constants"]');
      constantsSidebar.classList.remove('constants-sidebar--visible');
      constantsToggle?.classList.remove('display__control-btn--active');
    }
    
    const historySidebar = document.querySelector('.sidebar');
    if (historySidebar?.classList.contains('sidebar--visible')) {
      const historyToggle = document.querySelector('[data-action="toggle-history"]');
      historySidebar.classList.remove('sidebar--visible');
      historyToggle?.classList.remove('display__control-btn--active');
    }
  } else {
    // Switch back to standard mode
    standardLayout.style.display = 'flex';
    standardLayout.style.flexDirection = 'column';
    standardLayout.style.gap = 'var(--space-4)';
    scientificLayout.style.display = 'none';
    toggleBtn?.classList.remove('display__control-btn--active');
    
    // Animate out the scientific group box
    scientificGroup?.classList.remove('display__scientific-group--active');
    
    // Hide shift and angle buttons with sliding out animation
    shiftBtn.classList.remove('display__control-btn--visible');
    shiftBtn.classList.add('display__control-btn--sliding-out');
    angleBtn.classList.remove('display__control-btn--visible');
    angleBtn.classList.add('display__control-btn--sliding-out');
    
    setTimeout(() => {
      shiftBtn.style.display = 'none';
      shiftBtn.classList.remove('display__control-btn--sliding-out');
      angleBtn.style.display = 'none';
      angleBtn.classList.remove('display__control-btn--sliding-out');
    }, 350); // Wait for sliding out animation to complete
    
    // Reset shift mode when exiting scientific mode
    updateState({ isShiftMode: false });
    updateShiftButtonUI(false);
  }
  
  saveToLocalStorage();
  updateDisplay();
};

// Shift Mode Toggle Function
const toggleShiftMode = () => {
  const newShiftMode = !state.isShiftMode;
  updateState({ isShiftMode: newShiftMode });
  updateShiftButtonUI(newShiftMode);
  saveToLocalStorage();
};

// Angle Mode Toggle Function
const toggleAngleMode = () => {
  const newAngleMode = state.angleMode === 'rad' ? 'deg' : 'rad';
  updateState({ angleMode: newAngleMode });
  updateAngleButtonUI(newAngleMode);
  saveToLocalStorage();
};

// Update angle button UI
const updateAngleButtonUI = (angleMode) => {
  const angleBtn = document.querySelector('[data-action="toggle-angle"]');
  if (angleBtn) {
    angleBtn.textContent = angleMode.toUpperCase();
  }
};

// Export the toggle function for external use
export { toggleScientificMode, calculate };