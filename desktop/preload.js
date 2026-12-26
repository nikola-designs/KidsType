const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("kidsDesktop", {
  platform: process.platform === "darwin" ? "mac" : "win",
  play: (on) => ipcRenderer.invoke("play", Boolean(on)),
  canLock: () => ipcRenderer.invoke("canLock"),
  allowLock: () => ipcRenderer.send("allowLock"),
  /** Keys the system was not allowed to see. Returns a function that stops listening. */
  onKey: (listener) => {
    const pass = (_event, key) => listener(String(key));
    ipcRenderer.on("key", pass);
    return () => ipcRenderer.removeListener("key", pass);
  },
  quit: () => ipcRenderer.send("quit")
});
