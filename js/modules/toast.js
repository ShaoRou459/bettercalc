/* ==========================================================================
   Toast Module
   Handles the display of toast notifications.
   ========================================================================== */

// Function to format the value for toast display
const formatToastValue = (value) => {
  if (typeof value === 'number') {
    if (value >= 1e-4 && value < 1e6) {
      return value.toPrecision(6);
    } else {
      return value.toExponential(3);
    }
  }
  return value.toString();
};

// Main function to show a toast notification
export const showToast = (options) => {
  const {
    name,
    value,
    message,
    type = 'default' // 'default', 'success', 'error'
  } = options;

  // Remove any existing toast
  const existingToast = document.querySelector('.toast-notification');
  if (existingToast) {
    existingToast.remove();
  }

  // Create the toast element
  const toast = document.createElement('div');
  toast.className = `toast-notification toast--${type}`;

  let content = '';
  const icon = `
    <div class="toast__icon">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022Z"/>
      </svg>
    </div>
  `;

  if (name || value) {
    // Structured content for constants or similar
    content = `
      ${icon}
      <div class="toast__content">
        ${name ? `<span class="toast__name">${name}</span>` : ''}
        ${value ? `<span class="toast__value">${formatToastValue(value)}</span>` : ''}
      </div>
    `;
  } else {
    // Simple message content
    content = `
      ${type === 'success' ? icon : ''}
      <div class="toast__content">
        <span class="toast__message">${message}</span>
      </div>
    `;
  }

  toast.innerHTML = content;
  document.body.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('toast--visible');
  });

  // Remove after delay
  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
};