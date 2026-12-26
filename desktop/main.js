const { app, BrowserWindow, Menu, globalShortcut, ipcMain, net, protocol, session } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const SITE = path.join(__dirname, "site");
const HOME = "app://kids/index.html";
const mac = process.platform === "darwin";
const smoke = process.argv.includes("--smoke");

protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null;
let playing = false;

/** Shortcuts taken from the system while a child plays. Any the system refuses are skipped. */
const SHORTCUTS = mac
  ? ["Command+Q", "Command+W", "Command+H", "Command+M", "Command+Option+H", "Command+Space", "Command+Tab", "Command+`", "Command+,", "Command+N", "Command+Option+Escape"]
  : ["Super+D", "Super+L", "Super+E", "Super+R", "Super+Tab", "Alt+Tab", "Alt+F4", "Alt+Escape", "Control+Escape", "Control+Shift+Escape"];

const lock = (on) => {
  playing = on;
  if (!win) return;
  // Kiosk mode hides the Dock and menu bar, and on a Mac also turns off app switching and Force Quit.
  win.setKiosk(on);
  win.setAlwaysOnTop(on, "screen-saver");
  globalShortcut.unregisterAll();
  if (on) {
    SHORTCUTS.forEach((keys) => {
      try {
        globalShortcut.register(keys, () => {});
      } catch {
        // This system keeps the shortcut for itself.
      }
    });
    win.focus();
  }
};

const createWindow = () => {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 600, backgroundColor: "#d9e6d1", title: "Kids Type", show: false,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, devTools: false }
  });
  win.once("ready-to-show", () => {
    win.maximize();
    win.show();
  });
  // While a child plays, nothing but the way out may close, hide or cover the window.
  win.on("close", (event) => playing && event.preventDefault());
  win.on("minimize", () => playing && win.restore());
  win.on("blur", () => playing && setTimeout(() => playing && win && win.focus(), 50));
  win.on("closed", () => { win = null; });
  // The page asks before it is closed during play. Here the window is already locked, so let it go when it may.
  win.webContents.on("will-prevent-unload", (event) => !playing && event.preventDefault());
  win.webContents.on("will-navigate", (event, url) => !url.startsWith("app://kids/") && event.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.loadURL(HOME);
};

if (!app.requestSingleInstanceLock()) app.quit();

app.on("second-instance", () => win && win.focus());
app.on("before-quit", (event) => playing && event.preventDefault());
app.on("window-all-closed", () => app.quit());

app.whenReady().then(() => {
  protocol.handle("app", (request) => {
    const { pathname } = new URL(request.url);
    const file = path.normalize(path.join(SITE, decodeURIComponent(pathname === "/" ? "/index.html" : pathname)));
    if (!file.startsWith(SITE + path.sep)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(file).toString()).catch(() => new Response("Not found", { status: 404 }));
  });
  const allowed = new Set(["fullscreen", "keyboardLock"]);
  session.defaultSession.setPermissionRequestHandler((_contents, permission, answer) => answer(allowed.has(permission)));
  session.defaultSession.setPermissionCheckHandler((_contents, permission) => allowed.has(permission));

  // An empty menu, so no menu shortcut such as Command + Q reaches the app.
  Menu.setApplicationMenu(mac ? Menu.buildFromTemplate([{ label: "Kids Type", submenu: [{ label: "Kids Type", enabled: false }] }]) : null);
  ipcMain.handle("play", (_event, on) => lock(on));
  ipcMain.on("quit", () => {
    lock(false);
    app.quit();
  });
  createWindow();
  if (smoke && !app.isPackaged) require("./smoke.js")(win, () => playing);
});
