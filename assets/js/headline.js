// The home page headline. Each tap on "simple" moves the sentence one step:
// "I build less.", then "I simplify."; a third tap starts over.
// Screen readers get the current sentence as text, since the strike-through is only visual.
const sentences = ["I build simple Rails apps.", "I build less.", "I simplify."];
const last = sentences.length - 1;
let step = 0;

const root = document.documentElement;
const simple = document.getElementById("simple");
const words = document.querySelectorAll("h1 [data-cut]");
const edge = document.querySelector("h1 .phrase");
const lead = document.querySelector(".intro .lead");
const less = document.getElementById("less");
const lessWord = less.querySelector("[data-cut]").firstChild;
const simplify = document.getElementById("simplify");
const sentence = document.getElementById("sentence");
const announcement = document.getElementById("status");

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The pace, in ms: a steady typist, a quicker backspace, and the pen strokes (their
// time matches --pen-motion in components/intro)
const letter = [110, 170];
const backspace = 70;
const pen = { time: 600, gap: 200 };

// While the sentence is changing, taps on the button wait
let busy = false;

// Words are added and removed as in an editor: typed letter by letter behind a red
// caret, pushing the words after them along, and deleted the same way from the end.
// The caret stays solid while the letters come, then blinks a few times where the
// typing stopped and fades out, well within the 5 seconds blinking may last.
const caret = document.createElement("span");
caret.className = "caret";
let fading;

function place(node) {
  clearTimeout(fading);
  caret.classList.remove("gone");
  caret.classList.add("busy");
  node.after(caret);
}

function linger() {
  caret.classList.remove("busy");
  fading = setTimeout(() => {
    caret.classList.add("gone");
    fading = setTimeout(() => caret.remove(), 400);
  }, 2400);
}

async function type(node, text, { stay = true } = {}) {
  node.data = "";
  place(node);
  for (const character of text) {
    // a little uneven, like a hand on a keyboard
    await wait(letter[0] + Math.random() * (letter[1] - letter[0]));
    node.data += character;
  }
  if (stay) linger();
  else caret.remove();
  await wait(400);
}

async function erase(node) {
  place(node);
  while (node.data) {
    await wait(backspace);
    node.data = node.data.slice(0, -1);
  }
  caret.remove();
}

// Crosses out or restores the words for a step. Words crossed out together are struck
// one after another, in reading order. Returns how long the pen takes, in ms.
function strike(to) {
  let struck = 0;
  words.forEach((word) => {
    const cut = to >= Number(word.dataset.cut);
    if (cut && !word.classList.contains("is-cut")) word.style.setProperty("--pen-delay", `${pen.gap * struck++}ms`);
    if (!cut) word.style.removeProperty("--pen-delay");
    word.classList.toggle("is-cut", cut);
  });
  return calm.matches ? 0 : pen.time + pen.gap * Math.max(0, struck - 1);
}

// Moves the sentence to a step: the pen first, then the new word is typed. Going back
// to the start, the added words are deleted while the strokes are erased.
async function go(to) {
  if (calm.matches) {
    strike(to);
    less.hidden = to < 1;
    simplify.hidden = to !== last;
    return;
  }
  if (to === 0) {
    const pen = wait(strike(to));
    if (!simplify.hidden) {
      await erase(simplify.firstChild);
      simplify.hidden = true;
    }
    await erase(lessWord);
    less.hidden = true;
    await pen;
    return;
  }
  await wait(strike(to) + 300);
  const added = to === 1 ? lessWord : simplify.firstChild;
  const text = to === 1 ? "less" : " simplify";
  added.data = "";
  (to === 1 ? less : simplify).hidden = false;
  await type(added, text);
}

// The opening, when the page set it up (see _includes/headline-opening.js):
// "I build Rails apps." gets "cutting-edge" typed in, its ™ written and the word
// struck out, then "simple" is typed in. The steps are classes on the page, styled
// in components/headline.
async function open() {
  root.classList.add("opening-running");
  const edgeText = edge.firstChild.data;
  const simpleText = simple.firstChild.data;
  edge.firstChild.data = "";
  await wait(1000); // time to read "I build Rails apps."

  root.classList.add("opening-edge");
  await type(edge.firstChild, edgeText, { stay: false }); // more typing comes after
  root.classList.add("opening-tm"); // the ™ is written, a letter at a time
  await wait(800);
  root.classList.add("opening-cut"); // the pen strikes cutting-edge
  await wait(pen.time + 400);

  simple.firstChild.data = "";
  root.classList.add("opening-type");
  await type(simple.firstChild, simpleText);
  // The dotted line fades in, and the lead's line opens below the headline, pushing
  // the page down as it fades in
  root.classList.add("opening-typed");
  if (lead.animate) {
    const { marginTop } = getComputedStyle(lead);
    lead.animate(
      [
        { height: 0, marginTop: 0, opacity: 0, overflow: "hidden" },
        { height: `${lead.offsetHeight}px`, marginTop, opacity: 1, overflow: "hidden" },
      ],
      { duration: pen.time, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
  }
  await wait(pen.time);
  root.classList.remove(
    "opening",
    "opening-running",
    "opening-edge",
    "opening-tm",
    "opening-cut",
    "opening-type",
    "opening-typed",
  );
}

// The wiggle and the hang only start once this script runs, and the sentence is whole
if (root.classList.contains("opening")) {
  busy = true;
  open().then(() => {
    busy = false;
    simple.classList.add("ready");
  });
} else {
  simple.classList.add("ready");
}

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

simple.addEventListener("click", async () => {
  if (busy) return;
  busy = true;
  step = (step + 1) % sentences.length;
  sentence.textContent = sentences[step];
  announcement.textContent = sentences[step];
  simple.classList.add("tapped");
  simple.setAttribute("aria-label", step === last ? "Restore the sentence" : "Simplify this sentence");
  await go(step);
  busy = false;
});
