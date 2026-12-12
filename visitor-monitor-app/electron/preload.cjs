const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  notifyVisitor: (payload) => ipcRenderer.send('notify-visitor', payload),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  onSelectVisitor: (cb) => {
    const handler = (_, visitorId) => cb(visitorId);
    ipcRenderer.on('select-visitor', handler);
    return () => ipcRenderer.removeListener('select-visitor', handler);
  },
  onTriggerTestNotification: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('trigger-test-notification', handler);
    return () => ipcRenderer.removeListener('trigger-test-notification', handler);
  },
});
