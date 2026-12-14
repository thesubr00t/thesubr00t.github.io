// Opening a principle from the home page, or going back to it: only that principle's
// title moves between the two pages, and the rest cross-fades. Both pages mark their
// titles with data-principle; the one in the address (#measure) gets the shared name.
// Inlined in the head, so it is ready before the new page's first frame.
(() => {
  const title = (url) => {
    const id = url ? new URL(url).hash.slice(1) : "";
    return id ? document.querySelector(`[data-principle="${CSS.escape(id)}"]`) : null;
  };

  const share = (el, transition) => {
    if (!el || !transition) return;
    el.style.viewTransitionName = "principle";
    transition.finished.finally(() => (el.style.viewTransitionName = ""));
  };

  // Leaving: going forward, the principle being opened; going back, the one on screen
  addEventListener("pageswap", (event) => {
    const nav = event.activation;
    if (!nav) return;
    share(title(nav.navigationType === "traverse" ? location.href : nav.entry.url), event.viewTransition);
  });

  // Arriving: going forward, the principle in the address; going back, the one we left
  addEventListener("pagereveal", (event) => {
    const nav = self.navigation?.activation;
    if (!nav) return;
    share(title(nav.navigationType === "traverse" ? nav.from?.url : location.href), event.viewTransition);
  });
})();
