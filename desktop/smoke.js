/** Starts the real app, plays for a moment, tries to break out and prints what happened. Used by the release build. */
const { app } = require("electron");
const { execFileSync } = require("node:child_process");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

module.exports = async (win, isPlaying) => {
  const result = { platform: process.platform };
  setTimeout(() => { console.log("SMOKE timeout", JSON.stringify(result)); app.exit(1); }, 60000);
  const page = (code) => win.webContents.executeJavaScript(code, true);
  try {
    await wait(4000);
    result.title = await page("document.querySelector('h1')?.textContent");
    await page("window.__keys=[];addEventListener('keydown',e=>__keys.push(e.key),true);document.querySelector('.go .primary').click()");
    await wait(2500);
    result.playing = isPlaying() && (await page("!!document.querySelector('.play')"));
    result.kiosk = win.isKiosk();
    result.fullscreen = await page("!!document.fullscreenElement");
    result.keyboardLock = await page("navigator.keyboard?.lock?.().then(()=>'locked',e=>String(e))");
    result.serbianClip = await page("fetch('/speech/sr/pas.mp3').then(r=>r.ok)");
    if (process.platform === "win32") {
      // Real key events: Windows key, Alt + Tab, Ctrl + Esc, Alt + F4, then "a".
      const script = `Add-Type -MemberDefinition '[DllImport("user32.dll")]public static extern void keybd_event(byte k,byte s,uint f,UIntPtr e);' -Name K -Namespace W
function D($k){[W.K]::keybd_event($k,0,0,[UIntPtr]::Zero);Start-Sleep -m 60}
function U($k){[W.K]::keybd_event($k,0,2,[UIntPtr]::Zero);Start-Sleep -m 60}
D 0x5B;U 0x5B;Start-Sleep -m 700;D 0x12;D 0x09;U 0x09;U 0x12;Start-Sleep -m 700;D 0x11;D 0x1B;U 0x1B;U 0x11;Start-Sleep -m 700;D 0x12;D 0x73;U 0x73;U 0x12;Start-Sleep -m 400;D 0x41;U 0x41`;
      execFileSync("powershell", ["-NoProfile", "-Command", script], { timeout: 30000 });
      await wait(800);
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
  const ok = result.playing && result.kiosk && result.stillPlaying && result.escapeLeaves && result.serbianClip;
  console.log("SMOKE", ok ? "ok" : "failed", JSON.stringify(result));
  require("node:fs").writeFileSync(require("node:path").join(process.cwd(), "smoke.json"), JSON.stringify({ ok, ...result }, null, 2));
  app.exit(ok ? 0 : 1);
};
