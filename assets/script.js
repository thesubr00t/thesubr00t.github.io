// Each tap on "simple" strikes out more words; a fourth tap starts over.
// Screen readers get the current sentence as text, since the strike-through is only visual.
const sentences = ["I build simple Rails apps.", "I build simple apps.", "I build apps.", "I simplify."];
let step = 0;
const words = document.querySelectorAll("h1 [data-cut]");
const more = document.getElementById("more");
more.addEventListener("click", () => {
  step = (step + 1) % 4;
  words.forEach((word) => word.classList.toggle("is-cut", step >= Number(word.dataset.cut)));
  document.getElementById("last").hidden = step !== 3;
  document.getElementById("sentence").textContent = sentences[step];
  document.getElementById("status").textContent = sentences[step];
  more.setAttribute("aria-label", step === 3 ? "Restore the sentence" : "Simplify this sentence");
});
