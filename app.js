// State: 6 lines, index 0 = bottom (初爻), index 5 = top (上爻)
// 1 = yang, 0 = yin
let lines = [1, 1, 1, 1, 1, 1]; // Start with 乾

function getKey() {
  return lines.join("");
}

function toggleLine(index) {
  lines[index] = lines[index] === 1 ? 0 : 1;
  render();
}

function render() {
  const key = getKey();
  const hexagram = HEXAGRAMS[key];
  if (!hexagram) return;

  // Header
  document.querySelector(".hexagram-number").textContent =
    `第${hexagram.number}卦`;
  document.querySelector(".hexagram-name").textContent = hexagram.name;

  // Trigrams
  const lowerKey = lines.slice(0, 3).join("");
  const upperKey = lines.slice(3, 6).join("");
  const lower = TRIGRAMS[lowerKey];
  const upper = TRIGRAMS[upperKey];
  document.querySelector(".upper-trigram").textContent =
    `上${upper.symbol} ${upper.name}（${upper.nature}）`;
  document.querySelector(".lower-trigram").textContent =
    `下${lower.symbol} ${lower.name}（${lower.nature}）`;

  // Hexagram lines (render top to bottom: index 5 → 0)
  const display = document.querySelector(".hexagram-display");
  display.innerHTML = "";

  for (let i = 5; i >= 0; i--) {
    const row = document.createElement("div");
    row.className = "yao-row";
    // Add visual gap between upper and lower trigrams
    if (i === 2) {
      row.classList.add("trigram-gap");
    }
    row.addEventListener("click", () => toggleLine(i));

    // Line visual
    const line = document.createElement("div");
    line.className = "yao-line " + (lines[i] === 1 ? "yang" : "yin");
    if (lines[i] === 0) {
      const left = document.createElement("span");
      left.className = "yin-half";
      const right = document.createElement("span");
      right.className = "yin-half";
      line.appendChild(left);
      line.appendChild(right);
    }

    // Yao text
    const text = document.createElement("div");
    text.className = "yao-text";
    const textInner = document.createElement("span");
    textInner.className = "yao-text-inner";
    textInner.textContent = hexagram.yaoCi[i];
    text.appendChild(textInner);

    row.appendChild(line);
    row.appendChild(text);
    display.appendChild(row);
  }

  // Gua Ci
  document.querySelector(".gua-ci").textContent = hexagram.guaCi;

  // Yong Ci (用九/用六, only for 乾 and 坤)
  const yongEl = document.querySelector(".yong-ci");
  yongEl.textContent = hexagram.yong || "";

  // Pagination buttons
  updatePagination();
}

// Build sorted list of hexagrams by King Wen number for pagination
const SORTED_KEYS = Object.keys(HEXAGRAMS).sort(
  (a, b) => HEXAGRAMS[a].number - HEXAGRAMS[b].number
);

// Populate dropdown and bind selector events
function initSelector() {
  const select = document.querySelector(".gua-select");
  SORTED_KEYS.forEach((key) => {
    const h = HEXAGRAMS[key];
    const opt = document.createElement("option");
    opt.value = h.number;
    opt.textContent = `${h.number}. ${h.name}`;
    select.appendChild(opt);
  });
  select.addEventListener("change", () => jumpTo(Number(select.value)));

  const input = document.querySelector(".gua-input");
  input.addEventListener("change", () => {
    const n = parseInt(input.value, 10);
    if (n >= 1 && n <= 64) jumpTo(n);
    input.value = "";
  });
}

function jumpTo(num) {
  if (num < 1 || num > 64) return;
  const targetKey = SORTED_KEYS[num - 1];
  lines = targetKey.split("").map(Number);
  render();
}

function goToHexagram(delta) {
  const key = getKey();
  const current = HEXAGRAMS[key];
  const targetNum = current.number + delta;
  if (targetNum < 1 || targetNum > 64) return;
  const targetKey = SORTED_KEYS[targetNum - 1];
  lines = targetKey.split("").map(Number);
  render();
}

function updatePagination() {
  const num = HEXAGRAMS[getKey()].number;
  document.querySelector(".btn-prev").disabled = num <= 1;
  document.querySelector(".btn-next").disabled = num >= 64;
  document.querySelector(".gua-select").value = num;
}

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  // Skip when focus is on input/select
  if (e.target.matches("input, select")) return;
  switch (e.key) {
    case "ArrowLeft":
    case "PageUp":
      e.preventDefault();
      goToHexagram(-1);
      break;
    case "ArrowRight":
    case "PageDown":
      e.preventDefault();
      goToHexagram(1);
      break;
  }
});

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  initSelector();
  render();
});
