/* ==========================================================================
   Display Module
   Handles calculator display updates and animations
   ========================================================================== */

import { state, updateState } from './state.js';
import { formatNumber } from './utils.js';
import { showToast } from './toast.js';

const elements = {
  expression: null,
  result: null,
  expressionInput: null,
  isEditingExpression: false
};

export const initDisplay = () => {
  elements.expression = document.querySelector('.display__expression');
  elements.result = document.querySelector('.display__result');
  
  // Add double-click to copy
  elements.result?.addEventListener('dblclick', () => {
    navigator.clipboard?.writeText(state.result);
    showToast({ message: 'Copied to clipboard', type: 'success' });
  });
  
  // Add click handler for expression editing
  elements.expression?.addEventListener('click', handleExpressionClick);
  
  // Create hidden input for expression editing
  createExpressionInput();
};

export const updateDisplay = () => {
  updateResult();
  updateExpression();
  adjustFontSizes();
};

const updateResult = () => {
  if (!elements.result) return;
  
  // Add updating animation
  elements.result.classList.add('display__result--updating');
  
  let formattedResult;
  
  // After calculation, main field shows the result
  if (state.hasCalculated) {
    // Check if the result is a rational expression (contains √, ², or /)
    if (typeof state.result === 'string' &&
        (state.result.includes('√') || state.result.includes('²') || state.result.includes('/'))) {
      // If it's a rational expression, display it directly without formatting
      formattedResult = state.result;
    } else {
      // Otherwise, use the standard number formatting
      formattedResult = formatNumber(state.result);
    }
  } else {
    // Before calculation, main field shows the current result
    formattedResult = formatNumber(state.result);
  }
  
  // Handle error state
  if (formattedResult === 'Error') {
    elements.result.classList.add('display__result--error');
    setTimeout(() => {
      elements.result.classList.remove('display__result--error');
    }, 400);
  } else {
    elements.result.classList.remove('display__result--error');
  }
  
  elements.result.textContent = formattedResult;
  
  // Remove updating animation
  setTimeout(() => {
    elements.result.classList.remove('display__result--updating');
  }, 150);
};

const updateExpression = () => {
  if (!elements.expression) return;
  
  let expressionToShow;
  
  // After calculation, show the calculated expression in sub field
  if (state.hasCalculated) {
    expressionToShow = state.calculatedExpression || '';
  } else {
    // Before calculation, show current expression
    expressionToShow = state.expression || '';
  }
  
  if (!expressionToShow) {
    elements.expression.innerHTML = '';
    elements.expression.classList.remove('display__expression--active');
    return;
  }
  
  // Apply syntax highlighting
  elements.expression.innerHTML = highlightExpression(expressionToShow);
  
  // Only show cursor if we're in edit mode, not all the time
  if (elements.isEditingExpression) {
    elements.expression.classList.add('display__expression--active');
  } else {
    elements.expression.classList.remove('display__expression--active');
  }
};

const highlightExpression = (expression) => {
  const operators = /([+\-*/÷×−])/g;
  const parentheses = /([()])/g;
  
  return expression
    .replace(operators, '<span class="expression-operator">$1</span>')
    .replace(parentheses, '<span class="expression-parenthesis">$1</span>');
};

const adjustFontSizes = () => {
  if (!elements.result || !elements.expression) return;
  
  // Reset to default sizes
  elements.result.style.fontSize = '';
  elements.expression.style.fontSize = '';
  
  const container = elements.result.closest('.display__content');
  if (!container) return;
  
  const maxWidth = container.clientWidth - 32;
  
  // Adjust result font size
  let resultSize = parseFloat(getComputedStyle(elements.result).fontSize);
  while (elements.result.scrollWidth > maxWidth && resultSize > 24) {
    resultSize -= 2;
    elements.result.style.fontSize = `${resultSize}px`;
  }
  
  // Adjust expression font size
  let expressionSize = parseFloat(getComputedStyle(elements.expression).fontSize);
  while (elements.expression.scrollWidth > maxWidth && expressionSize > 14) {
    expressionSize -= 1;
    elements.expression.style.fontSize = `${expressionSize}px`;
  }
};

const createExpressionInput = () => {
  if (!elements.expression) return;
  
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'display__expression-input hidden';
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('autocapitalize', 'off');
  input.setAttribute('spellcheck', 'false');
  
  // Position it as a sibling to the expression display within the same container
  const container = elements.expression.parentNode;
  container.insertBefore(input, elements.expression);
  elements.expressionInput = input;
  
  // Handle input events
  input.addEventListener('input', handleExpressionInput);
  input.addEventListener('keydown', handleExpressionKeydown);
  input.addEventListener('blur', exitExpressionEdit);
};

const handleExpressionClick = (event) => {
  // Determine what expression to edit
  let expressionToEdit;
  if (state.hasCalculated) {
    expressionToEdit = state.calculatedExpression;
  } else {
    expressionToEdit = state.expression;
  }
  
  if (!expressionToEdit || elements.isEditingExpression) return;
  
  enterExpressionEdit();
};

const enterExpressionEdit = () => {
  if (!elements.expressionInput || elements.isEditingExpression) return;
  
  elements.isEditingExpression = true;
  
  // Determine what expression to edit
  let expressionToEdit;
  if (state.hasCalculated) {
    expressionToEdit = state.calculatedExpression;
  } else {
    expressionToEdit = state.expression;
  }
  
  // Set input value to current expression (without HTML)
  elements.expressionInput.value = expressionToEdit;
  
  // Copy computed styles from the expression element to match exactly
  const computedStyle = getComputedStyle(elements.expression);
  elements.expressionInput.style.fontSize = computedStyle.fontSize;
  elements.expressionInput.style.color = computedStyle.color;
  elements.expressionInput.style.fontFamily = computedStyle.fontFamily;
  elements.expressionInput.style.lineHeight = computedStyle.lineHeight;
  elements.expressionInput.style.minHeight = computedStyle.minHeight;
  
  // Position the input exactly where the expression is
  const expressionRect = elements.expression.getBoundingClientRect();
  const containerRect = elements.expression.parentNode.getBoundingClientRect();
  
  elements.expressionInput.style.top = `${expressionRect.top - containerRect.top}px`;
  elements.expressionInput.style.right = '0';
  elements.expressionInput.style.width = '100%';
  
  // Add editing class for smooth transition
  elements.expression.classList.add('display__expression--editing');
  
  // Show input, hide display with smooth transition
  setTimeout(() => {
    elements.expression.style.visibility = 'hidden'; // Keep space but hide content
    elements.expressionInput.classList.remove('hidden');
    elements.expressionInput.style.display = 'block';
    elements.expressionInput.style.opacity = '1';
    
    // Focus and set cursor to end
    elements.expressionInput.focus();
    setTimeout(() => {
      elements.expressionInput.setSelectionRange(elements.expressionInput.value.length, elements.expressionInput.value.length);
    }, 0);
  }, 100); // Small delay for smooth transition
};

const exitExpressionEdit = () => {
  if (!elements.isEditingExpression) return;
  
  elements.isEditingExpression = false;
  
  // Update state with edited expression and reset calculation state
  updateState({ 
    expression: elements.expressionInput.value,
    hasCalculated: false,
    calculatedExpression: '',
    result: '0'
  });
  
  // Smooth transition out of edit mode
  elements.expressionInput.style.opacity = '0';
  
  setTimeout(() => {
    // Restore display visibility and hide input
    elements.expression.style.visibility = 'visible';
    elements.expression.classList.remove('display__expression--editing');
    elements.expressionInput.style.display = 'none';
    elements.expressionInput.classList.add('hidden');
    
    // Update display
    updateDisplay();
  }, 100); // Match the transition duration
};

const handleExpressionInput = (event) => {
  // Validate input characters
  const validChars = /^[0-9+\-*/÷×−().π e√²³!% ]*$/;
  const value = event.target.value;
  
  if (!validChars.test(value)) {
    // Remove invalid characters
    event.target.value = value.replace(/[^0-9+\-*/÷×−().π e√²³!% ]/g, '');
  }
};

const handleExpressionKeydown = (event) => {
  switch (event.key) {
    case 'Enter':
      event.preventDefault();
      exitExpressionEdit();
      // Trigger calculation if expression is complete
      if (state.expression) {
        // Import and call calculate function
        import('./calculator.js').then(module => {
          // We need to trigger a calculation programmatically
          const equalsBtn = document.querySelector('[data-value="="]');
          if (equalsBtn) {
            equalsBtn.click();
          }
        });
      }
      break;
    case 'Escape':
      event.preventDefault();
      // Restore original expression
      let originalExpression;
      if (state.hasCalculated) {
        originalExpression = state.calculatedExpression;
      } else {
        originalExpression = state.expression;
      }
      elements.expressionInput.value = originalExpression;
      exitExpressionEdit();
      break;
  }
};
