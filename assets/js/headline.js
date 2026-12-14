// The home page headline. Each tap on "simple" moves the sentence one step:
// "I build less.", then "I simplify."; a third tap starts over.
// Screen readers get the current sentence as text, since the strike-through is only visual.
const sentences = ["I build simple Rails apps.", "I build less.", "I simplify."];
const last = sentences.length - 1;
let step = 0;

const simple = document.getElementById("simple");
const words = document.querySelectorAll("h1 [data-cut]");
const less = document.getElementById("less");
const simplify = document.getElementById("simplify");
const sentence = document.getElementById("sentence");
const announcement = document.getElementById("status");

// The wiggle and the hang only start once this script runs, since the button needs it
simple.classList.add("ready");

// Once the word has finished falling, it hangs from a class instead of the animation,
// so pointing at it can lift it straight. A tap stops the animation for good.
simple.addEventListener("animationend", (event) => {
  if (event.animationName !== "hang") return;
  // Switch without a transition, so the word stays where the fall left it
  simple.style.transition = "none";
  simple.classList.add("hung");
  simple.offsetWidth; // applies the class before the transition comes back
  simple.style.transition = "";
});

simple.addEventListener("click", () => {
  step = (step + 1) % sentences.length;
  // Words crossed out on this tap are struck one after another, in reading order
  let struck = 0;
  words.forEach((word) => {
    const cut = step >= Number(word.dataset.cut);
    if (cut && !word.classList.contains("is-cut")) word.style.setProperty("--pen-delay", `${0.12 * struck++}s`);
    if (!cut) word.style.removeProperty("--pen-delay");
    word.classList.toggle("is-cut", cut);
  });
  less.hidden = step < 1;
  simplify.hidden = step !== last;
  sentence.textContent = sentences[step];
  announcement.textContent = sentences[step];
  simple.classList.add("tapped");
  simple.setAttribute("aria-label", step === last ? "Restore the sentence" : "Simplify this sentence");
});
