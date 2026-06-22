# BetterCalc

<div align="center">

![BetterCalc Logo](https://img.shields.io/badge/BetterCalc-Calculator-blue?style=for-the-badge&logo=calculator&logoColor=white)

[![Version](https://img.shields.io/badge/version-1.0.0-brightgreen?style=flat-square)](https://github.com/your-username/bettercalc/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Electron](https://img.shields.io/badge/Electron-37.2.4-47848F?style=flat-square&logo=electron&logoColor=white)](https://electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Latest-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Windows](https://img.shields.io/badge/Windows-10%2F11-0078D4?style=flat-square&logo=windows&logoColor=white)](https://www.microsoft.com/windows/)
[![macOS](https://img.shields.io/badge/macOS-Supported-000000?style=flat-square&logo=apple&logoColor=white)](https://www.apple.com/macos/)
[![Linux](https://img.shields.io/badge/Linux-Supported-FCC624?style=flat-square&logo=linux&logoColor=black)](https://www.linux.org/)

**A modern, feature-rich calculator application built with Electron and Windows 11 Fluent Design principles**

*Combining powerful functionality with an intuitive interface for everyday calculations and advanced mathematical operations*

</div>

---

## ✨ Features

### 🧮 **Calculation Modes**
- **Standard Calculator** - Basic arithmetic operations with intuitive interface
- **Scientific Calculator** - Advanced mathematical functions including trigonometry, logarithms, and more
- **Shift Mode** - Access secondary functions (sin⁻¹, cos⁻¹, tan⁻¹, eˣ, etc.)
- **Angle Mode Toggle** - Switch between radians and degrees for trigonometric calculations

### 📊 **Constants Bank**
- **Built-in Constants** - π, e, φ (golden ratio), √2, √3, and more
- **Physics Constants** - Speed of light, gravitational constant, Planck constant, etc.
- **Mathematical Constants** - Natural log values, Feigenbaum constant, etc.
- **Computer Science Constants** - Kilobyte, Megabyte, Gigabyte conversions
- **Custom Constants** - Add your own frequently used values
- **Searchable Library** - Quickly find constants by name, symbol, or description
- **Category Filtering** - Organize constants by Basic, Physics, Math, Computer, and Custom categories

### 🕒 **Smart History**
- **Persistent History** - Automatically saves calculations across sessions
- **Search Functionality** - Find past calculations by expression, result, or timestamp
- **One-Click Reuse** - Click any history item to insert result into current calculation
- **Copy Options** - Copy expression, result, or full calculation with dedicated buttons
- **Contextual Actions** - Right-click for additional copy and delete options
- **Configurable Limits** - Set maximum history items (50-500)

### 🎨 **Themes & Customization**
- **8 Beautiful Themes** - Light, Dark, Ocean Blue, Forest Green, Sunset Orange, Purple Haze, Rose Gold, and Kilo's Blend ⚡
- **System Theme Detection** - Automatically follows your OS dark/light mode preference
- **Smooth Transitions** - Elegant theme switching animations
- **Custom Title Bar** - Native-looking window controls with theme integration

### ⚡ **Advanced Features**
- **Rational Format Toggle** - Switch between decimal and fraction display
- **Implicit Multiplication** - Smart parsing for expressions like `9(50)` or `(2+3)(4+5)`
- **Auto-Parentheses Closing** - Automatically balances parentheses in expressions
- **Keyboard Support** - Full keyboard navigation and shortcuts
- **Copy/Paste Integration** - Paste expressions directly from clipboard
- **Visual Feedback** - Button press animations and loading states
- **Error Handling** - Graceful error display and recovery

### 🪟 **Window Management**
- **Always On Top** - Keep calculator above other windows
- **Minimize to System Tray** - Hide in system tray when minimized
- **Auto-Start with Windows** - Launch automatically on system startup
- **Resizable Interface** - Adapts to different window sizes
- **Responsive Design** - Mobile-friendly layout for smaller screens

### ⌨️ **Keyboard Shortcuts**
- `Ctrl + H` - Toggle History
- `Ctrl + ,` - Open Settings
- `Ctrl + C` - Copy Result
- `Ctrl + Shift + C` - Copy Expression
- `F9` - Toggle Scientific Mode
- `Escape` - Clear Entry
- `Enter` / `=` - Calculate
- `Backspace` - Clear Last Character

---

## 🚀 Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/bettercalc.git
   cd bettercalc
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the application**
   ```bash
   npm start
   ```

### Building for Distribution

Build the application for your platform:

```bash
npm run build
```

This will create distributable packages in the `dist/` directory.

**Supported Platforms:**
- Windows: NSIS installer (`.exe`)
- macOS: DMG package (`.dmg`) - ARM64 support
- Linux: AppImage, DEB, RPM packages

---

## 🎯 Usage

### Basic Calculations
- Use number buttons or keyboard to input numbers
- Click operators (`+`, `-`, `×`, `÷`) or use keyboard equivalents
- Press `=` or `Enter` to calculate
- Results appear in the main display

### Scientific Functions
1. Click the **Scientific Mode** button (⊞) to enable advanced functions
2. Use **Shift** button to access secondary functions (inverse trig, etc.)
3. Toggle **Angle Mode** between RAD and DEG for trigonometric functions

### Constants Bank
1. Click the **Constants** button (⊞) to open the constants sidebar
2. Browse by category or search for specific constants
3. Click any constant to insert its value into your calculation

### History Management
1. Click the **History** button (⏰) to view past calculations
2. Click any history item to reuse its result
3. Use copy buttons to copy expressions or results
4. Search through history using the search box
5. Clear individual items or entire history as needed

### Customization
1. Click the **Settings** button (⚙️) to open preferences
2. Choose from 8 beautiful themes
3. Configure window behavior, display format, and keyboard shortcuts
4. Add custom constants for frequently used values
5. Adjust history limits and auto-save preferences

---

## 🏗️ Technical Architecture

### Built With
- **[Electron](https://electronjs.org/)** - Cross-platform desktop framework
- **[Math.js](https://mathjs.org/)** - Advanced mathematical expression evaluator
- **HTML5/CSS3/ES6+** - Modern web technologies
- **Windows 11 Fluent Design** - Native-looking UI components

### Project Structure
```
bettercalc/
├── js/
│   ├── app.js                 # Main application entry point
│   └── modules/
│       ├── calculator.js      # Core calculation logic
│       ├── display.js         # Display management
│       ├── history.js         # History functionality
│       ├── settings.js        # Settings and preferences
│       ├── constants.js       # Mathematical constants
│       ├── constantsBank.js   # Constants sidebar
│       ├── scientificMode.js  # Scientific calculations
│       ├── state.js           # Application state management
│       ├── titlebar.js        # Custom title bar
│       ├── toast.js           # Notification system
│       └── utils.js           # Utility functions
├── styles/
│   ├── main.css              # Main styles
│   ├── variables.css         # CSS custom properties
│   ├── base.css              # Base styles
│   ├── animations.css        # Animation definitions
│   └── components/           # Component-specific styles
├── themes/                   # Theme stylesheets
├── index.html               # Main HTML file
├── main.js                  # Electron main process
├── preload.js              # Electron preload script
└── package.json            # Project configuration
```

### Key Features Implementation
- **Modular Architecture** - Clean separation of concerns with ES6 modules
- **State Management** - Centralized state with reactive updates
- **Theme System** - CSS custom properties with dynamic switching
- **Responsive Design** - Flexible layout adapting to different screen sizes
- **Error Handling** - Comprehensive error management and user feedback
- **Performance Optimized** - Debounced operations and efficient DOM updates

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Add comments for complex logic
- Test your changes across different themes
- Ensure responsive design works on various screen sizes
- Update documentation if needed

### Areas for Contribution
- 🐛 **Bug Fixes** - Help us squash bugs
- ✨ **New Features** - Add new mathematical functions or UI improvements
- 🎨 **Themes** - Create new beautiful themes
- 📚 **Documentation** - Improve docs and code comments
- 🌍 **Localization** - Add support for more languages
- ⚡ **Performance** - Optimize calculations and UI responsiveness

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 BetterCalc Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **Math.js Team** - For the powerful mathematical expression evaluator
- **Electron Team** - For the amazing cross-platform framework
- **Microsoft Fluent Design** - For design inspiration and guidelines
- **Open Source Community** - For the incredible tools and libraries that made this possible

---

## 📞 Support

Having issues or questions? We're here to help!

- 🐛 **Bug Reports**: [Open an issue](https://github.com/your-username/bettercalc/issues)
- 💡 **Feature Requests**: [Request a feature](https://github.com/your-username/bettercalc/issues)
- ❓ **Questions**: [Start a discussion](https://github.com/your-username/bettercalc/discussions)

---

<div align="center">

**⭐ If you find BetterCalc useful, please consider giving it a star! ⭐**

Made with ❤️ by the BetterCalc team

</div>