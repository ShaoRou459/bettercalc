/* ==========================================================================
   Utility Functions
   Shared utility functions across the application
   ========================================================================== */

export const formatNumber = (num) => {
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
};

export const formatTimeAgo = (timestamp) => {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (seconds < 60) {
    return 'Just now';
  } else if (minutes < 60) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
};

export const copyToClipboard = async (text, showGenericToast = true) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      if (showGenericToast) {
        // Since showToast is removed from utils, the consumer of copyToClipboard will be responsible for showing a toast.
      }
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
        if (showGenericToast) {
          // Since showToast is removed from utils, the consumer of copyToClipboard will be responsible for showing a toast.
        }
      } catch (error) {
        console.error('Copy failed:', error);
      }
      
      document.body.removeChild(textArea);
    }
  } catch (error) {
    console.error('Copy failed:', error);
  }
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Function to convert decimal to rational expression (e.g., 2.8284271247461903 -> 2√2)
export const decimalToRational = (decimal) => {
  if (isNaN(decimal) || !isFinite(decimal)) return decimal.toString();
  
  const num = parseFloat(decimal);
  if (num === 0) return '0';
  
  // Handle perfect squares
  const sqrt = Math.sqrt(num);
  if (Number.isInteger(sqrt)) {
    return `${sqrt}²`;
  }
  
  // Try to find a rational expression in the form a√b
  // We'll check for common square roots
  const commonSquares = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20];
  
  for (const square of commonSquares) {
    const squareRoot = Math.sqrt(square);
    // Check if the number divided by the square root is close to an integer
    const coefficient = num / squareRoot;
    if (Math.abs(coefficient - Math.round(coefficient)) < 0.0001) {
      const roundedCoeff = Math.round(coefficient);
      if (roundedCoeff === 1) {
        return `√${square}`;
      } else if (roundedCoeff === -1) {
        return `-√${square}`;
      } else {
        return `${roundedCoeff}√${square}`;
      }
    }
  }
  
  // If no square root form found, try to convert to fraction
  const fraction = decimalToFraction(num);
  if (fraction !== num.toString() && !fraction.includes('.')) {
    return fraction;
  }
  
  // If no rational form found, return the original decimal
  return decimal.toString();
};

// Function to convert rational expression back to decimal
export const rationalToDecimal = (rational) => {
  if (typeof rational !== 'string') return rational;
  
  // Check if it's a perfect square (e.g., "2²")
  const squareMatch = rational.match(/^(-?\d+)²$/);
  if (squareMatch) {
    const coefficient = parseInt(squareMatch[1]);
    return (coefficient * coefficient).toString();
  }
  
  // Check if it's in the form a√b
  const sqrtMatch = rational.match(/^(-?\d*)√(\d+)$/);
  if (sqrtMatch) {
    const coefficient = sqrtMatch[1] === '' || sqrtMatch[1] === '-' ?
      (sqrtMatch[1] === '-' ? -1 : 1) :
      parseInt(sqrtMatch[1]);
    const square = parseInt(sqrtMatch[2]);
    const result = coefficient * Math.sqrt(square);
    return result.toString();
  }
  
  // Check if it's just √b
  const simpleSqrtMatch = rational.match(/^√(\d+)$/);
  if (simpleSqrtMatch) {
    const square = parseInt(simpleSqrtMatch[1]);
    const result = Math.sqrt(square);
    return result.toString();
  }
  
  // Check if it's a fraction (e.g., "9/5")
  const fractionMatch = rational.match(/^(-?\d+)\/(\d+)$/);
  if (fractionMatch) {
    const numerator = parseInt(fractionMatch[1]);
    const denominator = parseInt(fractionMatch[2]);
    if (denominator !== 0) {
      return (numerator / denominator).toString();
    }
  }
  
  // If no rational format detected, return as is
  return rational;
};

// Function to find the greatest common divisor (GCD)
const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
};

// Function to convert decimal to fraction
export const decimalToFraction = (decimal) => {
  if (isNaN(decimal) || !isFinite(decimal)) return decimal.toString();
  
  const num = parseFloat(decimal);
  if (num === 0) return '0';
  
  // Handle integers
  if (Number.isInteger(num)) {
    return num.toString();
  }
  
  // Convert to fraction
  const tolerance = 1.0E-6;
  let numerator = 1;
  let denominator = 1;
  
  // Handle negative numbers
  const isNegative = num < 0;
  const absNum = Math.abs(num);
  
  // Find the denominator
  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = absNum;
  
  do {
    const a = Math.floor(b);
    let aux = h1;
    h1 = a * h1 + h2;
    h2 = aux;
    
    aux = k1;
    k1 = a * k1 + k2;
    k2 = aux;
    
    b = 1 / (b - a);
  } while (Math.abs(absNum - h1 / k1) > absNum * tolerance && b !== Infinity);
  
  numerator = h1;
  denominator = k1;
  
  // Simplify the fraction
  const commonDivisor = gcd(numerator, denominator);
  numerator /= commonDivisor;
  denominator /= commonDivisor;
  
  // Apply negative sign
  if (isNegative) {
    numerator = -numerator;
  }
  
  // Format the fraction
  if (denominator === 1) {
    return numerator.toString();
  } else {
    return `${numerator}/${denominator}`;
  }
};