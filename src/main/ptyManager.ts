import * as pty from 'node-pty';
import * as os from 'os';
import * as path from 'path';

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
    // Load OS Excelsior profile
    const profilePath = path.join(__dirname, '../../scripts/os-excelsior-profile.ps1');
    // Use dot sourcing to load the profile
    this.write(`. "${profilePath}"\r`);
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
