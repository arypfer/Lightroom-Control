const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  onStatusUpdate: (callback) => ipcRenderer.on('python-status', (_event, value) => callback(value))
});