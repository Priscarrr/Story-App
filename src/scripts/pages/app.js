import routes from "../routes/routes";
import { getActiveRoute } from "../routes/url-parser";
import { transitionHelper } from "../utils/transition-helper";
import {
  generateSubscribeButtonTemplate,
  generateUnsubscribeButtonTemplate,
} from "../templates";
import { isServiceWorkerAvailable } from "../utils";
import {
  isCurrentPushSubscriptionAvailable,
  subscribe,
  unsubscribe,
} from "../utils/notification-helper";

export default class App {
  constructor({ content, drawerButton, navigationDrawer }) {
    this._content = content;
    this._drawerButton = drawerButton;
    this._navigationDrawer = navigationDrawer;

    this._initialAppShell();
  }

  _initialAppShell() {
    if (this._drawerButton && this._navigationDrawer) {
      this._drawerButton.addEventListener("click", () => {
        this._navigationDrawer.classList.toggle("open");
      });
    }
  }

  async #setupPushNotification() {

    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
      console.warn("Service worker belum aktif saat setup push notification.");
      return;
    }

    const isSubscribed = await isCurrentPushSubscriptionAvailable();
    let pushNotificationTools = document.getElementById(
      "push-notification-tools"
    );

    if (!pushNotificationTools) {
      let retries = 0;
      while (!pushNotificationTools && retries < 10) {
        console.log("Menunggu elemen push-notification-tools...");
        await new Promise((resolve) => setTimeout(resolve, 100));
        pushNotificationTools = document.getElementById(
          "push-notification-tools"
        );
        retries++;
      }

      if (!pushNotificationTools) {
        console.error("Elemen push-notification-tools tidak ditemukan!");
        return;
      }
    }

    if (isSubscribed) {
      pushNotificationTools.innerHTML = generateUnsubscribeButtonTemplate();
      const unsubscribeButton = document.getElementById("unsubscribe-button");
      if (unsubscribeButton) {
        unsubscribeButton.addEventListener("click", () => {
          unsubscribe().finally(() => {
            this.#setupPushNotification();
          });
        });
      }
      return;
    }

    pushNotificationTools.innerHTML = generateSubscribeButtonTemplate();
    const subscribeButton = document.getElementById("subscribe-button");
    if (subscribeButton) {
      subscribeButton.addEventListener("click", () => {
        subscribe().finally(() => {
          this.#setupPushNotification();
        });
      });
    }
  }

  async renderPage() {
    const activeRoute = getActiveRoute();
    const page = routes[activeRoute];

    console.log("🔍 Active route:", activeRoute, "->", page);

    if (!page) {
      this._content.innerHTML = "<h2>Halaman tidak ditemukan</h2>";
      return;
    }

    const disableTransition = window.__DISABLE_TRANSITION__;
    window.__DISABLE_TRANSITION__ = false;

    const updateDOM = async () => {
      const html = await page.render();
      this._content.innerHTML = html;

      if (page.afterRender) await page.afterRender();

      if (isServiceWorkerAvailable()) {
        await this.#setupPushNotification();
      }
    };

    if (!disableTransition && document.startViewTransition) {
      const transition = transitionHelper({ updateDOM });
      transition.updateCallbackDone
        .then(() => {
          scrollTo({ top: 0, behavior: "instant" });
          this._content.style.opacity = "1";
        })
        .catch((err) => console.warn("⚠️ Transition fallback:", err));
    } else {
      await updateDOM();
      this._content.style.opacity = "1";
    }
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.bundle.js")
      .then((registration) => {
        console.log("Service Worker registered:", registration);
      })
      .catch((error) => {
        console.log("Service Worker registration failed:", error);
      });
  });
}
