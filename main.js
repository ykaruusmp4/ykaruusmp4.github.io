const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789._-/#*";
const REDS = [
  "#ff2a2a",
  "#ff4d4d",
  "#e63946",
  "#ef233c",
  "#c9303e"
];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function scrambleText(element, speed = 45) {
  const originalText = element.dataset.text || element.textContent;

  clearInterval(element._scrambleInterval);
  element.setAttribute("aria-label", originalText);

  const slots = originalText.split("").map((char) => {
    const pool = CHARS.includes(char) ? CHARS : CHARS + char;
    return { char, guesses: shuffle(pool.split("")), found: char === " " };
  });

  const tick = () => {
    element.innerHTML = slots
      .map((slot) => {
        if (slot.found) return `<span class="slot">${slot.char}</span>`;

        const guess = slot.guesses.pop();
        if (guess === slot.char) {
          slot.found = true;
          return `<span class="slot">${slot.char}</span>`;
        }

        const red = REDS[Math.floor(Math.random() * REDS.length)];
        return `<span class="slot trying" data-guess="${guess}" style="--red: ${red}">${slot.char}</span>`;
      })
      .join("");

    if (slots.every((slot) => slot.found)) {
      clearInterval(element._scrambleInterval);
      element.textContent = originalText;
    }
  };

  tick();
  element._scrambleInterval = setInterval(tick, speed);
}

const target = document.querySelector(".text-scramble");
if (target) {
  scrambleText(target);
  target.addEventListener("mouseenter", () => scrambleText(target));
}
