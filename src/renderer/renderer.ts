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
