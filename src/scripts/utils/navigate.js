export function navigateTo(path, { transition = true } = {}) {
  if (!path.startsWith("#")) path = `#${path}`;

  window.__DISABLE_TRANSITION__ = !transition;

  if (transition && document.startViewTransition) {
    document.startViewTransition(() => {
      window.location.hash = path;
    });
  } else {
    window.location.hash = path;
  }
}
