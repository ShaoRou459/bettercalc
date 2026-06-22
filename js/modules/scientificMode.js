/* ==========================================================================
   Scientific Mode Module
   Manages scientific calculations and exports functions for calculator use
   ========================================================================== */

import { state } from './state.js';

// Helper function to convert degrees to radians
export const degToRad = (degrees) => degrees * (Math.PI / 180);

// Helper function to convert radians to degrees
export const radToDeg = (radians) => radians * (180 / Math.PI);

// Export scientific calculation functions for use in calculator.js
export const scientificCalculations = {
  pow: (a, b) => Math.pow(a, b),
  mod: (a, b) => a % b,
  sin: (x) => state.angleMode === 'deg' ? Math.sin(degToRad(x)) : Math.sin(x),
  cos: (x) => state.angleMode === 'deg' ? Math.cos(degToRad(x)) : Math.cos(x),
  tan: (x) => {
    const value = state.angleMode === 'deg' ? Math.tan(degToRad(x)) : Math.tan(x);
    // Handle tan(90°) and tan(270°) edge cases
    if (state.angleMode === 'deg' && (x % 180 === 90)) {
      return Infinity;
    }
    // For very large values that are essentially infinity, return Infinity
    if (Math.abs(value) > 1e15) {
      return Infinity;
    }
    return value;
  },
  asin: (x) => {
    const result = Math.asin(x);
    return state.angleMode === 'deg' ? radToDeg(result) : result;
  },
  acos: (x) => {
    const result = Math.acos(x);
    return state.angleMode === 'deg' ? radToDeg(result) : result;
  },
  atan: (x) => {
    const result = Math.atan(x);
    return state.angleMode === 'deg' ? radToDeg(result) : result;
  },
  log: (x) => Math.log10(x),
  ln: (x) => Math.log(x),
  exp: (x) => Math.exp(x),
  sqrt: (x) => Math.sqrt(x),
  cbrt: (x) => Math.cbrt(x),
  abs: (x) => Math.abs(x),
  factorial: (n) => {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  },
  floor: (x) => Math.floor(x),
  ceil: (x) => Math.ceil(x),
  round: (x) => Math.round(x),
  log10: (x) => Math.log10(x),
  logx: (base, x) => Math.log(x) / Math.log(base),
  reciprocal: (x) => 1 / x,
  nthroot: (x, n) => Math.pow(x, 1/n)
};

// Function to check if angle should be in radians or degrees
// (This would typically be controlled by a setting)
export const getAngleMode = () => state.angleMode;

// Note: The scientific mode toggle functionality has been moved to calculator.js
// to provide a cleaner separation of concerns and better integration with the main calculator logic

// Note: The scientific mode toggle functionality has been moved to calculator.js
// to provide a cleaner separation of concerns and better integration with the main calculator logic
