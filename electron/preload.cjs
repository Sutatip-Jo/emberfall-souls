const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('emberfallPC', {
  isDesktop: true,
  readSave: () => ipcRenderer.invoke('save:read'),
  writeSave: (data) => ipcRenderer.invoke('save:write', data),
  quit: () => ipcRenderer.send('app:quit'),
});
