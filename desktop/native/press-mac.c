/* Test only: presses real keys from outside the app. */
#include <ApplicationServices/ApplicationServices.h>
#include <unistd.h>
static void press(CGKeyCode key, CGEventFlags flags) {
  for (int down = 1; down >= 0; down--) {
    CGEventRef event = CGEventCreateKeyboardEvent(NULL, key, down);
    CGEventSetFlags(event, flags);
    CGEventPost(kCGHIDEventTap, event);
    CFRelease(event);
    usleep(80000);
  }
  usleep(900000);
}
int main(void) {
  press(0, 0);                                                         /* a */
  press(49, kCGEventFlagMaskCommand); press(11, 0);                    /* Command + Space, b */
  press(12, kCGEventFlagMaskCommand); press(8, 0);                     /* Command + Q, c */
  press(48, kCGEventFlagMaskCommand); press(2, 0);                     /* Command + Tab, d */
  press(126, kCGEventFlagMaskControl); press(14, 0);                   /* Control + Up, e */
  press(53, kCGEventFlagMaskCommand | kCGEventFlagMaskAlternate); press(3, 0); /* Command + Option + Esc, f */
  press(160, 0); press(5, 0);                                          /* Mission Control, g */
  return 0;
}
