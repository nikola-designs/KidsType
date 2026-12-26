/*
 * Holds back the keys Windows would act on before the app sees them.
 * Each one is reported on stdout, so it can still make a sound for the child.
 * Plain Esc always goes through: it is the way out.
 * The lock ends as soon as the app closes the pipe, quits or crashes.
 */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>

static STICKYKEYS sticky = { sizeof(STICKYKEYS), 0 };
static TOGGLEKEYS toggle = { sizeof(TOGGLEKEYS), 0 };
static FILTERKEYS filter = { sizeof(FILTERKEYS), 0 };
static DWORD mainThread;

static void say(const char *name) { printf("%s\n", name); fflush(stdout); }
static int down(int key) { return (GetAsyncKeyState(key) & 0x8000) != 0; }

static LRESULT CALLBACK onKey(int code, WPARAM message, LPARAM data) {
  if (code == HC_ACTION) {
    const KBDLLHOOKSTRUCT *event = (const KBDLLHOOKSTRUCT *)data;
    const DWORD key = event->vkCode;
    const int pressed = message == WM_KEYDOWN || message == WM_SYSKEYDOWN;
    const int alt = (event->flags & LLKHF_ALTDOWN) != 0;
    const char *name = NULL;
    if (key == VK_LWIN || key == VK_RWIN) name = "Meta";
    else if (key == VK_SNAPSHOT) name = "PrintScreen";
    else if (key == VK_APPS) name = "ContextMenu";
    else if (key == VK_SLEEP || (key >= VK_BROWSER_BACK && key <= VK_BROWSER_HOME) || (key >= VK_LAUNCH_MAIL && key <= VK_LAUNCH_APP2)) name = "Media";
    else if (alt && (key == VK_TAB || key == VK_ESCAPE || key == VK_F4 || key == VK_SPACE)) name = "Alt";
    else if (key == VK_ESCAPE && down(VK_CONTROL)) name = "Control";
    if (name) {
      if (pressed) say(name);
      return 1;
    }
  }
  return CallNextHookEx(NULL, code, message, data);
}

/* Pressing Shift five times opens Sticky Keys. These shortcuts rest while a child plays. */
static void restShortcuts(void) {
  STICKYKEYS s; TOGGLEKEYS t; FILTERKEYS f;
  SystemParametersInfoW(SPI_GETSTICKYKEYS, sizeof sticky, &sticky, 0);
  SystemParametersInfoW(SPI_GETTOGGLEKEYS, sizeof toggle, &toggle, 0);
  SystemParametersInfoW(SPI_GETFILTERKEYS, sizeof filter, &filter, 0);
  s = sticky; t = toggle; f = filter;
  if (!(s.dwFlags & SKF_STICKYKEYSON)) { s.dwFlags &= ~(SKF_HOTKEYACTIVE | SKF_CONFIRMHOTKEY); SystemParametersInfoW(SPI_SETSTICKYKEYS, sizeof s, &s, 0); }
  if (!(t.dwFlags & TKF_TOGGLEKEYSON)) { t.dwFlags &= ~(TKF_HOTKEYACTIVE | TKF_CONFIRMHOTKEY); SystemParametersInfoW(SPI_SETTOGGLEKEYS, sizeof t, &t, 0); }
  if (!(f.dwFlags & FKF_FILTERKEYSON)) { f.dwFlags &= ~(FKF_HOTKEYACTIVE | FKF_CONFIRMHOTKEY); SystemParametersInfoW(SPI_SETFILTERKEYS, sizeof f, &f, 0); }
}
static void restoreShortcuts(void) {
  SystemParametersInfoW(SPI_SETSTICKYKEYS, sizeof sticky, &sticky, 0);
  SystemParametersInfoW(SPI_SETTOGGLEKEYS, sizeof toggle, &toggle, 0);
  SystemParametersInfoW(SPI_SETFILTERKEYS, sizeof filter, &filter, 0);
}

static DWORD WINAPI waitForApp(LPVOID unused) {
  char byte;
  DWORD count;
  (void)unused;
  while (ReadFile(GetStdHandle(STD_INPUT_HANDLE), &byte, 1, &count, NULL) && count) {}
  PostThreadMessageW(mainThread, WM_QUIT, 0, 0);
  return 0;
}

int main(void) {
  MSG message;
  HHOOK hook;
  mainThread = GetCurrentThreadId();
  PeekMessageW(&message, NULL, 0, 0, PM_NOREMOVE);
  hook = SetWindowsHookExW(WH_KEYBOARD_LL, onKey, GetModuleHandleW(NULL), 0);
  if (!hook) { say("!failed"); return 1; }
  restShortcuts();
  CreateThread(NULL, 0, waitForApp, NULL, 0, NULL);
  say("!ready");
  while (GetMessageW(&message, NULL, 0, 0) > 0) {}
  UnhookWindowsHookEx(hook);
  restoreShortcuts();
  return 0;
}
