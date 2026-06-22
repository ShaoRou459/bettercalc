/* ==========================================================================
   State Management Module
   Central state management for the calculator
   ========================================================================== */

export const state = {
  expression: '',
  result: '0',
  calculatedExpression: '', // The expression that was calculated
  hasCalculated: false, // Whether we've performed a calculation
  history: [],
  isHistoryVisible: true,
  theme: 'system',
  alwaysOnTop: false,
  lastResult: '0',
  isRationalFormat: false,
  customTheme: null,
  isScientificMode: false,
  isShiftMode: false,
  angleMode: 'rad', // 'rad' or 'deg'
  customConstants: [],
  // New settings properties
  minimizeToTray: false,
  startWithWindows: false,
  windowSize: 'standard',
  decimalPlaces: 'auto',
  thousandSeparator: true,
  scientificNotation: false,
  maxHistory: 100,
  autoSaveHistory: true,
  keyboardShortcuts: true,
  soundEffects: false
};

export const updateState = (updates) => {
  Object.assign(state, updates);
};

export const getState = () => ({ ...state });

export const resetState = () => {
  state.expression = '';
  state.result = '0';
  state.lastResult = '0';
  state.calculatedExpression = '';
  state.hasCalculated = false;
};

export const clearHistory = () => {
  state.history = [];
};

export const addToHistory = (expression, result) => {
  state.history.unshift({ 
    expression, 
    result, 
    timestamp: Date.now() 
  });
  
  // Keep only the last 100 items
  if (state.history.length > 100) {
    state.history = state.history.slice(0, 100);
  }
};

export const removeFromHistory = (index) => {
  if (index >= 0 && index < state.history.length) {
    state.history.splice(index, 1);
  }
};