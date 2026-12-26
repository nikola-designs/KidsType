/*
 * Holds back the keys macOS would act on before the app sees them: Command and Control
 * shortcuts, Spotlight, Mission Control, brightness, volume and the Fn (globe) key.
 * Each one is reported on stdout, so it can still make a sound for the child.
 * Plain Esc always goes through: it is the way out.
 * Needs the Accessibility permission. The lock ends as soon as the app closes the pipe.
 */
#include <ApplicationServices/ApplicationServices.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define SYSTEM_KEYS 14 /* brightness, volume and media keys */
static CFMachPortRef tap;

static void say(const char *name) { printf("%s\n", name); fflush(stdout); }

static CGEventRef onEvent(CGEventTapProxy proxy, CGEventType type, CGEventRef event, void *unused) {
  (void)proxy; (void)unused;
  if (type == kCGEventTapDisabledByTimeout || type == kCGEventTapDisabledByUserInput) {
    CGEventTapEnable(tap, true);
    return event;
  }
  if (type == SYSTEM_KEYS) {
    static CFAbsoluteTime last;
    const CFAbsoluteTime now = CFAbsoluteTimeGetCurrent();
    if (now - last > 0.15) say("Media");
    last = now;
    return NULL;
  }
  const int64_t key = CGEventGetIntegerValueField(event, kCGKeyboardEventKeycode);
  const CGEventFlags flags = CGEventGetFlags(event);
  if (type == kCGEventFlagsChanged) {
    if (key != 63 && key != 179) return event;
    if (flags & kCGEventFlagMaskSecondaryFn) say("Fn");
    return NULL;
  }
  const int pressed = type == kCGEventKeyDown && !CGEventGetIntegerValueField(event, kCGKeyboardEventAutorepeat);
  const char *name = NULL;
  if (flags & kCGEventFlagMaskCommand) name = "Meta";
  else if (flags & kCGEventFlagMaskControl) name = "Control";
  /* Mission Control, Launchpad, Dictation, Spotlight and Focus keys */
  else if (key == 160 || key == 131 || key == 130 || (key >= 176 && key <= 179)) name = "Media";
  if (!name) return event;
  if (pressed) say(name);
  return NULL;
}

static void *waitForApp(void *unused) {
  char byte;
  (void)unused;
  while (read(STDIN_FILENO, &byte, 1) > 0) {}
  exit(0);
}

int main(void) {
  const CGEventMask mask = CGEventMaskBit(kCGEventKeyDown) | CGEventMaskBit(kCGEventKeyUp) | CGEventMaskBit(kCGEventFlagsChanged) | CGEventMaskBit(SYSTEM_KEYS);
  tap = CGEventTapCreate(kCGHIDEventTap, kCGHeadInsertEventTap, kCGEventTapOptionDefault, mask, onEvent, NULL);
  if (!tap) tap = CGEventTapCreate(kCGSessionEventTap, kCGHeadInsertEventTap, kCGEventTapOptionDefault, mask, onEvent, NULL);
  if (!tap) { say("!failed"); return 1; }
  pthread_t thread;
  pthread_create(&thread, NULL, waitForApp, NULL);
  CFRunLoopAddSource(CFRunLoopGetCurrent(), CFMachPortCreateRunLoopSource(NULL, tap, 0), kCFRunLoopCommonModes);
  CGEventTapEnable(tap, true);
  say("!ready");
  CFRunLoopRun();
  return 0;
}
