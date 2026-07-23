import "../styles/styles.css";
import "../styles/Responsive.css";
import App from "./pages/app.js";
import updateNavbar from "./views/navbar.js";
import { transitionHelper } from "./utils/transition-helper.js";
import { registerServiceWorker } from "./utils";
document.addEventListener("DOMContentLoaded", async () => {
  const mainContent = document.querySelector("#main-content");
  await registerServiceWorker();

  console.log("Berhasil mendaftarkan service worker.");

  const app = new App({
    content: mainContent,
    drawerButton: document.querySelector("#drawer-button"),
    navigationDrawer: document.querySelector("#navigation-drawer"),
  });

  updateNavbar();

  await transitionHelper({
    skipTransition: true,
    updateDOM: () => app.renderPage(),
  });

  await registerServiceWorker();
  console.log("Berhasil mendaftarkan service worker.");
  window.addEventListener("hashchange", async () => {
    const disableTransition = window.__DISABLE_TRANSITION__;
    window.__DISABLE_TRANSITION__ = false;

    await transitionHelper({
      skipTransition: disableTransition,
      updateDOM: () => app.renderPage(),
    });

    updateNavbar();
  });
});
