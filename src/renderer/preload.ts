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
