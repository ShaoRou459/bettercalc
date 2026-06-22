/* ==========================================================================
   Constants Bank Module
   Provides access to important mathematical constants
   ========================================================================== */

import { state } from './state.js';

export const mathematicalConstants = {
  // Basic constants
  pi: { value: Math.PI, symbol: 'π', name: 'Pi', description: 'Ratio of circle circumference to diameter' },
  tau: { value: 2 * Math.PI, symbol: 'τ', name: 'Tau', description: '2 * Pi' },
  e: { value: Math.E, symbol: 'e', name: 'Euler\'s Number', description: 'Base of natural logarithm' },
  phi: { value: (1 + Math.sqrt(5)) / 2, symbol: 'φ', name: 'Golden Ratio', description: 'Golden ratio constant' },
  
  // Physics constants
  c: { value: 299792458, symbol: 'c', name: 'Speed of Light', description: 'Speed of light in vacuum (m/s)' },
  g: { value: 9.80665, symbol: 'g', name: 'Gravitational Acceleration', description: 'Standard gravity (m/s²)' },
  G: { value: 6.67430e-11, symbol: 'G', name: 'Gravitational Constant', description: 'Newtonian constant of gravitation' },
  h: { value: 6.62607015e-34, symbol: 'h', name: 'Planck Constant', description: 'Planck constant (J⋅s)' },
  R: { value: 8.314462618, symbol: 'R', name: 'Molar Gas Constant', description: 'Molar gas constant (J/(mol·K))' },
  
  // Mathematical constants
  sqrt2: { value: Math.sqrt(2), symbol: '√2', name: 'Square Root of 2', description: 'Square root of 2' },
  sqrt3: { value: Math.sqrt(3), symbol: '√3', name: 'Square Root of 3', description: 'Square root of 3' },
  ln2: { value: Math.log(2), symbol: 'ln(2)', name: 'Natural Logarithm of 2', description: 'Natural logarithm of 2' },
  ln10: { value: Math.log(10), symbol: 'ln(10)', name: 'Natural Logarithm of 10', description: 'Natural logarithm of 10' },
  feigenbaum: { value: 4.669201609, symbol: 'δ', name: 'Feigenbaum Constant', description: 'Feigenbaum constant (bifurcation theory)' },
  
  // Computer science constants
  kb: { value: 1024, symbol: 'KB', name: 'Kilobyte', description: 'Kilobyte in bytes' },
  mb: { value: 1024 * 1024, symbol: 'MB', name: 'Megabyte', description: 'Megabyte in bytes' },
  gb: { value: 1024 * 1024 * 1024, symbol: 'GB', name: 'Gigabyte', description: 'Gigabyte in bytes' }
};

export const getConstant = (key) => {
  const allConstants = { ...mathematicalConstants, ...state.customConstants.reduce((acc, curr) => {
    acc[curr.symbol] = curr;
    return acc;
  }, {}) };
  return allConstants[key];
};

export const getAllConstants = () => {
  const predefined = Object.entries(mathematicalConstants).map(([key, constant]) => ({
    key,
    ...constant
  }));
  const custom = state.customConstants.map(c => ({ ...c, key: c.symbol }));
  return [...predefined, ...custom];
};

export const searchConstants = (query) => {
  const lowercaseQuery = query.toLowerCase();
  return getAllConstants().filter(constant => 
    constant.name.toLowerCase().includes(lowercaseQuery) ||
    constant.symbol.toLowerCase().includes(lowercaseQuery) ||
    constant.description.toLowerCase().includes(lowercaseQuery)
  );
};

export const insertConstant = (key) => {
  const constant = getConstant(key);
  if (!constant) return null;
  
  return {
    value: constant.value.toString(),
    symbol: constant.symbol,
    name: constant.name
  };
};