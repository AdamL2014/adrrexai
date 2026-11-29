// AdrrexAI desktop – Electron
const { app, BrowserWindow, shell, session, Menu, dialog, net, ipcMain } = require("electron");
const { autoUpdater } = require("electron-updater");
const path = require("path");

// Webová verze na GitHub Pages = vždy nejnovější vzhled a funkce bez reinstalace
const WEB_URL = "https://adaml2014.github.io/adrrexai/";
const LOCAL = path.join(__dirname, "app", "index.html"); // záloha, když není internet

let win;
// web použijeme jen když opravdu existuje (HTTP 200), jinak vestavěnou verzi
async function openBest() {
  try {
    const r = await net.fetch(WEB_URL, { method: "GET", cache: "no-store" });
    const html = r.ok ? await r.text() : "";
    if (r.ok && html.includes("AdrrexAI")) return win.loadURL(WEB_URL);
  } catch {}
  win.loadFile(LOCAL);
}
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 600,
    backgroundColor: "#05080c", title: "AdrrexAI", show: false,
    icon: path.join(__dirname, "build", "icon.png"),
    frame: false, roundedCorners: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.once("ready-to-show", () => win.show());
  const sendMax = () => win.webContents.send("win-max", win.isMaximized());
  win.on("maximize", sendMax); win.on("unmaximize", sendMax);
  openBest();
  win.webContents.on("did-fail-load", (_e, code, _d, url) => { if (code !== -3 && url.startsWith("http")) win.loadFile(LOCAL); });
  // stránka existuje, ale vrátila chybu (např. 404 – web ještě není nahraný) → vestavěná verze
  win.webContents.on("did-navigate", (_e, url, status) => { if (url.startsWith("http") && status >= 400) win.loadFile(LOCAL); });
  // externí odkazy do prohlížeče, ne do aplikace
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
}

ipcMain.on("win", (e, a) => {
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return;
  if (a === "min") w.minimize();
  else if (a === "max") w.isMaximized() ? w.unmaximize() : w.maximize();
  else if (a === "close") w.close();
});
app.whenReady().then(() => {
  // mikrofon pro hlas a Live – jen pro naši stránku
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => {
    const ok = wc.getURL().startsWith(WEB_URL) || wc.getURL().startsWith("file://");
    cb(ok && ["media", "clipboard-sanitized-write", "notifications"].includes(perm));
  });
  createWindow();

  // samoaktualizace z GitHub Releases
  autoUpdater.autoDownload = true;
  autoUpdater.on("update-downloaded", async (info) => {
    const r = await dialog.showMessageBox(win, {
      type: "info", buttons: ["Restartovat teď", "Později"], defaultId: 0,
      title: "Aktualizace AdrrexAI", message: `Nová verze ${info.version} je připravená 🚀`, detail: "Po restartu se nainstaluje."
    });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on("error", () => {}); // bez internetu nevadí
  autoUpdater.checkForUpdates().catch(() => {});
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 60 * 60 * 1000);
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
if (!app.requestSingleInstanceLock()) app.quit();
else app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
