const GLYPHS = "abcdefjklmnowxyz+~=#@";
const HUES = [
  "#ff2a2a",
  "#e61919",
  "#d90429",
  "#ef233c",
  "#ff4d4d",
  "#c9184a",
  "#b51717",
  "#e15e42",
  "#ff6b6b",
  "#9b111e",
  "#ff3b1f"
];

const CHURN = 850;
const STAGGER = 90;
const SWAP = 70;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

function setupScramble(element) {
  const text = element.dataset.text || element.textContent;
  element.textContent = "";
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", text);

  const slots = [...text].map((char) => {
    const el = document.createElement("span");
    el.className = "slot";
    el.textContent = char;
    el.setAttribute("aria-hidden", "true");
    element.append(el);
    return { el, char, end: 0, nextSwap: 0, active: false, hue: "" };
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let frame;

  const tick = (now) => {
    let busy = false;

    for (const slot of slots) {
      if (!slot.end) continue;

      if (now >= slot.end) {
        slot.end = 0;
        slot.active = false;
        slot.el.classList.remove("trying");
        slot.el.style.color = "";
        continue;
      }

      busy = true;

      if (now < slot.end - CHURN) continue;

      if (!slot.active) {
        slot.active = true;
        slot.el.classList.add("trying");
        slot.el.style.color = slot.hue;
        slot.el.dataset.guess = randomGlyph();
        slot.nextSwap = now + SWAP;
        continue;
      }

      if (now >= slot.nextSwap) {
        slot.el.dataset.guess = randomGlyph();
        slot.nextSwap = now + SWAP;
      }
    }

    if (busy) frame = requestAnimationFrame(tick);
  };

  const run = (from = 0) => {
    const now = performance.now();

    slots.forEach((slot, i) => {
      if (i < from || slot.char === " ") return;

      const start = now + (i - from) * STAGGER;
      slot.hue = HUES[i % HUES.length];
      slot.end = start + CHURN;
      slot.nextSwap = 0;
      slot.active = false;
      slot.el.classList.remove("trying");
      slot.el.style.color = "";
    });

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  };

  slots.forEach((slot, i) => slot.el.addEventListener("pointerenter", () => run(i)));
  run();
}

const target = document.querySelector(".text-scramble");
if (target) setupScramble(target);
