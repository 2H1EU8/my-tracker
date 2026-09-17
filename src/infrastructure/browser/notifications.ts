import type { NotificationService } from "../../application/ports";
import { browser } from "wxt/browser";

/**
 * Return the extension-local URL for a file in the public/ folder.
 *
 * `browser.runtime.getURL` is omitted from WXT's type shim (see WxtRuntime),
 * so we access the chrome global through globalThis with an explicit cast.
 * This is always safe in MV3 background and extension-page contexts.
 */
function extUrl(path: string): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (globalThis as any).chrome.runtime.getURL(path) as string;
}

export class BrowserNotificationService implements NotificationService {
  async notifyReminder(id: string, title: string, details?: string): Promise<void> {
    await browser.notifications.create(`reminder-${id}`, {
      type: "basic",
      iconUrl: extUrl("icon-128.png"),
      title: "Reminder: " + title,
      message: details || "It is time for your scheduled reminder.",
    });
  }

  async notifyTaskDeadline(id: string, title: string): Promise<void> {
    await browser.notifications.create(`task-deadline-${id}`, {
      type: "basic",
      iconUrl: extUrl("icon-128.png"),
      title: "Task Due: " + title,
      message: "A task you are tracking is now due.",
    });
  }
}
