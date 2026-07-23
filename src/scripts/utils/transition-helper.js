export function transitionHelper({ updateDOM }) {
  if (!document.startViewTransition) {
    console.warn("⚠️ View transitions unsupported — fallback tanpa animasi.");

    updateDOM();
    return { updateCallbackDone: Promise.resolve() };
  }

  console.log("🚀 View transition started");

  const transition = document.startViewTransition(async () => {
    await updateDOM();
  });

  transition.updateCallbackDone.then(() => {
    console.log("✅ View transition finished");
  });

  return transition;
}
