// The headline's opening, set before the first frame so the full sentence never flashes
// first: the page starts on "I build Rails apps." and the headline script plays the rest
// (assets/js/headline.js). Not for visitors who prefer less motion, nor going back to
// the page. If the script never takes over, the full sentence shows after 3 seconds.
(() => {
  const root = document.documentElement;
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  if (self.navigation?.activation?.navigationType === "traverse") return;
  root.classList.add("opening");
  setTimeout(() => root.classList.contains("opening-running") || root.classList.remove("opening"), 3000);
})();
