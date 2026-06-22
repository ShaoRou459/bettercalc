/* ==========================================================================
   BetterCalc - Main Application Entry Point
   Modern, modular calculator with clean animations
   ========================================================================== */

import { initDisplay } from './modules/display.js';
import { initCalculator } from './modules/calculator.js';
import { initHistory, handleResponsiveLayout } from './modules/history.js';
import { initSettings, startAutoSave } from './modules/settings.js';
import { initConstantsBank } from './modules/constantsBank.js';
import { throttle } from './modules/utils.js';

class CalculatorApp {
  constructor() {
    this.isInitialized = false;
  }
  
  async init() {
    if (this.isInitialized) return;
    
    try {
      // Initialize settings first to load saved state including history
      initSettings();
      
      // Initialize other modules
      initDisplay();
      initCalculator();
      initHistory();
      initConstantsBank();
      
      // Set up global event listeners
      this.setupGlobalEvents();
      
      // Start auto-save
      startAutoSave();
      
      // Handle initial responsive layout
      handleResponsiveLayout();
      
      this.isInitialized = true;
      console.log('✅ BetterCalc initialized successfully');
      
    } catch (error) {
      console.error('❌ Failed to initialize BetterCalc:', error);
    }
  }
  
  setupGlobalEvents() {
    // Window resize handling
    const handleResize = throttle(() => {
      handleResponsiveLayout();
    }, 250);
    
    window.addEventListener('resize', handleResize);
    
    // Handle window focus for better user experience
    window.addEventListener('focus', () => {
      document.body.classList.remove('window-blurred');
    });
    
    window.addEventListener('blur', () => {
      document.body.classList.add('window-blurred');
    });
    
    // Prevent context menu on calculator buttons for cleaner UX
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.btn')) {
        e.preventDefault();
      }
    });
  }
}

// Initialize the app when DOM is ready
const app = new CalculatorApp();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}

// Export for potential external use
window.CalculatorApp = app;