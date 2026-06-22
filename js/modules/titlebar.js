/**
 * Title Bar Module
 * Handles custom title bar functionality including window controls
 */

class TitleBar {
    constructor() {
        this.initializeControls();
        this.updateMaximizeButton();
    }

    initializeControls() {
        // Get title bar buttons
        this.minimizeBtn = document.querySelector('.title-bar__button--minimize');
        this.maximizeBtn = document.querySelector('.title-bar__button--maximize');
        this.closeBtn = document.querySelector('.title-bar__button--close');

        // Add event listeners
        if (this.minimizeBtn) {
            this.minimizeBtn.addEventListener('click', this.handleMinimize.bind(this));
        }

        if (this.maximizeBtn) {
            this.maximizeBtn.addEventListener('click', this.handleMaximize.bind(this));
        }

        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', this.handleClose.bind(this));
        }

        // Listen for window state changes
        this.setupWindowStateListener();
    }

    handleMinimize() {
        if (window.electronAPI && window.electronAPI.windowMinimize) {
            window.electronAPI.windowMinimize();
        }
    }

    async handleMaximize() {
        if (window.electronAPI && window.electronAPI.windowMaximize) {
            window.electronAPI.windowMaximize();
            // Update button state after a short delay
            setTimeout(() => this.updateMaximizeButton(), 100);
        }
    }

    handleClose() {
        if (window.electronAPI && window.electronAPI.windowClose) {
            window.electronAPI.windowClose();
        }
    }

    async updateMaximizeButton() {
        if (!this.maximizeBtn || !window.electronAPI || !window.electronAPI.windowIsMaximized) {
            return;
        }

        try {
            const isMaximized = await window.electronAPI.windowIsMaximized();
            
            if (isMaximized) {
                this.maximizeBtn.classList.add('maximized');
                this.maximizeBtn.setAttribute('aria-label', 'Restore');
                this.maximizeBtn.setAttribute('title', 'Restore');
                
                // Update icon for restore
                this.maximizeBtn.innerHTML = `
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <rect x="2" y="2" width="6" height="6" stroke="currentColor" stroke-width="1" fill="none"/>
                        <rect x="4" y="4" width="6" height="6" stroke="currentColor" stroke-width="1" fill="none"/>
                    </svg>
                `;
            } else {
                this.maximizeBtn.classList.remove('maximized');
                this.maximizeBtn.setAttribute('aria-label', 'Maximize');
                this.maximizeBtn.setAttribute('title', 'Maximize');
                
                // Update icon for maximize
                this.maximizeBtn.innerHTML = `
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <rect x="2" y="2" width="8" height="8" stroke="currentColor" stroke-width="1" fill="none"/>
                    </svg>
                `;
            }
        } catch (error) {
            console.warn('Failed to update maximize button state:', error);
        }
    }

    setupWindowStateListener() {
        // Listen for window resize events to update maximize button
        window.addEventListener('resize', () => {
            setTimeout(() => this.updateMaximizeButton(), 100);
        });

        // Also check periodically in case we miss events
        setInterval(() => this.updateMaximizeButton(), 1000);
    }
}

// Initialize title bar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TitleBar();
});

export default TitleBar;