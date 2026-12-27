const { app, BrowserWindow, Menu, globalShortcut, ipcMain, net, protocol, session, systemPreferences } = require("electron");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { createInterface } = require("node:readline");
const { pathToFileURL } = require("node:url");

const SITE = path.join(__dirname, "site");
const HOME = "app://kids/index.html";
const mac = process.platform === "darwin";
const smoke = process.argv.includes("--smoke");

protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null;
let playing = false;

let locker = null;

const tell = (key) => win && !win.isDestroyed() && win.webContents.send("key", key);

/** Used on a Mac until the parent allows full locking. */
const SHORTCUTS = ["Command+Q", "Command+W", "Command+H", "Command+M", "Command+Option+H", "Command+Space", "Command+`", "Command+,", "Command+N", "Command+Option+Escape"];

const canLock = () => !mac || systemPreferences.isTrustedAccessibilityClient(false);

/** The helper sees keys before the system does. It stops when its pipe closes, so it can never outlive the app. */
const holdKeys = () => {
  if (locker || !canLock()) return;
  const folder = app.isPackaged ? path.join(process.resourcesPath, "bin") : path.join(__dirname, "bin");
  const child = spawn(path.join(folder, mac ? "keylock" : "keylock.exe"), [], { stdio: ["pipe", "pipe", "ignore"], windowsHide: true });
  locker = child;
  createInterface({ input: child.stdout }).on("line", (line) => !line.startsWith("!") && tell(line.trim()));
  child.stdin.on("error", () => {});
  child.on("error", () => { if (locker === child) locker = null; });
  child.on("exit", () => { if (locker === child) locker = null; });
};
const freeKeys = () => {
  locker?.stdin.end();
  locker = null;
};

const lock = (on) => {
  playing = on;
  if (!win) return;
  // Kiosk mode hides the Dock and menu bar, and on a Mac also turns off app switching and Force Quit.
  win.setKiosk(on);
  win.setAlwaysOnTop(on, "screen-saver");
  globalShortcut.unregisterAll();
  freeKeys();
  if (on) {
    holdKeys();
    if (mac && !locker) {
      SHORTCUTS.forEach((keys) => {
        try {
          globalShortcut.register(keys, () => tell("Meta"));
        } catch {
          // The system keeps this shortcut for itself.
        }
      });
    }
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
  // The page has a longer title, meant for shared links. The window keeps the short one.
  win.on("page-title-updated", (event) => event.preventDefault());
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
app.on("will-quit", freeKeys);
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
  ipcMain.handle("canLock", canLock);
  // Shows the system's own request, with a button that opens the right settings page.
  ipcMain.on("allowLock", () => mac && systemPreferences.isTrustedAccessibilityClient(true));
  ipcMain.on("quit", () => {
    lock(false);
    app.quit();
  });
  createWindow();
  if (smoke && !app.isPackaged) require("./smoke.js")(win, () => playing);
});
