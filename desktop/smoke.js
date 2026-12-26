/** Starts the real app, plays for a moment, tries to break out and prints what happened. Used by the release build. */
const { app } = require("electron");
const { execFile } = require("node:child_process");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

module.exports = async (win, isPlaying) => {
  const result = { platform: process.platform };
  const report = (extra) => require("node:fs").writeFileSync(require("node:path").join(process.cwd(), "smoke.json"), JSON.stringify({ ...extra, ...result }, null, 2));
  setTimeout(() => { report({ ok: false, timeout: true }); app.exit(1); }, 150000);
  process.on("exit", (code) => code && report({ ok: false, exit: code }));
  const page = (code) => win.webContents.executeJavaScript(code, true);
  try {
    await wait(4000);
    result.title = await page("document.querySelector('h1')?.textContent");
    await page("window.__keys=[];addEventListener('keydown',e=>__keys.push(e.key),true);kidsDesktop.onKey(k=>__keys.push('*'+k));document.querySelector('.play-button').click()");
    await wait(2500);
    result.playing = isPlaying() && (await page("!!document.querySelector('.play')"));
    result.kiosk = win.isKiosk();
    result.fullscreen = await page("!!document.fullscreenElement");
    result.keyboardLock = await page("navigator.keyboard?.lock?.().then(()=>'locked',e=>String(e))");
    result.canLock = await page("kidsDesktop.canLock()");
    result.serbianClip = await page("fetch('/speech/sr/pas.mp3').then(r=>r.ok)");
    if (process.platform === "win32") {
      // Real key events, sent from outside while the app keeps running, as with a real keyboard.
      const script = `Add-Type -MemberDefinition '[DllImport("user32.dll")]public static extern void keybd_event(byte k,byte s,uint f,UIntPtr e);[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern int GetWindowText(IntPtr h,System.Text.StringBuilder t,int n);' -Name K -Namespace W
function P([byte[]]$ks,$name){foreach($k in $ks){[W.K]::keybd_event($k,0,0,[UIntPtr]::Zero);Start-Sleep -m 60};[array]::Reverse($ks);foreach($k in $ks){[W.K]::keybd_event($k,0,2,[UIntPtr]::Zero);Start-Sleep -m 60};Start-Sleep -m 900;$t=New-Object System.Text.StringBuilder 200;[void][W.K]::GetWindowText([W.K]::GetForegroundWindow(),$t,200);Write-Output "$name=$t"}
P @(0x41) 'a'
P @(0x5B) 'win'
P @(0x42) 'b'
P @(0x12,0x09) 'alt+tab'
P @(0x43) 'c'
P @(0x11,0x1B) 'ctrl+esc'
P @(0x44) 'd'
P @(0x12,0x73) 'alt+f4'
P @(0x5B,0x44) 'win+d'
P @(0x45) 'e'`;
      result.inFront = (await new Promise((done) => execFile("powershell", ["-NoProfile", "-Command", script], { timeout: 90000 }, (error, out) => done(String(out) + (error ?? ""))))).trim().split(/\r?\n/);
      await wait(800);
    }
    if (process.platform === "darwin" && result.canLock) {
      await new Promise((done) => execFile("bin/press", [], { timeout: 40000 }, done));
      await wait(500);
    }
    win.close();
    app.quit();
    await wait(500);
    result.keys = await page("window.__keys");
    result.focused = win.isFocused();
    result.stillPlaying = isPlaying() && !win.isDestroyed() && (await page("!!document.querySelector('.play')"));
    result.fullscreenAfter = await page("!!document.fullscreenElement");
    const send = (type) => win.webContents.sendInputEvent({ type, keyCode: "Escape" });
    send("keyDown");
    await wait(1800);
    send("keyUp");
    await wait(600);
    result.escapeLeaves = !isPlaying() && !win.isKiosk() && (await page("!!document.querySelector('.pages')"));
  } catch (error) {
    result.error = String(error);
  }
  const ok = result.playing && result.kiosk && result.stillPlaying && result.escapeLeaves && result.serbianClip
    && (process.platform !== "darwin" || !result.canLock || (["a", "b", "c", "d", "e", "f", "g"].every((key) => result.keys.includes(key)) && result.keys.includes("*Meta")))
    && (process.platform !== "win32" || ["a", "b", "c", "d", "e"].every((key) => result.keys.includes(key)) && result.inFront.every((line) => line.endsWith("=Kids Type")));
  console.log("SMOKE", ok ? "ok" : "failed", JSON.stringify(result));
  report({ ok });
  app.exit(ok ? 0 : 1);
};
