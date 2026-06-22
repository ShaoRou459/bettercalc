/* ====================================================    elements.toggleBtn.classList.add('display__control-btn--active');
    
    // Close history if open
    const historySidebar = document.querySelector('.sidebar');
    if (historySidebar?.classList.contains('sidebar--visible')) {
      const historyToggle = document.querySelector('[data-action="toggle-history"]');
      historySidebar.classList.remove('sidebar--visible');
      historyToggle?.classList.remove('display__control-btn--active');
    }
  } else {============
   Constants Bank Module
   Manages the constants sidebar and constant insertion
   ========================================================================== */

import { mathematicalConstants, getAllConstants, searchConstants } from './constants.js';
import { state, updateState } from './state.js';
import { updateDisplay } from './display.js';
import { showToast } from './toast.js';

let elements = {};

export const initConstantsBank = () => {
  // Cache DOM elements
  elements.sidebar = document.querySelector('.constants-sidebar');
  elements.searchInput = document.querySelector('.constants__search');
  elements.categoryButtons = document.querySelectorAll('.constants__category');
  elements.constantsList = document.querySelector('.constants__list');
  elements.toggleBtn = document.querySelector('[data-action="toggle-constants"]');

  if (!elements.sidebar || !elements.constantsList || !elements.toggleBtn) {
    console.warn('Constants bank elements not found');
    return;
  }

  // Set up event listeners
  setupEventListeners();
  
  // Render initial constants
  renderConstants();
  
  console.log('✅ Constants bank initialized');
};

const setupEventListeners = () => {
  // Toggle button
  elements.toggleBtn.addEventListener('click', toggleConstantsBank);
  
  // Search functionality
  elements.searchInput.addEventListener('input', handleSearch);
  
  // Category filtering
  elements.categoryButtons.forEach(btn => {
    btn.addEventListener('click', handleCategoryChange);
  });
  
  // Close on outside click
  document.addEventListener('click', handleOutsideClick);
};

const toggleConstantsBank = () => {
  const isVisible = elements.sidebar.classList.contains('constants-sidebar--visible');
  
  if (isVisible) {
    elements.sidebar.classList.remove('constants-sidebar--visible');
    elements.toggleBtn.classList.remove('display__control-btn--active');
    
    // Close scientific mode if open
    const scientificSidebar = document.querySelector('.scientific-sidebar');
    if (scientificSidebar?.classList.contains('scientific-sidebar--visible')) {
      const scientificToggle = document.querySelector('[data-action="toggle-scientific"]');
      scientificSidebar.classList.remove('scientific-sidebar--visible');
      scientificToggle?.classList.remove('display__control-btn--active');
    }
  } else {
    elements.sidebar.classList.add('constants-sidebar--visible');
    elements.toggleBtn.classList.add('display__control-btn--active');
    
    // Close history if open
    const historySidebar = document.querySelector('.sidebar');
    if (historySidebar?.classList.contains('sidebar--visible')) {
      const historyToggle = document.querySelector('[data-action="toggle-history"]');
      historySidebar.classList.remove('sidebar--visible');
      historyToggle?.classList.remove('display__control-btn--active');
    }
  }
};

const handleSearch = (e) => {
  const query = e.target.value.trim();
  const activeCategory = document.querySelector('.constants__category--active')?.dataset.category || 'all';
  
  if (query) {
    const filteredConstants = searchConstants(query);
    renderConstants(filteredConstants);
  } else {
    renderConstants(null, activeCategory);
  }
};

const handleCategoryChange = (e) => {
  const category = e.target.dataset.category;
  
  // Update active category
  elements.categoryButtons.forEach(btn => btn.classList.remove('constants__category--active'));
  e.target.classList.add('constants__category--active');
  
  // Clear search
  elements.searchInput.value = '';
  
  // Render filtered constants
  renderConstants(null, category);
};

const renderConstants = (constantsArray = null, category = 'all') => {
  let constants = constantsArray || getAllConstants();
  
  // Filter by category if specified
  if (category !== 'all' && !constantsArray) {
    constants = constants.filter(constant => {
      if (constant.category) {
        return constant.category === category;
      }
      // Fallback for predefined constants without a category property
      switch (category) {
        case 'basic':
          return ['pi', 'tau', 'e', 'phi'].includes(constant.key);
        case 'physics':
          return ['c', 'g', 'G', 'h', 'R'].includes(constant.key);
        case 'math':
          return ['sqrt2', 'sqrt3', 'ln2', 'ln10', 'feigenbaum'].includes(constant.key);
        case 'computer':
          return ['kb', 'mb', 'gb'].includes(constant.key);
        default:
          return false; // Should not happen if category is not 'all'
      }
    });
  }
  
  const html = constants.map(constant => `
    <div class="constants__item" data-key="${constant.key}">
      <div class="constants__item-header">
        <span class="constants__symbol">${constant.symbol}</span>
        <span class="constants__name">${constant.name}</span>
      </div>
      <div class="constants__value">${formatConstantValue(constant.value)}</div>
      <div class="constants__description">${constant.description}</div>
      <button class="constants__insert-btn" data-key="${constant.key}" title="Insert constant">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
        </svg>
      </button>
    </div>
  `).join('');
  
  elements.constantsList.innerHTML = html;
  
  // Add click listeners to insert buttons
  elements.constantsList.querySelectorAll('.constants__insert-btn').forEach(btn => {
    btn.addEventListener('click', handleConstantInsert);
  });
  
  // Add click listeners to constant items
  elements.constantsList.querySelectorAll('.constants__item').forEach(item => {
    item.addEventListener('click', handleConstantSelect);
  });
};

const handleConstantInsert = (e) => {
  e.stopPropagation();
  const key = e.target.closest('.constants__insert-btn').dataset.key;
  insertConstant(key);
};

const handleConstantSelect = (e) => {
  if (e.target.closest('.constants__insert-btn')) return;
  
  const key = e.target.closest('.constants__item').dataset.key;
  insertConstant(key);
};

const insertConstant = (key) => {
  const constant = getAllConstants().find(c => c.key === key);
  if (!constant) return;
  
  // Add visual feedback
  const constantItem = elements.constantsList.querySelector(`[data-key="${key}"]`);
  constantItem?.classList.add('constants__item--inserted');
  setTimeout(() => {
    constantItem?.classList.remove('constants__item--inserted');
  }, 300);
  
  // Handle different insertion contexts
  if (state.expression === '' || state.result !== '0' && state.expression === state.result) {
    // Replace current expression
    updateState({
      expression: constant.symbol,
      result: '0'
    });
  } else {
    // Append to current expression (treat as multiplication)
    updateState({
      expression: state.expression + '*' + constant.symbol
    });
  }
  
  updateDisplay();
  
  // Show toast notification
  showToast({
    name: constant.name,
    value: constant.value,
    type: 'success'
  });
};

const formatConstantValue = (value) => {
  if (typeof value === 'number') {
    if (value >= 1e-4 && value < 1e6) {
      return value.toPrecision(6);
    } else {
      return value.toExponential(3);
    }
  }
  return value.toString();
};
const handleOutsideClick = (e) => {
  if (!elements.sidebar.classList.contains('constants-sidebar--visible')) return;
  
  if (!elements.sidebar.contains(e.target) && !elements.toggleBtn.contains(e.target)) {
    toggleConstantsBank();
  }
};

// Utility function to check if constants bank is visible
export const isConstantsBankVisible = () => {
  return elements.sidebar?.classList.contains('constants-sidebar--visible') || false;
};

// Export for external use
export { toggleConstantsBank };
