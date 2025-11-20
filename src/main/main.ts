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
    autoHideMenuBar: true
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Open DevTools in development
  if (process.env.NODE_ENV !== 'production') {
    mainWindow.webContents.openDevTools();
  }

  // Log any errors
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
  });

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Renderer ${level}]:`, message);
  });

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
