# OS Excelsior - Quick Start Guide

This guide will help you get OS Excelsior up and running in minutes.

## Prerequisites Check

Before you begin, make sure you have these installed:

### 1. Node.js (v18 or higher)
```bash
node --version  # Should show v18.x.x or higher
```
If not installed: [Download Node.js](https://nodejs.org/)

### 2. PowerShell Core (v7.0 or higher)
```bash
pwsh --version  # Should show PowerShell 7.x.x or higher
```
If not installed: [Download PowerShell Core](https://github.com/PowerShell/PowerShell)

## Installation Steps

### Step 1: Clone the Repository
```bash
git clone https://github.com/jamesellette/OS-Excelsior.git
cd OS-Excelsior
```

### Step 2: Install Dependencies
```bash
npm install
```
This will install all required packages including Electron, Xterm.js, and node-pty.

### Step 3: Compile TypeScript
```bash
npm run compile
```
This compiles the TypeScript source files to JavaScript in the `dist/` directory.

### Step 4: Launch OS Excelsior
```bash
npm start
```

## First Run Experience

When you launch OS Excelsior, you'll see:

1. **Splash Screen** - Shows the OS Excelsior boot sequence with system initialization
2. **Terminal** - After a few seconds, the terminal will appear with the custom Kronos prompt

## Basic Commands to Try

### Cyrillic Commands (Russian)
```powershell
справка        # Show help system
система        # Show system information
версия         # Show OS Excelsior version
список         # List files (like ls/dir)
время          # Show current time
процессы       # Show running processes
очистить       # Clear screen
```

### English Commands (PowerShell)
All standard PowerShell commands work:
```powershell
Get-Help       # PowerShell help
Get-ChildItem  # List files
Get-Process    # Show processes
Get-Date       # Show date/time
ls             # List files (alias)
cd             # Change directory
```

## Development Commands

### Run in Development Mode
```bash
npm run dev
```
Compiles TypeScript and runs the app.

### Recompile After Changes
```bash
npm run compile
```

### Build Distributable
```bash
npm run build        # Build for current platform
npm run build:win    # Build for Windows
npm run build:mac    # Build for macOS  
npm run build:linux  # Build for Linux
```

Built applications will be in the `release/` directory.

## Troubleshooting

### Issue: "pwsh not found" or "pwsh.exe not found"
**Solution**: Install PowerShell Core from [Microsoft's GitHub](https://github.com/PowerShell/PowerShell)

### Issue: Application window is blank
**Solution**: 
1. Check the console for errors: View → Toggle Developer Tools
2. Make sure TypeScript was compiled: `npm run compile`
3. Check that all dependencies are installed: `npm install`

### Issue: Cyrillic characters display as boxes
**Solution**: The application uses Consolas font which supports Cyrillic. Make sure your system has this font installed.

### Issue: Terminal doesn't respond to input
**Solution**: 
1. Check that PowerShell Core is running in the background
2. Restart the application
3. Check developer console for errors

### Issue: Cannot compile TypeScript
**Solution**:
```bash
npm install --save-dev typescript
npm run compile
```

## Project Structure

```
OS-Excelsior/
├── src/                    # TypeScript source files
│   ├── main/              # Electron main process
│   │   ├── main.ts        # Entry point
│   │   ├── ptyManager.ts  # PowerShell management
│   │   └── commandTranslator.ts  # Cyrillic translation
│   └── renderer/          # UI and terminal
│       ├── index.html     # Main HTML
│       ├── renderer.ts    # Terminal logic
│       ├── preload.ts     # IPC bridge
│       └── styles.css     # Styling
├── scripts/               # PowerShell scripts
│   └── os-excelsior-profile.ps1  # Custom commands
├── dist/                  # Compiled JavaScript (generated)
└── release/               # Built applications (generated)
```

## Next Steps

1. Explore the [full README](README.md) for detailed documentation
2. Read the [Implementation Guide](implementation_guide.md) to understand the architecture
3. Check out the [Build Sheet](build_sheet.md) for additional information

## Getting Help

- Check the [README.md](README.md) for complete documentation
- Review [implementation_guide.md](implementation_guide.md) for technical details
- Open an issue on GitHub if you encounter problems

---

**Добро пожаловать в ОС Эксельсиор!** (Welcome to OS Excelsior!)

**Слава Кронос!** 🚀
