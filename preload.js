const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('questionBanks', {
    list: () => ipcRenderer.invoke('question-banks:list'),
    save: bank => ipcRenderer.invoke('question-banks:save', bank),
    get: id => ipcRenderer.invoke('question-banks:get', id),
    delete: id => ipcRenderer.invoke('question-banks:delete', id)
});
