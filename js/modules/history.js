/* ==========================================================================
   History Module
   Manages calculation history display and interactions
   ========================================================================== */

import { state, clearHistory, removeFromHistory } from './state.js';
import { formatNumber, formatTimeAgo, copyToClipboard, debounce } from './utils.js';
import { showToast } from './toast.js';
import { updateState } from './state.js';
import { updateDisplay } from './display.js';
import { saveSettings } from './settings.js';

const elements = {
  sidebar: null,
  list: null,
  search: null,
  clearBtn: null,
  toggleBtn: null
};

// Flag to prevent unnecessary re-renders
let preventRender = false;

export const initHistory = () => {
  elements.sidebar = document.querySelector('.sidebar');
  elements.list = document.querySelector('.history__list');
  elements.search = document.querySelector('.history__search');
  elements.clearBtn = document.querySelector('.history__clear-btn');
  elements.toggleBtn = document.querySelector('[data-action="toggle-history"]');
  
  // Set up event listeners
  elements.clearBtn?.addEventListener('click', handleClearHistory);
  elements.toggleBtn?.addEventListener('click', toggleHistoryPanel);
  elements.search?.addEventListener('input', handleSearch);
  elements.search?.addEventListener('keydown', handleSearchKeydown);
  
  // Add click-outside-to-close functionality
  document.addEventListener('click', handleOutsideClick);
  
  // Initial render
  renderHistory();
  
  // Apply initial visibility state
  applyHistoryVisibility();
};

const applyHistoryVisibility = () => {
  const app = document.querySelector('.app');
  const isNarrowScreen = window.innerWidth <= 768;
  
  // Clear any existing animation classes first
  elements.sidebar?.classList.remove('sidebar--sliding-in', 'sidebar--sliding-out');
  
  if (state.isHistoryVisible) {
    // Show panel on desktop
    app?.classList.remove('app--sidebar-hidden');
    
    // Show panel on mobile with overlay
    if (isNarrowScreen) {
      elements.sidebar?.classList.add('sidebar--visible');
    } else {
      elements.sidebar?.classList.remove('sidebar--visible');
    }
  } else {
    // Hide panel on desktop  
    app?.classList.add('app--sidebar-hidden');
    
    // Hide panel overlay on mobile
    elements.sidebar?.classList.remove('sidebar--visible');
  }
  
  updateHistoryToggleIcon();
};

export const renderHistory = () => {
  if (!elements.list || preventRender) return;
  
  const searchTerm = elements.search?.value.toLowerCase() || '';
  const filteredHistory = searchTerm 
    ? state.history.filter(item => {
        const expression = item.expression.toLowerCase();
        const result = formatNumber(item.result).toLowerCase();
        const timestamp = formatTimeAgo(item.timestamp).toLowerCase();
        
        // Enhanced search: match expression, result, or timestamp
        return expression.includes(searchTerm) || 
               result.includes(searchTerm) ||
               timestamp.includes(searchTerm) ||
               // Allow searching for numbers without formatting
               item.result.toString().includes(searchTerm);
      })
    : state.history;
  
  // Clear existing items with animation
  const existingItems = elements.list.querySelectorAll('.history-item');
  if (existingItems.length > 0) {
    existingItems.forEach(item => {
      item.classList.add('history-item--exiting');
    });
    
    setTimeout(() => {
      renderHistoryContent(filteredHistory);
    }, 150);
  } else {
    renderHistoryContent(filteredHistory);
  }
};

const renderHistoryContent = (history) => {
  if (!elements.list) return;
  
  elements.list.innerHTML = '';
  
  if (history.length === 0) {
    const isEmpty = state.history.length === 0;
    const emptyState = document.createElement('div');
    emptyState.className = 'history__empty';
    emptyState.innerHTML = `
      <svg width="48" height="48" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
        <path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/>
      </svg>
      <div class="history__empty-title">${isEmpty ? 'No history yet' : 'No matching results'}</div>
      <p class="history__empty-subtitle">${isEmpty ? 'Your calculations will appear here' : 'Try a different search term'}</p>
    `;
    elements.list.appendChild(emptyState);
    return;
  }
  
  history.forEach((item, index) => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    // Find the original index in the full history array
    const originalIndex = state.history.findIndex(h => h === item);
    historyItem.dataset.index = originalIndex;
    historyItem.tabIndex = 0;
    historyItem.innerHTML = `
      <div class="history-item__content">
        <div class="history-item__expression">${item.expression} =</div>
        <div class="history-item__result">${formatNumber(item.result)}</div>
        <div class="history-item__timestamp">${formatTimeAgo(item.timestamp)}</div>
      </div>
      <div class="history-item__actions">
        <div class="history-item__copy-group">
          <button class="history-item__action history-item__action--copy" data-action="copy-expression" title="Copy full calculation (9*10=90)">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
              <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
            </svg>
          </button>
          <button class="history-item__action history-item__action--copy" data-action="copy-result" title="Copy answer only (90)">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M13.5 3a.5.5 0 0 1 .5.5V8a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V3.5a.5.5 0 0 1 .5-.5h11zm-11-1A1.5 1.5 0 0 0 1 3.5V8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 15 8V3.5A1.5 1.5 0 0 0 13.5 2h-11zM8 5a.5.5 0 0 1 .5.5v1.5H10a.5.5 0 0 1 0 1H8.5V9.5a.5.5 0 0 1-1 0V8H6a.5.5 0 0 1 0-1h1.5V5.5A.5.5 0 0 1 8 5z"/>
            </svg>
          </button>
        </div>
        <button class="history-item__action history-item__action--danger" data-action="delete" title="Delete item">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
          </svg>
        </button>
      </div>
    `;
    
    // Add click handler for the main content area
    const contentArea = historyItem.querySelector('.history-item__content');
    contentArea.addEventListener('click', () => {
      // Temporarily prevent re-renders
      preventRender = true;
      
      // If we have a calculated state, reset it and start fresh with expression
      if (state.hasCalculated) {
        updateState({
          expression: state.calculatedExpression + item.result.toString(),
          hasCalculated: false,
          calculatedExpression: '',
          result: '0'
        });
      } else {
        // Clear result if starting new calculation after equals
        if (state.result !== '0' && state.expression === state.result) {
          updateState({ expression: '' });
        }
        
        // Insert the result at the end of current expression
        const resultToInsert = item.result.toString();
        updateState({
          expression: state.expression + resultToInsert,
          result: state.result // Keep current result display
        });
      }
      
      // Manually update just the display elements without calling updateDisplay
      // to avoid any side effects that might trigger history re-rendering
      const expressionElement = document.querySelector('.display__expression');
      const resultElement = document.querySelector('.display__result');
      
      if (state.hasCalculated) {
        if (expressionElement) {
          expressionElement.innerHTML = state.calculatedExpression || '';
        }
        if (resultElement) {
          resultElement.textContent = formatNumber(state.result);
        }
      } else {
        if (expressionElement) {
          const operators = /([+\-*/÷×−])/g;
          const parentheses = /([()])/g;
          const highlighted = state.expression
            .replace(operators, '<span class="expression-operator">$1</span>')
            .replace(parentheses, '<span class="expression-parenthesis">$1</span>');
          expressionElement.innerHTML = highlighted;
        }
        if (resultElement) {
          resultElement.textContent = formatNumber(state.result);
        }
      }
      
      // Re-enable renders after a short delay to allow for normal operations
      setTimeout(() => {
        preventRender = false;
      }, 1000); // Give user time to start typing
      
      // Don't call updateDisplay() to avoid triggering any side effects
    });
    
    // Add keyboard handler
    historyItem.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        // Temporarily prevent re-renders
        preventRender = true;
        
        // If we have a calculated state, reset it and start fresh with expression
        if (state.hasCalculated) {
          updateState({
            expression: state.calculatedExpression + item.result.toString(),
            hasCalculated: false,
            calculatedExpression: '',
            result: '0'
          });
        } else {
          // Clear result if starting new calculation after equals
          if (state.result !== '0' && state.expression === state.result) {
            updateState({ expression: '' });
          }
          
          // Insert the result at the end of current expression
          const resultToInsert = item.result.toString();
          updateState({
            expression: state.expression + resultToInsert,
            result: state.result // Keep current result display
          });
        }
        
        // Manually update just the display elements without calling updateDisplay
        const expressionElement = document.querySelector('.display__expression');
        const resultElement = document.querySelector('.display__result');
        
        if (state.hasCalculated) {
          if (expressionElement) {
            expressionElement.innerHTML = state.calculatedExpression || '';
          }
          if (resultElement) {
            resultElement.textContent = formatNumber(state.result);
          }
        } else {
          if (expressionElement) {
            const operators = /([+\-*/÷×−])/g;
            const parentheses = /([()])/g;
            const highlighted = state.expression
              .replace(operators, '<span class="expression-operator">$1</span>')
              .replace(parentheses, '<span class="expression-parenthesis">$1</span>');
            expressionElement.innerHTML = highlighted;
          }
          if (resultElement) {
            resultElement.textContent = formatNumber(state.result);
          }
        }
        
        // Re-enable renders after a short delay
        setTimeout(() => {
          preventRender = false;
        }, 1000);
      }
    });
    
    // Add action button handlers
    const copyExprBtn = historyItem.querySelector('[data-action="copy-expression"]');
    const copyResultBtn = historyItem.querySelector('[data-action="copy-result"]');
    const deleteBtn = historyItem.querySelector('[data-action="delete"]');
    
    copyExprBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const fullExpression = `${item.expression}=${formatNumber(item.result)}`;
      copyToClipboard(fullExpression, false);
      showToast({ message: 'Expression copied to clipboard', type: 'success' });
      
      // Visual feedback
      copyExprBtn.classList.add('copied');
      setTimeout(() => copyExprBtn.classList.remove('copied'), 1000);
    });
    
    copyResultBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      copyToClipboard(formatNumber(item.result), false);
      showToast({ message: 'Answer copied to clipboard', type: 'success' });
      
      // Visual feedback
      copyResultBtn.classList.add('copied');
      setTimeout(() => copyResultBtn.classList.remove('copied'), 1000);
    });
    
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(originalIndex);
    });
    
    // Enhanced context menu
    historyItem.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showContextMenu(e, item, originalIndex);
    });
    
    elements.list.appendChild(historyItem);
  });
};

const handleClearHistory = () => {
  preventRender = false; // Allow render for this operation
  clearHistory();
  renderHistory();
};

const handleSearch = () => {
  preventRender = false; // Allow render for search
  renderHistory();
};

const handleSearchKeydown = (e) => {
  const items = elements.list?.querySelectorAll('.history-item');
  if (!items || items.length === 0) return;
  
  let focusedIndex = -1;
  const currentFocused = document.activeElement;
  
  // Find currently focused item
  if (currentFocused && currentFocused.classList.contains('history-item')) {
    focusedIndex = parseInt(currentFocused.dataset.index);
  }
  
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      const nextIndex = focusedIndex < items.length - 1 ? focusedIndex + 1 : 0;
      items[nextIndex]?.focus();
      break;
      
    case 'ArrowUp':
      e.preventDefault();
      const prevIndex = focusedIndex > 0 ? focusedIndex - 1 : items.length - 1;
      items[prevIndex]?.focus();
      break;
      
    case 'Escape':
      e.preventDefault();
      elements.search?.focus();
      break;
  }
};

const handleOutsideClick = (event) => {
  // Only handle outside clicks on mobile when panel is visible as overlay
  const isNarrowScreen = window.innerWidth <= 768;
  const isPanelVisible = state.isHistoryVisible && elements.sidebar?.classList.contains('sidebar--visible');
  
  if (!isNarrowScreen || !isPanelVisible) return;
  
  // Don't close if clicking on the sidebar itself or the toggle button
  const clickedInsideSidebar = elements.sidebar?.contains(event.target);
  const clickedToggleButton = elements.toggleBtn?.contains(event.target);
  
  if (!clickedInsideSidebar && !clickedToggleButton) {
    // Simply toggle off - let the main toggle function handle the rest
    toggleHistoryPanel();
  }
};

const toggleHistoryPanel = () => {
  const isNarrowScreen = window.innerWidth <= 768;
  const wasVisible = state.isHistoryVisible;
  
  // Update state first
  updateState({ isHistoryVisible: !state.isHistoryVisible });
  saveSettings();
  
  // Handle mobile animations
  if (isNarrowScreen) {
    if (state.isHistoryVisible) {
      // Opening on mobile - show with slide-in animation
      elements.sidebar?.classList.add('sidebar--visible', 'sidebar--sliding-in');
      setTimeout(() => {
        elements.sidebar?.classList.remove('sidebar--sliding-in');
      }, 300);
    } else {
      // Closing on mobile - slide out then hide
      elements.sidebar?.classList.add('sidebar--sliding-out');
      setTimeout(() => {
        elements.sidebar?.classList.remove('sidebar--visible', 'sidebar--sliding-out');
      }, 300);
    }
  }
  
  // Apply visibility changes (handles both desktop and mobile base states)
  applyHistoryVisibility();
};

const updateHistoryToggleIcon = () => {
  if (!elements.toggleBtn) return;
  
  const icon = elements.toggleBtn.querySelector('svg');
  if (icon) {
    if (state.isHistoryVisible) {
      // Show close icon when history is visible
      icon.innerHTML = '<path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>';
    } else {
      // Show history icon when history is hidden
      icon.innerHTML = '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M8 4a.5.5 0 0 0-1 0v3.5H4.5a.5.5 0 0 0 0 1H8a.5.5 0 0 0 .5-.5V4z"/>';
    }
  }
};

// Handle responsive layout changes
export const handleResponsiveLayout = () => {
  // Clear any animation classes that might be stuck
  elements.sidebar?.classList.remove('sidebar--sliding-in', 'sidebar--sliding-out');
  
  // Simply reapply visibility - this handles all the logic
  applyHistoryVisibility();
};

const deleteHistoryItem = (index) => {
  preventRender = false; // Allow render for delete operation
  removeFromHistory(index);
  renderHistory();
};

const showContextMenu = (event, item, index) => {
  // Remove existing context menu if any
  const existingMenu = document.querySelector('.context-menu');
  if (existingMenu) {
    existingMenu.remove();
  }
  
  const menu = document.createElement('div');
  menu.className = 'context-menu';
  menu.style.left = `${event.clientX}px`;
  menu.style.top = `${event.clientY}px`;
  
  menu.innerHTML = `
    <div class="context-menu__item" data-action="copy-expression">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
        <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
      </svg>
      Copy expression
    </div>
    <div class="context-menu__item" data-action="copy-result">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
        <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
      </svg>
      Copy result
    </div>
    <div class="context-menu__item" data-action="copy-full">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
        <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
      </svg>
      Copy full calculation
    </div>
    <div class="context-menu__separator"></div>
    <div class="context-menu__item context-menu__item--danger" data-action="delete">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
      </svg>
      Delete
    </div>
  `;
  
  // Add event listeners
  menu.addEventListener('click', (e) => {
    const action = e.target.closest('.context-menu__item')?.dataset.action;
    if (!action) return;
    
    switch (action) {
      case 'copy-expression':
        const fullExpression = `${item.expression}=${formatNumber(item.result)}`;
        copyToClipboard(fullExpression, false);
        showToast({ message: 'Expression copied to clipboard', type: 'success' });
        break;
      case 'copy-result':
        copyToClipboard(formatNumber(item.result), false);
        showToast({ message: 'Answer copied to clipboard', type: 'success' });
        break;
      case 'copy-full':
        copyToClipboard(`${item.expression} = ${formatNumber(item.result)}`, false);
        showToast({ message: 'Full calculation copied to clipboard', type: 'success' });
        break;
      case 'delete':
        deleteHistoryItem(index);
        break;
    }
    
    menu.remove();
  });
  
  document.body.appendChild(menu);
  
  // Remove menu when clicking outside
  const removeMenu = (e) => {
    if (!menu.contains(e.target)) {
      menu.remove();
      document.removeEventListener('click', removeMenu);
    }
  };
  
  setTimeout(() => {
    document.addEventListener('click', removeMenu);
  }, 0);
};