/* ==========================================================================
   Settings Module
   Handles theme switching, settings modal, and preferences
   ========================================================================== */

import { state, updateState } from './state.js';
import { showToast } from './toast.js';

const elements = {
  overlay: null,
  settingsBtn: null,
  backBtn: null,
  themeSelect: null,
  alwaysOnTopToggle: null,
  navItems: null,
  tabs: null,
  // Removed custom theme elements
  // Custom constants elements
  addConstantForm: null,
  customConstantsList: null,
  // New settings elements
  minimizeToTrayToggle: null,
  startWithWindowsToggle: null,
  windowSizeSelect: null,
  decimalPlacesSelect: null,
  thousandSeparatorToggle: null,
  scientificNotationToggle: null,
  maxHistorySelect: null,
  autoSaveHistoryToggle: null,
  keyboardShortcutsToggle: null,
  soundEffectsToggle: null,
};

export const initSettings = () => {
  elements.overlay = document.querySelector('.settings-overlay');
  elements.settingsBtn = document.querySelector('[data-action="settings"]');
  elements.backBtn = document.querySelector('.settings-back');
  elements.themeSelect = document.querySelector('#theme-select');
  elements.alwaysOnTopToggle = document.querySelector('#always-on-top');
  elements.navItems = document.querySelectorAll('.settings-nav__item');
  elements.tabs = document.querySelectorAll('.settings-tab');
  
  // Removed custom theme element initialization
  
  // Custom constants elements
  elements.addConstantForm = document.querySelector('#add-constant-form');
  elements.customConstantsList = document.querySelector('#custom-constants-list');
  
  // New settings elements
  elements.minimizeToTrayToggle = document.querySelector('#minimize-to-tray');
  elements.startWithWindowsToggle = document.querySelector('#start-with-windows');
  elements.windowSizeSelect = document.querySelector('#window-size');
  elements.decimalPlacesSelect = document.querySelector('#decimal-places');
  elements.thousandSeparatorToggle = document.querySelector('#thousand-separator');
  elements.scientificNotationToggle = document.querySelector('#scientific-notation');
  elements.maxHistorySelect = document.querySelector('#max-history');
  elements.autoSaveHistoryToggle = document.querySelector('#auto-save-history');
  elements.keyboardShortcutsToggle = document.querySelector('#keyboard-shortcuts');
  elements.soundEffectsToggle = document.querySelector('#sound-effects');

  // Set up event listeners
  elements.settingsBtn?.addEventListener('click', () => toggleSettings(true));
  elements.backBtn?.addEventListener('click', () => toggleSettings(false));
  elements.overlay?.addEventListener('click', handleOverlayClick);
  
  // Tab navigation
  elements.navItems.forEach(item => {
    item.addEventListener('click', () => switchTab(item.dataset.tab));
  });
  
  elements.themeSelect?.addEventListener('change', handleThemeChange);
  elements.alwaysOnTopToggle?.addEventListener('change', handleAlwaysOnTopChange);
  
  // New settings event listeners
  elements.minimizeToTrayToggle?.addEventListener('change', handleMinimizeToTrayChange);
  elements.startWithWindowsToggle?.addEventListener('change', handleStartWithWindowsChange);
  elements.windowSizeSelect?.addEventListener('change', handleWindowSizeChange);
  elements.decimalPlacesSelect?.addEventListener('change', handleDecimalPlacesChange);
  elements.thousandSeparatorToggle?.addEventListener('change', handleThousandSeparatorChange);
  elements.scientificNotationToggle?.addEventListener('change', handleScientificNotationChange);
  elements.maxHistorySelect?.addEventListener('change', handleMaxHistoryChange);
  elements.autoSaveHistoryToggle?.addEventListener('change', handleAutoSaveHistoryChange);
  elements.keyboardShortcutsToggle?.addEventListener('change', handleKeyboardShortcutsChange);
  elements.soundEffectsToggle?.addEventListener('change', handleSoundEffectsChange);
  
  // Removed custom theme event listeners
  elements.addConstantForm?.addEventListener('submit', handleAddConstant);
  
  // System theme change detection
  window.matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', handleSystemThemeChange);
  
  // Load saved settings
  loadSettings();
  applyTheme();
};

const toggleSettings = (show) => {
  if (!elements.overlay) return;
  
  elements.overlay.hidden = !show;
  
  if (show) {
    // Update form values
    if (elements.themeSelect) {
      elements.themeSelect.value = state.theme;
    }
    if (elements.alwaysOnTopToggle) {
      elements.alwaysOnTopToggle.checked = state.alwaysOnTop;
    }
    
    // Update new settings values
    if (elements.minimizeToTrayToggle) {
      elements.minimizeToTrayToggle.checked = state.minimizeToTray || false;
    }
    if (elements.startWithWindowsToggle) {
      elements.startWithWindowsToggle.checked = state.startWithWindows || false;
    }
    if (elements.windowSizeSelect) {
      elements.windowSizeSelect.value = state.windowSize || 'standard';
    }
    if (elements.decimalPlacesSelect) {
      elements.decimalPlacesSelect.value = state.decimalPlaces || 'auto';
    }
    if (elements.thousandSeparatorToggle) {
      elements.thousandSeparatorToggle.checked = state.thousandSeparator !== false;
    }
    if (elements.scientificNotationToggle) {
      elements.scientificNotationToggle.checked = state.scientificNotation || false;
    }
    if (elements.maxHistorySelect) {
      elements.maxHistorySelect.value = state.maxHistory || '100';
    }
    if (elements.autoSaveHistoryToggle) {
      elements.autoSaveHistoryToggle.checked = state.autoSaveHistory !== false;
    }
    if (elements.keyboardShortcutsToggle) {
      elements.keyboardShortcutsToggle.checked = state.keyboardShortcuts !== false;
    }
    if (elements.soundEffectsToggle) {
      elements.soundEffectsToggle.checked = state.soundEffects || false;
    }
    
    // Removed custom theme settings toggle
    renderCustomConstants();
  }
};

const handleOverlayClick = (event) => {
  if (event.target === elements.overlay) {
    toggleSettings(false);
  }
};

const switchTab = (tabName) => {
  // Update navigation
  elements.navItems.forEach(item => {
    item.classList.toggle('settings-nav__item--active', item.dataset.tab === tabName);
  });
  
  // Update tab content
  elements.tabs.forEach(tab => {
    tab.classList.toggle('settings-tab--active', tab.dataset.tabContent === tabName);
  });
};


const handleThemeChange = (event) => {
  updateState({ theme: event.target.value });
  applyTheme();
  saveSettings();
};

// Removed custom theme functions

const handleAlwaysOnTopChange = (event) => {
  updateState({ alwaysOnTop: event.target.checked });
  
  // Communicate with Electron main process
  if (window.electronAPI?.toggleAlwaysOnTop) {
    window.electronAPI.toggleAlwaysOnTop(state.alwaysOnTop);
  }
  
  saveSettings();
};

const handleSystemThemeChange = () => {
  if (state.theme === 'system') {
    applyTheme();
  }
};

const handleAddConstant = (event) => {
  event.preventDefault();
  const nameInput = document.querySelector('#custom-constant-name');
  const symbolInput = document.querySelector('#custom-constant-symbol');
  const valueInput = document.querySelector('#custom-constant-value');
  const categoryInput = document.querySelector('#custom-constant-category');

  const newConstant = {
    name: nameInput.value,
    symbol: symbolInput.value,
    value: parseFloat(valueInput.value),
    description: 'Custom constant',
    category: categoryInput.value,
  };

  const newCustomConstants = [...state.customConstants, newConstant];
  updateState({ customConstants: newCustomConstants });
  saveSettings();
  renderCustomConstants();
  event.target.reset();
  showToast({ message: 'Custom constant added!', type: 'success' });
};

const renderCustomConstants = () => {
  if (!elements.customConstantsList) return;
  elements.customConstantsList.innerHTML = '';
  state.customConstants.forEach((constant, index) => {
    const item = document.createElement('div');
    item.className = 'custom-constant-item';
    item.innerHTML = `
      <span>${constant.name} (${constant.symbol}) = ${constant.value}</span>
      <button data-index="${index}" class="delete-constant-btn">Delete</button>
    `;
    elements.customConstantsList.appendChild(item);
  });

  document.querySelectorAll('.delete-constant-btn').forEach(button => {
    button.addEventListener('click', (event) => {
      const index = parseInt(event.target.dataset.index, 10);
      const newCustomConstants = state.customConstants.filter((_, i) => i !== index);
      updateState({ customConstants: newCustomConstants });
      saveSettings();
      renderCustomConstants();
      showToast({ message: 'Custom constant removed!', type: 'success' });
    });
  });
};

export const applyTheme = () => {
  const theme = state.theme === 'system' ? getSystemTheme() : state.theme;
  
  // Add theme switching animation
  document.body.classList.add('theme-switching');
  
  // Apply theme
  document.documentElement.setAttribute('data-theme', theme);
  
  // Update theme stylesheet link if it exists
  const themeLink = document.getElementById('theme-link');
  if (themeLink) {
    themeLink.href = `themes/${theme}.css`;
  }
  
  // Remove animation class after animation completes
  setTimeout(() => {
    document.body.classList.remove('theme-switching');
  }, 600);
};

// Removed custom theme functions

const getSystemTheme = () => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const loadSettings = () => {
  try {
    const saved = localStorage.getItem('calculator-state');
    if (saved) {
      const data = JSON.parse(saved);
      
      if (data.theme) {
        updateState({ theme: data.theme });
      }
      
      if (data.alwaysOnTop !== undefined) {
        updateState({ alwaysOnTop: data.alwaysOnTop });
      }
      
      if (data.history) {
        updateState({ history: data.history });
      }
      
      if (data.isHistoryVisible !== undefined) {
        updateState({ isHistoryVisible: data.isHistoryVisible });
      }
      
      if (data.isScientificMode !== undefined) {
        updateState({ isScientificMode: data.isScientificMode });
      }
      
      // Removed custom theme loading

      if (data.customConstants) {
        updateState({ customConstants: data.customConstants });
      }
      
      // Load new settings
      if (data.minimizeToTray !== undefined) {
        updateState({ minimizeToTray: data.minimizeToTray });
      }
      
      if (data.startWithWindows !== undefined) {
        updateState({ startWithWindows: data.startWithWindows });
      }
      
      if (data.windowSize) {
        updateState({ windowSize: data.windowSize });
      }
      
      if (data.decimalPlaces) {
        updateState({ decimalPlaces: data.decimalPlaces });
      }
      
      if (data.thousandSeparator !== undefined) {
        updateState({ thousandSeparator: data.thousandSeparator });
      }
      
      if (data.scientificNotation !== undefined) {
        updateState({ scientificNotation: data.scientificNotation });
      }
      
      if (data.maxHistory) {
        updateState({ maxHistory: data.maxHistory });
      }
      
      if (data.autoSaveHistory !== undefined) {
        updateState({ autoSaveHistory: data.autoSaveHistory });
      }
      
      if (data.keyboardShortcuts !== undefined) {
        updateState({ keyboardShortcuts: data.keyboardShortcuts });
      }
      
      if (data.soundEffects !== undefined) {
        updateState({ soundEffects: data.soundEffects });
      }
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
};

export const saveSettings = () => {
  try {
    const historyLimit = state.maxHistory || 100;
    const dataToSave = {
      theme: state.theme,
      alwaysOnTop: state.alwaysOnTop,
      history: state.history.slice(0, historyLimit),
      isHistoryVisible: state.isHistoryVisible,
      isScientificMode: state.isScientificMode,
      // Removed custom theme from save data
      customConstants: state.customConstants,
      // New settings
      minimizeToTray: state.minimizeToTray,
      startWithWindows: state.startWithWindows,
      windowSize: state.windowSize,
      decimalPlaces: state.decimalPlaces,
      thousandSeparator: state.thousandSeparator,
      scientificNotation: state.scientificNotation,
      maxHistory: state.maxHistory,
      autoSaveHistory: state.autoSaveHistory,
      keyboardShortcuts: state.keyboardShortcuts,
      soundEffects: state.soundEffects
    };
    
    localStorage.setItem('calculator-state', JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
};

// New settings handlers
const handleMinimizeToTrayChange = (event) => {
  updateState({ minimizeToTray: event.target.checked });
  saveSettings();
  showToast({ message: 'Minimize to tray setting updated', type: 'success' });
};

const handleStartWithWindowsChange = (event) => {
  updateState({ startWithWindows: event.target.checked });
  saveSettings();
  showToast({ message: 'Startup setting updated', type: 'success' });
};

const handleWindowSizeChange = (event) => {
  updateState({ windowSize: event.target.value });
  saveSettings();
  showToast({ message: 'Window size preference updated', type: 'success' });
};

const handleDecimalPlacesChange = (event) => {
  updateState({ decimalPlaces: event.target.value });
  saveSettings();
  showToast({ message: 'Decimal places setting updated', type: 'success' });
};

const handleThousandSeparatorChange = (event) => {
  updateState({ thousandSeparator: event.target.checked });
  saveSettings();
  showToast({ message: 'Thousand separator setting updated', type: 'success' });
};

const handleScientificNotationChange = (event) => {
  updateState({ scientificNotation: event.target.checked });
  saveSettings();
  showToast({ message: 'Scientific notation setting updated', type: 'success' });
};

const handleMaxHistoryChange = (event) => {
  updateState({ maxHistory: parseInt(event.target.value) });
  saveSettings();
  showToast({ message: 'History limit updated', type: 'success' });
};

const handleAutoSaveHistoryChange = (event) => {
  updateState({ autoSaveHistory: event.target.checked });
  saveSettings();
  showToast({ message: 'Auto-save history setting updated', type: 'success' });
};

const handleKeyboardShortcutsChange = (event) => {
  updateState({ keyboardShortcuts: event.target.checked });
  saveSettings();
  showToast({ message: 'Keyboard shortcuts setting updated', type: 'success' });
};

const handleSoundEffectsChange = (event) => {
  updateState({ soundEffects: event.target.checked });
  saveSettings();
  showToast({ message: 'Sound effects setting updated', type: 'success' });
};

// Auto-save settings periodically
export const startAutoSave = () => {
  setInterval(saveSettings, 30000); // Save every 30 seconds
  
  // Save on window unload
  window.addEventListener('beforeunload', saveSettings);
};