const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("adrrexDesktop", {
  isDesktop: true,
  platform: process.platform,
  win: (a) => ipcRenderer.send("win", a),
  onMax: (cb) => ipcRenderer.on("win-max", (_e, v) => cb(v)),
});
