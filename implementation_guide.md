# OS Excelsior - Electron App Implementation Guide

## Overview
This guide provides step-by-step instructions for converting OS Excelsior from a PowerShell script into a cross-platform Electron desktop application. The Electron version will maintain the authentic Soviet computing aesthetic while providing a modern, user-friendly terminal interface with full PowerShell Core backend integration.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Architecture Overview](#architecture-overview)
4. [Implementation Steps](#implementation-steps)
5. [Features Implementation](#features-implementation)
6. [Testing](#testing)
7. [Building and Distribution](#building-and-distribution)
8. [Future Enhancements](#future-enhancements)

---

## Prerequisites

### Required Software
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **PowerShell Core** (v7.0 or higher) - [Download](https://github.com/PowerShell/PowerShell)
- **Git** (for version control)
- **Code Editor** (VS Code recommended)

### Required Knowledge
- Basic JavaScript/TypeScript
- Node.js fundamentals
- Electron basics
- HTML/CSS
- PowerShell command-line interface

---

## Project Setup

### Step 1: Initialize the Electron Project

```bash
# Create project directory
mkdir os-excelsior-electron
cd os-excelsior-electron

# Initialize npm project
npm init -y

# Install Electron and development dependencies
npm install --save-dev electron electron-builder
npm install --save-dev typescript @types/node

# Install required dependencies
npm install node-pty xterm xterm-addon-fit xterm-addon-web-links
npm install axios

# Initialize TypeScript
npx tsc --init
```

### Step 2: Create Project Structure

```
os-excelsior-electron/
├── src/
│   ├── main/
│   │   ├── main.ts                 # Electron main process
│   │   ├── ptyManager.ts           # PowerShell process management
│   │   └── commandTranslator.ts    # Cyrillic to PowerShell translation
│   ├── renderer/
│   │   ├── index.html              # Main UI
│   │   ├── renderer.ts             # Renderer process logic
│   │   ├── terminal.ts             # Terminal management
│   │   └── styles.css              # Styling
│   └── shared/
│       ├── types.ts                # Shared TypeScript types
│       └── constants.ts            # Shared constants
├── assets/
│   ├── icons/                      # Application icons
│   └── fonts/                      # Custom fonts (if needed)
├── scripts/
│   └── build.js                    # Build scripts
├── package.json
├── tsconfig.json
└── electron-builder.yml            # Build configuration
```

---

## Architecture Overview

### Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Electron Main Process                     │
│                                                              │
│  ┌────────────────┐  ┌──────────────────┐  ┌─────────────┐ │
│  │  Window        │  │  PTY Manager     │  │  Command    │ │
│  │  Manager       │  │  (PowerShell)    │  │  Translator │ │
│  └────────────────┘  └──────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕ IPC
┌─────────────────────────────────────────────────────────────┐
│                  Electron Renderer Process                   │
│                                                              │
│  ┌────────────────┐  ┌──────────────────┐  ┌─────────────┐ │
│  │  Xterm.js      │  │  UI Components   │  │  Event      │ │
│  │  Terminal      │  │  (Splash, Help)  │  │  Handlers   │ │
│  └────────────────┘  └──────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                PowerShell Core Backend                       │
│              (Spawned via node-pty)                         │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

1. **Main Process** (`main.ts`)
   - Creates and manages application window
   - Handles PowerShell process spawning
   - Manages IPC communication
   - Implements command translation

2. **PTY Manager** (`ptyManager.ts`)
   - Spawns PowerShell Core process using node-pty
   - Manages input/output streams
   - Handles process lifecycle

3. **Command Translator** (`commandTranslator.ts`)
   - Translates Cyrillic commands to PowerShell
   - Maintains command dictionary
   - Handles special OS Excelsior commands

4. **Renderer Process** (`renderer.ts`)
   - Manages Xterm.js terminal instance
   - Handles user input
   - Displays output with proper formatting
   - Implements splash screen and UI

5. **Terminal Module** (`terminal.ts`)
   - Configures Xterm.js terminal
   - Implements custom styling
   - Handles terminal events

---

## Implementation Steps

### Phase 1: Basic Electron Setup (Days 1-2)

#### Step 1.1: Configure package.json

```json
{
  "name": "os-excelsior",
  "version": "3.0.1985",
  "description": "OS Excelsior - Kronos 3.0 64-bit Workstation",
  "main": "dist/main/main.js",
  "scripts": {
    "start": "electron .",
    "dev": "tsc && electron .",
    "build": "tsc && electron-builder",
    "build:win": "tsc && electron-builder --win",
    "build:mac": "tsc && electron-builder --mac",
    "build:linux": "tsc && electron-builder --linux"
  },
  "keywords": ["terminal", "kronos", "os-excelsior", "soviet"],
  "author": "Kronos Research Group",
  "license": "MIT",
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.0",
    "typescript": "^5.3.0",
    "@types/node": "^20.10.0"
  },
  "dependencies": {
    "node-pty": "^1.0.0",
    "xterm": "^5.3.0",
    "xterm-addon-fit": "^0.8.0",
    "xterm-addon-web-links": "^0.9.0"
  }
}
```

#### Step 1.2: Configure tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020", "DOM"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

#### Step 1.3: Create Main Process (src/main/main.ts)

```typescript
import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { PtyManager } from './ptyManager';
import { CommandTranslator } from './commandTranslator';

let mainWindow: BrowserWindow | null = null;
let ptyManager: PtyManager | null = null;
const commandTranslator = new CommandTranslator();

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0C0C0C',
    title: 'OS Excelsior - Kronos 3.0',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../renderer/preload.js')
    },
    autoHideMenuBar: true,
    icon: path.join(__dirname, '../../assets/icons/icon.png')
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Initialize PTY with PowerShell
  ptyManager = new PtyManager();
  ptyManager.spawn();

  // Forward PTY output to renderer
  ptyManager.onData((data: string) => {
    mainWindow?.webContents.send('terminal-output', data);
  });

  mainWindow.on('closed', () => {
    ptyManager?.kill();
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.on('terminal-input', (event, data: string) => {
  if (ptyManager) {
    // Translate Cyrillic commands if needed
    const translatedData = commandTranslator.translate(data);
    ptyManager.write(translatedData);
  }
});

ipcMain.on('terminal-resize', (event, cols: number, rows: number) => {
  ptyManager?.resize(cols, rows);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

### Phase 2: PTY and PowerShell Integration (Days 3-4)

#### Step 2.1: Create PTY Manager (src/main/ptyManager.ts)

```typescript
import * as pty from 'node-pty';
import * as os from 'os';

export class PtyManager {
  private ptyProcess: pty.IPty | null = null;
  private dataHandlers: ((data: string) => void)[] = [];

  spawn(): void {
    const shell = this.getPowerShellPath();
    const args = this.getPowerShellArgs();

    this.ptyProcess = pty.spawn(shell, args, {
      name: 'xterm-256color',
      cols: 80,
      rows: 30,
      cwd: os.homedir(),
      env: { ...process.env, TERM: 'xterm-256color' }
    });

    this.ptyProcess.onData((data: string) => {
      this.dataHandlers.forEach(handler => handler(data));
    });

    this.ptyProcess.onExit(() => {
      console.log('PowerShell process exited');
    });

    // Send initialization commands
    this.initializeShell();
  }

  private getPowerShellPath(): string {
    // Detect PowerShell Core installation
    if (process.platform === 'win32') {
      return 'pwsh.exe';
    } else if (process.platform === 'darwin') {
      return '/usr/local/bin/pwsh';
    } else {
      return 'pwsh';
    }
  }

  private getPowerShellArgs(): string[] {
    return [
      '-NoLogo',
      '-NoExit',
      '-Command',
      '& { Set-Location $HOME }'
    ];
  }

  private initializeShell(): void {
    // Set up OS Excelsior environment
    const initCommands = [
      '$Host.UI.RawUI.WindowTitle = "OS Excelsior - Kronos 3.0"',
      '$PSDefaultParameterValues["Out-Default:OutVariable"] = "__"'
    ];

    initCommands.forEach(cmd => {
      this.write(cmd + '\r');
    });
  }

  write(data: string): void {
    if (this.ptyProcess) {
      this.ptyProcess.write(data);
    }
  }

  resize(cols: number, rows: number): void {
    if (this.ptyProcess) {
      this.ptyProcess.resize(cols, rows);
    }
  }

  onData(handler: (data: string) => void): void {
    this.dataHandlers.push(handler);
  }

  kill(): void {
    if (this.ptyProcess) {
      this.ptyProcess.kill();
      this.ptyProcess = null;
    }
  }
}
```

#### Step 2.2: Create Command Translator (src/main/commandTranslator.ts)

```typescript
export class CommandTranslator {
  private translations: Map<string, string> = new Map();

  constructor() {
    this.initializeTranslations();
  }

  private initializeTranslations(): void {
    // File system operations
    this.translations.set('список', 'Get-ChildItem');
    this.translations.set('лс', 'Get-ChildItem');
    this.translations.set('каталог', 'Set-Location');
    this.translations.set('кд', 'Set-Location');
    this.translations.set('копировать', 'Copy-Item');
    this.translations.set('переместить', 'Move-Item');
    this.translations.set('удалить', 'Remove-Item');
    this.translations.set('создать', 'New-Item');
    this.translations.set('создпапку', 'New-Item -ItemType Directory');
    this.translations.set('создфайл', 'New-Item -ItemType File');
    this.translations.set('читать', 'Get-Content');
    this.translations.set('писать', 'Set-Content');
    this.translations.set('добавить', 'Add-Content');
    this.translations.set('найти', 'Select-String');
    this.translations.set('поиск', 'Get-ChildItem -Recurse');

    // System operations
    this.translations.set('процессы', 'Get-Process');
    this.translations.set('службы', 'Get-Service');
    this.translations.set('память', 'Get-WmiObject Win32_PhysicalMemory');
    this.translations.set('диски', 'Get-PSDrive');
    this.translations.set('система', 'Get-ComputerInfo');
    this.translations.set('время', 'Get-Date');
    this.translations.set('пользователи', 'Get-LocalUser');
    this.translations.set('сеть', 'Get-NetAdapter');
    this.translations.set('история', 'Get-History');
    this.translations.set('переменные', 'Get-Variable');
    this.translations.set('модули', 'Get-Module');

    // Text processing
    this.translations.set('сортировать', 'Sort-Object');
    this.translations.set('фильтр', 'Where-Object');
    this.translations.set('выбрать', 'Select-Object');
    this.translations.set('группировать', 'Group-Object');
    this.translations.set('мера', 'Measure-Object');
    this.translations.set('формат', 'Format-Table');

    // Control operations
    this.translations.set('очистить', 'Clear-Host');
    this.translations.set('выход', 'exit');
    this.translations.set('остановить', 'Stop-Process');
    this.translations.set('запустить', 'Start-Process');
    this.translations.set('помощь', 'Get-Help');
    this.translations.set('справка', 'Get-Help');
    this.translations.set('команды', 'Get-Command');
  }

  translate(input: string): string {
    const trimmed = input.trim();
    const parts = trimmed.split(/\s+/);
    
    if (parts.length === 0) {
      return input;
    }

    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    // Check if it's a Cyrillic command
    if (this.translations.has(command)) {
      const translatedCommand = this.translations.get(command)!;
      return args ? `${translatedCommand} ${args}` : translatedCommand;
    }

    // Check for special OS Excelsior commands
    if (this.isSpecialCommand(command)) {
      return this.handleSpecialCommand(command, args);
    }

    // Return original if not translated
    return input;
  }

  private isSpecialCommand(command: string): boolean {
    const specialCommands = ['справка', 'система', 'статус', 'инфо', 'версия'];
    return specialCommands.includes(command);
  }

  private handleSpecialCommand(command: string, args: string): string {
    // These will be handled by custom PowerShell functions
    // For now, just return the command
    return command + (args ? ' ' + args : '');
  }
}
```

### Phase 3: Terminal UI with Xterm.js (Days 5-7)

#### Step 3.1: Create HTML Layout (src/renderer/index.html)

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OS Excelsior - Kronos 3.0</title>
  <link rel="stylesheet" href="../../node_modules/xterm/css/xterm.css">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- Splash Screen -->
  <div id="splash-screen" class="splash-screen">
    <div class="splash-content">
      <div class="splash-border">
        <pre class="splash-title">
██████████████████████████████████████████████████████████████████
█                                                                █
█    ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР                            █
█    РАБОЧАЯ СТАНЦИЯ КРОНОС 3.0                                 █
█                                                                █
█    64-БИТНАЯ АРХИТЕКТУРА                                      █
█    ГРУППА ИССЛЕДОВАНИЙ КРОНОС                                 █
█    СИБИРСКОЕ ОТДЕЛЕНИЕ АН СССР, НОВОСИБИРСК                   █
█                                                                █
█    ВЕРСИЯ: 3.0.1985        СБОРКА: КРГ.СО.64.1127            █
█                                                                █
██████████████████████████████████████████████████████████████████
        </pre>
        <div class="splash-status">
          <p class="init-text">Инициализация подсистем...</p>
          <div id="init-progress"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Terminal Container -->
  <div id="terminal-container" class="terminal-container" style="display: none;">
    <div id="terminal"></div>
  </div>

  <script src="renderer.js"></script>
</body>
</html>
```

#### Step 3.2: Create Styles (src/renderer/styles.css)

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Consolas', 'Courier New', monospace;
  background-color: #0C0C0C;
  color: #CCCCCC;
  overflow: hidden;
  height: 100vh;
  width: 100vw;
}

/* Splash Screen Styles */
.splash-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100vw;
  background-color: #0C0C0C;
  color: #3A96DD;
  animation: fadeIn 0.5s;
}

.splash-content {
  text-align: center;
  padding: 20px;
}

.splash-border {
  border: 2px solid #3A96DD;
  padding: 30px;
  background-color: rgba(12, 12, 12, 0.95);
}

.splash-title {
  color: #3A96DD;
  font-size: 11px;
  line-height: 1.2;
  margin-bottom: 20px;
  white-space: pre;
}

.splash-status {
  margin-top: 20px;
  color: #F9F1A5;
}

.init-text {
  margin-bottom: 15px;
  font-size: 14px;
}

#init-progress {
  color: #16C60C;
  font-size: 12px;
  text-align: left;
  min-height: 120px;
}

.init-item {
  margin: 5px 0;
  animation: fadeIn 0.3s;
}

/* Terminal Styles */
.terminal-container {
  height: 100vh;
  width: 100vw;
  padding: 10px;
  background-color: #0C0C0C;
}

#terminal {
  height: 100%;
  width: 100%;
}

/* Xterm.js Custom Styling */
.xterm {
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 14px;
  font-feature-settings: "liga" 0;
  position: relative;
  user-select: none;
  -ms-user-select: none;
  -webkit-user-select: none;
}

.xterm.focus,
.xterm:focus {
  outline: none;
}

.xterm .xterm-viewport {
  overflow-y: scroll;
  cursor: default;
  position: absolute;
  right: 0;
  left: 0;
  top: 0;
  bottom: 0;
  background-color: #0C0C0C;
}

.xterm .xterm-screen {
  position: relative;
}

.xterm .xterm-screen canvas {
  position: absolute;
  left: 0;
  top: 0;
}

.xterm .xterm-scroll-area {
  visibility: hidden;
}

.xterm-char-measure-element {
  display: inline-block;
  visibility: hidden;
  position: absolute;
  top: 0;
  left: -9999em;
  line-height: normal;
}

.xterm-rows {
  position: absolute;
  left: 0;
  top: 0;
}

.xterm-rows > div {
  white-space: nowrap;
}

.xterm .xterm-helpers {
  position: absolute;
  top: 0;
  z-index: 5;
}

.xterm .xterm-helper-textarea {
  position: absolute;
  opacity: 0;
  left: -9999em;
  top: 0;
  width: 0;
  height: 0;
  z-index: -5;
  white-space: nowrap;
  overflow: hidden;
  resize: none;
}

/* Scrollbar Styling */
.xterm .xterm-viewport::-webkit-scrollbar {
  width: 10px;
}

.xterm .xterm-viewport::-webkit-scrollbar-track {
  background: #0C0C0C;
}

.xterm .xterm-viewport::-webkit-scrollbar-thumb {
  background: #3A96DD;
  border-radius: 5px;
}

.xterm .xterm-viewport::-webkit-scrollbar-thumb:hover {
  background: #61D6D6;
}

/* Animations */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
```

#### Step 3.3: Create Renderer Process (src/renderer/renderer.ts)

```typescript
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';

// Declare electron API (from preload script)
declare global {
  interface Window {
    electronAPI: {
      sendInput: (data: string) => void;
      onOutput: (callback: (data: string) => void) => void;
      resize: (cols: number, rows: number) => void;
    };
  }
}

class OSExcelsiorRenderer {
  private terminal: Terminal | null = null;
  private fitAddon: FitAddon | null = null;

  constructor() {
    this.showSplashScreen();
  }

  private showSplashScreen(): void {
    const splashScreen = document.getElementById('splash-screen');
    const initProgress = document.getElementById('init-progress');

    if (!initProgress) return;

    const subsystems = [
      'Ядро системы',
      'Файловая система КРОНОС-ФС',
      'Диспетчер процессов',
      'Сетевой стек',
      'Графическая подсистема',
      'Терминальный интерфейс'
    ];

    let currentSubsystem = 0;

    const showNextSubsystem = () => {
      if (currentSubsystem < subsystems.length) {
        const item = document.createElement('div');
        item.className = 'init-item';
        item.textContent = `  [OK] ${subsystems[currentSubsystem]}`;
        initProgress.appendChild(item);
        currentSubsystem++;

        setTimeout(showNextSubsystem, 300);
      } else {
        setTimeout(() => {
          const readyMessage = document.createElement('div');
          readyMessage.className = 'init-item';
          readyMessage.style.color = '#16C60C';
          readyMessage.style.marginTop = '15px';
          readyMessage.textContent = '\nСистема готова к работе.';
          initProgress.appendChild(readyMessage);

          setTimeout(() => {
            if (splashScreen) {
              splashScreen.style.display = 'none';
            }
            this.initializeTerminal();
          }, 1000);
        }, 500);
      }
    };

    setTimeout(showNextSubsystem, 800);
  }

  private initializeTerminal(): void {
    const terminalContainer = document.getElementById('terminal-container');
    if (!terminalContainer) return;

    terminalContainer.style.display = 'block';

    // Create terminal
    this.terminal = new Terminal({
      cursorBlink: true,
      cursorStyle: 'block',
      fontFamily: 'Consolas, Courier New, monospace',
      fontSize: 14,
      theme: {
        background: '#0C0C0C',
        foreground: '#CCCCCC',
        cursor: '#00FF41',
        cursorAccent: '#0C0C0C',
        selectionBackground: '#264F78',
        black: '#0C0C0C',
        red: '#C50F1F',
        green: '#13A10E',
        yellow: '#C19C00',
        blue: '#0037DA',
        magenta: '#881798',
        cyan: '#3A96DD',
        white: '#CCCCCC',
        brightBlack: '#767676',
        brightRed: '#E74856',
        brightGreen: '#16C60C',
        brightYellow: '#F9F1A5',
        brightBlue: '#3B78FF',
        brightMagenta: '#B4009E',
        brightCyan: '#61D6D6',
        brightWhite: '#F2F2F2'
      },
      allowProposedApi: true
    });

    // Add addons
    this.fitAddon = new FitAddon();
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.loadAddon(new WebLinksAddon());

    // Open terminal
    const terminalElement = document.getElementById('terminal');
    if (terminalElement) {
      this.terminal.open(terminalElement);
      this.fitAddon.fit();
    }

    // Setup input handling
    this.setupInputHandling();

    // Setup output handling
    this.setupOutputHandling();

    // Handle window resize
    window.addEventListener('resize', () => {
      if (this.fitAddon && this.terminal) {
        this.fitAddon.fit();
        window.electronAPI.resize(this.terminal.cols, this.terminal.rows);
      }
    });

    // Initial resize
    if (this.terminal) {
      window.electronAPI.resize(this.terminal.cols, this.terminal.rows);
    }
  }

  private setupInputHandling(): void {
    if (!this.terminal) return;

    this.terminal.onData((data: string) => {
      window.electronAPI.sendInput(data);
    });
  }

  private setupOutputHandling(): void {
    if (!this.terminal) return;

    window.electronAPI.onOutput((data: string) => {
      if (this.terminal) {
        this.terminal.write(data);
      }
    });
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new OSExcelsiorRenderer();
});
```

#### Step 3.4: Create Preload Script (src/renderer/preload.ts)

```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  sendInput: (data: string) => {
    ipcRenderer.send('terminal-input', data);
  },
  onOutput: (callback: (data: string) => void) => {
    ipcRenderer.on('terminal-output', (_event, data) => callback(data));
  },
  resize: (cols: number, rows: number) => {
    ipcRenderer.send('terminal-resize', cols, rows);
  }
});
```

### Phase 4: Custom OS Excelsior Features (Days 8-10)

#### Step 4.1: Create PowerShell Profile Script

Create a file `os-excelsior-profile.ps1` that will be loaded by PowerShell when it starts:

```powershell
# OS Excelsior PowerShell Profile
# This script is loaded when PowerShell starts in the Electron app

$global:OSExcelsiorState = @{
    Version = "3.0.1985"
    Build = "КРГ.СО.64.1127"
    UserName = $env:USERNAME
    SystemTime = Get-Date
}

function Show-OSExcelsiorBanner {
    Write-Host ""
    Write-Host "ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР" -ForegroundColor Cyan
    Write-Host "Версия $($global:OSExcelsiorState.Version) | Сборка $($global:OSExcelsiorState.Build)" -ForegroundColor Green
    Write-Host "Пользователь: $($global:OSExcelsiorState.UserName)" -ForegroundColor Gray
    Write-Host "Рабочий каталог: $(Get-Location)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Введите 'справка' для получения списка команд." -ForegroundColor Cyan
    Write-Host ""
}

function справка {
    Write-Host ""
    Write-Host "СПРАВОЧНАЯ СИСТЕМА КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "ОСНОВНЫЕ КОМАНДЫ ФАЙЛОВОЙ СИСТЕМЫ:" -ForegroundColor Yellow
    Write-Host "  список, лс               - показать содержимое каталога" -ForegroundColor Green
    Write-Host "  каталог <путь>, кд       - изменить текущий каталог" -ForegroundColor Green
    Write-Host "  копировать <из> <в>      - копировать файл или каталог" -ForegroundColor Green
    Write-Host "  удалить <файл>           - удалить файл или каталог" -ForegroundColor Green
    Write-Host "  создпапку <имя>          - создать новый каталог" -ForegroundColor Green
    Write-Host "  читать <файл>            - прочитать содержимое файла" -ForegroundColor Green
    Write-Host ""
    Write-Host "СИСТЕМНЫЕ КОМАНДЫ:" -ForegroundColor Yellow
    Write-Host "  процессы                 - показать запущенные процессы" -ForegroundColor Green
    Write-Host "  память                   - показать информацию о памяти" -ForegroundColor Green
    Write-Host "  диски                    - показать подключенные диски" -ForegroundColor Green
    Write-Host "  система                  - показать информацию о системе" -ForegroundColor Green
    Write-Host "  время                    - показать текущее время" -ForegroundColor Green
    Write-Host ""
    Write-Host "УПРАВЛЕНИЕ:" -ForegroundColor Yellow
    Write-Host "  очистить                 - очистить экран" -ForegroundColor Green
    Write-Host "  выход                    - завершить сеанс" -ForegroundColor Green
    Write-Host "  справка                  - показать эту справку" -ForegroundColor Green
    Write-Host ""
    Write-Host "ПРИМЕЧАНИЕ: Также поддерживаются прямые команды PowerShell." -ForegroundColor DarkCyan
    Write-Host ""
}

function система {
    Write-Host ""
    Write-Host "ИНФОРМАЦИЯ О СИСТЕМЕ КРОНОС 3.0" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    $computerInfo = Get-ComputerInfo
    $os = Get-CimInstance Win32_OperatingSystem
    
    Write-Host "Операционная система: ОС Эксельсиор $($global:OSExcelsiorState.Version)" -ForegroundColor Green
    Write-Host "Сборка: $($global:OSExcelsiorState.Build)" -ForegroundColor Green
    Write-Host "Архитектура: 64-бит" -ForegroundColor Green
    Write-Host "Ядро: Кронос-NT" -ForegroundColor Green
    Write-Host ""
    Write-Host "Базовая платформа: $($computerInfo.WindowsProductName)" -ForegroundColor DarkGray
    Write-Host "Процессор: $($computerInfo.CsProcessors[0].Name)" -ForegroundColor White
    Write-Host "Память: $([math]::Round($computerInfo.TotalPhysicalMemory / 1GB, 2)) ГБ" -ForegroundColor White
    Write-Host "Имя компьютера: $($computerInfo.CsName)" -ForegroundColor White
    Write-Host ""
}

function версия {
    Write-Host ""
    Write-Host "ОПЕРАЦИОННАЯ СИСТЕМА ЭКСЕЛЬСИОР" -ForegroundColor Cyan
    Write-Host "Версия $($global:OSExcelsiorState.Version)" -ForegroundColor Green
    Write-Host "Сборка $($global:OSExcelsiorState.Build)" -ForegroundColor Green
    Write-Host "Архитектура: x64" -ForegroundColor Green
    Write-Host ""
    Write-Host "Разработано: Группа исследований Кронос" -ForegroundColor White
    Write-Host "Организация: Сибирское отделение АН СССР" -ForegroundColor White
    Write-Host "Местоположение: Новосибирск" -ForegroundColor White
    Write-Host "Год: 1985" -ForegroundColor White
    Write-Host ""
}

# Custom prompt function
function prompt {
    $currentPath = (Get-Location).Path -replace [regex]::Escape($env:USERPROFILE), "~"
    $timeStr = (Get-Date).ToString("HH:mm:ss")
    
    Write-Host "[$($env:USERNAME)@кронос $currentPath]" -NoNewline -ForegroundColor Green
    Write-Host " ($timeStr)" -NoNewline -ForegroundColor DarkGray
    Write-Host " % " -NoNewline -ForegroundColor Yellow
    return " "
}

# Show banner on startup
Show-OSExcelsiorBanner
```

#### Step 4.2: Update PTY Manager to Load Profile

Modify `ptyManager.ts` to load the custom PowerShell profile:

```typescript
private initializeShell(): void {
  // Load OS Excelsior profile
  const profilePath = path.join(__dirname, '../../scripts/os-excelsior-profile.ps1');
  this.write(`. "${profilePath}"\r`);
}
```

### Phase 5: Packaging and Distribution (Days 11-12)

#### Step 5.1: Create electron-builder Configuration

Create `electron-builder.yml`:

```yaml
appId: com.kronos.os-excelsior
productName: OS Excelsior
copyright: Copyright © 1985 Kronos Research Group

directories:
  output: release
  buildResources: assets

files:
  - dist/**/*
  - node_modules/**/*
  - package.json
  - scripts/**/*

extraResources:
  - scripts/os-excelsior-profile.ps1

win:
  target:
    - nsis
    - portable
  icon: assets/icons/icon.ico

mac:
  target:
    - dmg
    - zip
  icon: assets/icons/icon.icns
  category: public.app-category.developer-tools

linux:
  target:
    - AppImage
    - deb
  icon: assets/icons
  category: Development

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: always
  createStartMenuShortcut: true
  shortcutName: OS Excelsior
```

#### Step 5.2: Create Build Scripts

Create `scripts/build.js`:

```javascript
const builder = require('electron-builder');
const path = require('path');

async function build() {
  console.log('Building OS Excelsior...');

  await builder.build({
    config: {
      extends: path.join(__dirname, '../electron-builder.yml')
    }
  });

  console.log('Build complete!');
}

build().catch(error => {
  console.error('Build failed:', error);
  process.exit(1);
});
```

---

## Features Implementation

### Feature 1: Splash Screen with System Initialization (COMPLETE)
- **Status**: Implemented in Phase 3
- **Files**: `renderer.ts`, `index.html`, `styles.css`
- **Description**: Animated splash screen showing OS Excelsior boot sequence

### Feature 2: Cyrillic Command Translation (COMPLETE)
- **Status**: Implemented in Phase 2
- **Files**: `commandTranslator.ts`
- **Description**: Translates Cyrillic commands to PowerShell equivalents

### Feature 3: Custom PowerShell Functions (COMPLETE)
- **Status**: Implemented in Phase 4
- **Files**: `os-excelsior-profile.ps1`
- **Description**: Custom `справка`, `система`, `версия` commands

### Feature 4: Custom Prompt (COMPLETE)
- **Status**: Implemented in Phase 4
- **Files**: `os-excelsior-profile.ps1`
- **Description**: Soviet-style prompt with username, location, and time

### Feature 5: Terminal Styling (COMPLETE)
- **Status**: Implemented in Phase 3
- **Files**: `styles.css`, `renderer.ts`
- **Description**: Custom color scheme matching Soviet aesthetic

---

## Testing

### Manual Testing Checklist

1. **Basic Functionality**
   - [ ] Application launches successfully
   - [ ] Splash screen displays correctly
   - [ ] Terminal initializes after splash
   - [ ] PowerShell process starts

2. **Command Testing**
   - [ ] English PowerShell commands work (e.g., `Get-ChildItem`)
   - [ ] Cyrillic commands work (e.g., `список`)
   - [ ] Special commands work (`справка`, `система`, `версия`)
   - [ ] Command translation is accurate

3. **UI Testing**
   - [ ] Terminal resizes correctly
   - [ ] Colors and fonts display properly
   - [ ] Scrolling works smoothly
   - [ ] Text selection works

4. **Platform Testing**
   - [ ] Windows: Test on Windows 10/11
   - [ ] macOS: Test on macOS 11+
   - [ ] Linux: Test on Ubuntu/Fedora

### Automated Testing (Optional)

Create test files in `tests/` directory:

```typescript
// tests/commandTranslator.test.ts
import { CommandTranslator } from '../src/main/commandTranslator';

describe('CommandTranslator', () => {
  let translator: CommandTranslator;

  beforeEach(() => {
    translator = new CommandTranslator();
  });

  test('translates список to Get-ChildItem', () => {
    expect(translator.translate('список')).toBe('Get-ChildItem');
  });

  test('translates каталог with path', () => {
    expect(translator.translate('каталог /home')).toBe('Set-Location /home');
  });

  test('passes through English commands', () => {
    expect(translator.translate('Get-Process')).toBe('Get-Process');
  });
});
```

---

## Building and Distribution

### Development Build

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run build

# Run in development mode
npm run dev
```

### Production Build

```bash
# Build for current platform
npm run build

# Build for specific platform
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

### Distribution

The built applications will be in the `release/` directory:

- **Windows**: `.exe` installer and portable `.exe`
- **macOS**: `.dmg` and `.zip`
- **Linux**: `.AppImage` and `.deb`

---

## Future Enhancements

### Phase 6: Advanced Features (Optional)

1. **Themes and Customization**
   - User-configurable color schemes
   - Font size adjustment
   - Terminal transparency

2. **Multi-tab Support**
   - Multiple terminal sessions
   - Tab management
   - Session persistence

3. **Keyboard Shortcuts**
   - Customizable shortcuts
   - Quick command palette
   - Search functionality

4. **Settings Panel**
   - GUI settings editor
   - PowerShell path configuration
   - Startup options

5. **File Manager Integration**
   - Visual file browser
   - Drag-and-drop support
   - Context menu operations

6. **Auto-update**
   - Implement electron-updater
   - Automatic update checks
   - Update notifications

7. **Plugins System**
   - Plugin API
   - Community plugin support
   - Custom command extensions

8. **Documentation**
   - In-app help system
   - Searchable command reference
   - Tutorial mode

---

## Troubleshooting

### Common Issues

**Issue**: PowerShell not found
- **Solution**: Ensure PowerShell Core is installed and in system PATH

**Issue**: Terminal not displaying correctly
- **Solution**: Check Xterm.js addons are loaded properly

**Issue**: Cyrillic characters not displaying
- **Solution**: Verify font supports Cyrillic charset

**Issue**: Commands not executing
- **Solution**: Check PTY process is running and IPC communication works

---

## Resources

### Documentation
- [Electron Documentation](https://www.electronjs.org/docs)
- [Xterm.js Documentation](https://xtermjs.org/)
- [node-pty Documentation](https://github.com/microsoft/node-pty)
- [PowerShell Documentation](https://docs.microsoft.com/en-us/powershell/)

### Tools
- [Electron Forge](https://www.electronforge.io/)
- [Electron Builder](https://www.electron.build/)
- [VS Code](https://code.visualstudio.com/)

### Communities
- [Electron Discord](https://discord.com/invite/electronjs)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/electron)

---

## Conclusion

This implementation guide provides a comprehensive roadmap for building OS Excelsior as an Electron application. Follow the phases sequentially, test thoroughly at each stage, and iterate based on feedback. The modular architecture allows for easy extension and customization.

The estimated timeline for complete implementation is **10-12 days** for core features, with additional time for testing and polish. Good luck with your implementation!

**Слава Кронос!** 🚀
