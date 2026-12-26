const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("kidsDesktop", {
  platform: process.platform === "darwin" ? "mac" : "win",
  play: (on) => ipcRenderer.invoke("play", Boolean(on)),
  quit: () => ipcRenderer.send("quit")
});
