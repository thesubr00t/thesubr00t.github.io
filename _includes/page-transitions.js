// Opening a principle from the home page, or a note from the writing page, or going
// back: only its title moves between the two pages, and the rest cross-fades. Both
// pages mark the title, a principle with data-principle and its id in the address
// (#measure), a note with data-post and its path. That title gets the shared name.
// Inlined in the head, so it is ready before the new page's first frame.
(() => {
  const title = (url) => {
    if (!url) return null;
    const { hash, pathname } = new URL(url);
    const id = hash.slice(1);
    return (
      (id && document.querySelector(`[data-principle="${CSS.escape(id)}"]`)) ||
      document.querySelector(`[data-post="${CSS.escape(pathname)}"]`)
    );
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

  // The red line on the section jumped to is only there to show where you landed.
  // Once that section's title has been on screen and then leaves it, the section
  // gets .passed and the line fades. Jumping to a section again brings it back.
  if (self.IntersectionObserver) {
    const seen = new WeakSet();
    const observer = new IntersectionObserver((entries) => {
      for (const { target: title, isIntersecting } of entries) {
        const section = title.closest(".principle");
        if (!section.matches(":target")) continue;
        if (isIntersecting) seen.add(title);
        else if (seen.has(title)) section.classList.add("passed");
      }
    });

    const reset = () => {
      for (const section of document.querySelectorAll(".principle.passed")) section.classList.remove("passed");
      for (const title of document.querySelectorAll(".principle h2")) {
        seen.delete(title);
        observer.unobserve(title);
        observer.observe(title);
      }
    };

    addEventListener("DOMContentLoaded", reset);
    addEventListener("hashchange", reset);
    self.navigation?.addEventListener("navigatesuccess", reset);
  }

  // Jumping within the page: the contents entry moves and grows into its section's
  // title, as between pages. Going back, the title moves back into its entry. The
  // browser does not animate these on its own, so the jump is caught and made inside
  // a transition. Without the Navigation API or view transitions it is a plain jump.
  if (!self.navigation || !document.startViewTransition) return;

  const heading = (id) => (id ? document.getElementById(`${id}-title`) : null);
  const entry = (id) => (id ? document.querySelector(`.toc a[href="#${CSS.escape(id)}"] .t`) : null);

  navigation.addEventListener("navigate", (event) => {
    if (!event.hashChange || !event.canIntercept) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const from = location.hash.slice(1);
    const to = new URL(event.destination.url).hash.slice(1);
    // To a section: from its entry, or from the section being left. To the top: back into the entry.
    const [before, after] = heading(to)
      ? [heading(from) && event.navigationType === "traverse" ? heading(from) : entry(to), heading(to)]
      : [heading(from), entry(from)];
    if (!before || !after) return;

    event.intercept({
      scroll: "manual",
      async handler() {
        before.style.viewTransitionName = "principle";
        const transition = document.startViewTransition(() => {
          before.style.viewTransitionName = "";
          after.style.viewTransitionName = "principle";
          event.scroll();
        });
        await transition.finished.finally(() => (after.style.viewTransitionName = ""));
      },
    });
  });
})();
